// POST /api/app/finanzas/[taskId]/reject
// Body: { reason?: string }

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { taskId } = await params
  const { reason } = await req.json().catch(() => ({}))
  const supabase = await createServiceClient()

  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, pay_usd, dev_app_id, paid_at')
    .eq('id', taskId)
    .single()

  if (!task)        return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })
  if (task.paid_at) return NextResponse.json({ error: 'Ya estaba pagada' }, { status: 400 })

  await supabase.from('tasks').update({ status: 'blocked' }).eq('id', taskId)

  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('telegram_chat_id, name')
      .eq('id', task.dev_app_id)
      .single()

    if (dev?.telegram_chat_id) {
      await sendDM(dev.telegram_chat_id,
        [
          `⚠️ <b>Pago rechazado</b>`,
          ``,
          `📌 ${task.title}`,
          reason ? `\nMotivo: ${reason}` : '',
          ``,
          `El equipo te contactará para resolver esto.`,
        ].filter(Boolean).join('\n')
      ).catch(() => {})
    }
  }

  await supabase.from('payment_audit_log').insert({
    task_id:  taskId,
    actor:    appUser.full_name ?? 'admin',
    action:   'payment_rejected',
    metadata: { reason: reason ?? null },
  })

  return NextResponse.json({ success: true })
}
