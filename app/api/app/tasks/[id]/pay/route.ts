// POST /api/app/tasks/[id]/pay
// Jorge/Selene confirman que el SPEI fue enviado al dev
// Efectos automáticos:
//   1. Marca paid_at en la tarea
//   2. Notifica al dev por Telegram
//   3. Notifica al cliente que el trabajo quedó cerrado
//   4. El dashboard lo mueve de "PAGAR AHORA" a "PAGADO"

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM, telegram } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const supabase = await createServiceClient()

  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, pay_usd, dev_app_id, paid_at, client_authorized_at')
    .eq('id', id)
    .single()

  if (!task) return NextResponse.json({ error: 'No encontrada' }, { status: 404 })
  if (task.paid_at) return NextResponse.json({ error: 'Ya estaba pagada' }, { status: 400 })
  if (!task.client_authorized_at) return NextResponse.json({ error: 'El cliente aún no autorizó' }, { status: 400 })

  // 1. Marcar como pagada
  const now = new Date().toISOString()
  await supabase.from('tasks').update({ paid_at: now }).eq('id', id)

  // 2. Notificar al dev
  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('telegram_chat_id, name')
      .eq('id', task.dev_app_id)
      .single()

    if (dev?.telegram_chat_id) {
      await sendDM(dev.telegram_chat_id,
        `✅ <b>¡Pago enviado!</b>\n\n` +
        `Hola <b>${dev.name}</b>! El pago fue depositado vía SPEI.\n\n` +
        `📌 ${task.title}\n` +
        `💰 $${(task.pay_usd ?? 0).toFixed(2)} USD\n\n` +
        `El dinero llegará en minutos. ¡Gracias!`
      )
    }
  }

  // 3. Notificar al CLIENTE que el trabajo quedó cerrado
  const { data: fullTask } = await supabase
    .from('tasks')
    .select(`
      project:project_id (
        name,
        client:client_id ( telegram_chat_id ),
        tasks ( id, status )
      )
    `)
    .eq('id', id)
    .single()

  const proj     = fullTask?.project as { name?: string; client?: { telegram_chat_id?: number }; tasks?: { id: string; status: string }[] } | null
  const clientTg = proj?.client?.telegram_chat_id
  const allTasks = proj?.tasks ?? []
  const doneNow  = allTasks.filter(t => t.status === 'approved').length

  if (clientTg) {
    await telegram.clientWorkClosed(String(clientTg), {
      taskTitle:   task.title,
      projectName: proj?.name ?? '',
      totalDone:   doneNow,
      totalTasks:  allTasks.length,
    }).catch(() => {})
  }

  return NextResponse.json({ success: true, paid_at: now })
}
