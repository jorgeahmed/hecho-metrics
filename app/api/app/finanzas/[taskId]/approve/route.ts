// POST /api/app/finanzas/[taskId]/approve
// Aprueba el pago tras verificar cumplimiento fiscal completo.
// Si algo falla y el dev tiene Telegram, le notifica qué falta.

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { evaluateCompliance, type FiscalInfo, type InvoiceInfo } from '@/lib/finance/compliance'
import { sendDM, telegram } from '@/lib/telegram/bot'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { taskId } = await params
  const supabase = await createServiceClient()

  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, pay_usd, dev_app_id, paid_at, client_authorized_at, payment_locked')
    .eq('id', taskId)
    .single()

  if (!task)                    return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })
  if (task.paid_at)             return NextResponse.json({ error: 'Ya estaba pagada' }, { status: 400 })
  if (!task.client_authorized_at) return NextResponse.json({ error: 'El cliente aún no autorizó' }, { status: 400 })
  if (task.payment_locked)      return NextResponse.json({ error: 'Pago bloqueado — desbloquear primero' }, { status: 400 })

  // Verificar cumplimiento fiscal
  const [{ data: fiscal }, { data: invoice }] = await Promise.all([
    supabase.from('developer_fiscal_info').select('*').eq('developer_id', task.dev_app_id).maybeSingle(),
    supabase.from('task_invoices').select('*').eq('task_id', taskId).eq('status', 'approved').maybeSingle(),
  ])

  const compliance = evaluateCompliance(fiscal as FiscalInfo | null, invoice as InvoiceInfo | null)

  if (!compliance.ok) {
    // Notificar al dev (si tiene Telegram) qué falta
    if (task.dev_app_id) {
      const { data: dev } = await supabase
        .from('developer_applications')
        .select('telegram_chat_id, name')
        .eq('id', task.dev_app_id)
        .single()

      if (dev?.telegram_chat_id) {
        await telegram.complianceFailure(String(dev.telegram_chat_id), {
          taskTitle: task.title,
          missing:   compliance.missing,
        }).catch(() => {})
      }
    }

    // Registrar intento fallido en auditoría
    await supabase.from('payment_audit_log').insert({
      task_id:  taskId,
      actor:    appUser.full_name ?? 'admin',
      action:   'approve_blocked_compliance',
      metadata: { missing: compliance.missing },
    })

    return NextResponse.json({
      error:     'Cumplimiento fiscal incompleto',
      missing:   compliance.missing,
      compliance,
    }, { status: 422 })
  }

  // Todo en orden — procesar pago
  const now = new Date().toISOString()
  await supabase.from('tasks').update({ paid_at: now }).eq('id', taskId)

  // Notificar al dev
  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('telegram_chat_id, name')
      .eq('id', task.dev_app_id)
      .single()

    if (dev?.telegram_chat_id) {
      await sendDM(dev.telegram_chat_id,
        `✅ <b>¡Pago enviado!</b>\n\n📌 ${task.title}\n💰 $${(task.pay_usd ?? 0).toFixed(2)} USD\n\nEl SPEI fue depositado. ¡Gracias!`
      ).catch(() => {})
    }
  }

  // Bitácora
  await supabase.from('payment_audit_log').insert({
    task_id:  taskId,
    actor:    appUser.full_name ?? 'admin',
    action:   'payment_approved',
    metadata: { pay_usd: task.pay_usd, source: 'web_panel' },
  })

  return NextResponse.json({ success: true, paid_at: now })
}
