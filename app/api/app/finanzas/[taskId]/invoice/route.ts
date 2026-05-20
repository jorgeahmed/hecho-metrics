// PATCH /api/app/finanzas/[taskId]/invoice
// El admin revisa la factura del dev: aprueba o rechaza
// Body: { invoice_id, action: 'approve'|'reject', amount_ok?, rfc_ok?, rejection_reason?, notes? }

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { taskId } = await params
  const body = await req.json()
  const { invoice_id, action, amount_ok, rfc_ok, rejection_reason, notes } = body

  if (!invoice_id || !action) return NextResponse.json({ error: 'invoice_id y action son requeridos' }, { status: 400 })

  const supabase = await createServiceClient()

  const update: Record<string, unknown> = {
    status:       action === 'approve' ? 'approved' : 'rejected',
    reviewed_by:  appUser.full_name ?? 'admin',
    reviewed_at:  new Date().toISOString(),
  }
  if (amount_ok !== undefined) update.amount_ok = amount_ok
  if (rfc_ok    !== undefined) update.rfc_ok    = rfc_ok
  if (rejection_reason)        update.rejection_reason = rejection_reason
  if (notes)                   update.notes = notes

  const { data: invoice } = await supabase
    .from('task_invoices')
    .update(update)
    .eq('id', invoice_id)
    .eq('task_id', taskId)
    .select('developer_id, invoice_folio')
    .single()

  if (!invoice) return NextResponse.json({ error: 'Factura no encontrada' }, { status: 404 })

  // Notificar al dev
  const { data: task } = await supabase
    .from('tasks').select('title').eq('id', taskId).single()
  const { data: dev } = await supabase
    .from('developer_applications').select('telegram_chat_id, name').eq('id', invoice.developer_id).single()

  if (dev?.telegram_chat_id) {
    if (action === 'approve') {
      await sendDM(dev.telegram_chat_id,
        `✅ <b>Factura aprobada</b>\n\n📌 ${task?.title ?? 'Tarea'}\n📄 Folio: ${invoice.invoice_folio ?? '—'}\n\nTu factura fue validada. El pago procede en cuanto se confirme.`
      ).catch(() => {})
    } else {
      await sendDM(dev.telegram_chat_id,
        [
          `❌ <b>Factura rechazada</b>`,
          ``,
          `📌 ${task?.title ?? 'Tarea'}`,
          `📄 Folio: ${invoice.invoice_folio ?? '—'}`,
          rejection_reason ? `\nMotivo: ${rejection_reason}` : '',
          ``,
          `Por favor envía una factura corregida para que podamos procesar tu pago.`,
        ].filter(Boolean).join('\n')
      ).catch(() => {})
    }
  }

  await supabase.from('payment_audit_log').insert({
    task_id:  taskId,
    actor:    appUser.full_name ?? 'admin',
    action:   `invoice_${action}d`,
    metadata: { invoice_id, amount_ok, rfc_ok, rejection_reason },
  })

  return NextResponse.json({ success: true })
}
