// PATCH /api/app/tasks/[id] — actualizar tarea, aprobar entregable, publicar en grupo
import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { telegram, sendDM } from '@/lib/telegram/bot'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const supabase = await createServiceClient()

  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, assigned_to, status, telegram_group_message_id')
    .eq('id', id)
    .single()

  if (!task) return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })

  // Aprobar entregable
  if (body.action === 'approve_deliverable') {
    await supabase.from('tasks').update({ status: 'approved' }).eq('id', id)
    await supabase.from('deliverables').update({ approved: true, approved_by: appUser.id, approved_at: new Date().toISOString() })
      .eq('task_id', id).is('approved', null)

    // Notificar al dev
    if (task.assigned_to) {
      const { data: dev } = await supabase
        .from('developer_applications')
        .select('telegram_chat_id, name')
        .eq('id', task.assigned_to)
        .maybeSingle()
      if (dev?.telegram_chat_id) {
        await sendDM(dev.telegram_chat_id,
          `🎉 <b>¡Entregable aprobado!</b>\n\n📌 ${task.title}\n\nEl equipo lo revisó y está listo. El pago queda pendiente de autorización del cliente.`
        )
      }
    }

    // ── Notificar al CLIENTE para que autorice ──────────────────
    // Buscar el cliente del proyecto y su telegram_chat_id
    const { data: fullTask } = await supabase
      .from('tasks')
      .select(`
        project:project_id (
          name,
          client:client_id ( telegram_chat_id, company_name )
        ),
        deliverables ( file_url, file_name )
      `)
      .eq('id', id)
      .single()

    const proj   = fullTask?.project as { name?: string; client?: { telegram_chat_id?: number } } | null
    const tgId   = proj?.client?.telegram_chat_id
    const deliv  = ((fullTask?.deliverables ?? []) as { file_url: string; file_name: string }[])[0]

    if (tgId && deliv) {
      await telegram.clientDeliverableReady(String(tgId), {
        taskId:          id,
        taskTitle:       task.title,
        deliverableUrl:  deliv.file_url,
        projectName:     proj?.name ?? '',
      })
    }

    return NextResponse.json({ success: true, status: 'approved', client_notified: !!tgId })
  }

  // Publicar en grupo de Telegram
  if (body.action === 'publish_to_group') {
    const { skills = [], payUsd = 0, estimatedHours = 0, domain = '' } = body
    const msgId = await telegram.publishTaskToGroup({
      taskId: id,
      title: task.title,
      domain,
      description: body.description ?? '',
      skills,
      payUsd,
      estimatedHours,
      billing: 'one_time',
    })
    if (msgId) {
      await supabase.from('tasks').update({ telegram_group_message_id: msgId }).eq('id', id)
    }
    return NextResponse.json({ success: true, message_id: msgId })
  }

  // Actualizar status genérico
  if (body.status) {
    await supabase.from('tasks').update({ status: body.status }).eq('id', id)
    return NextResponse.json({ success: true })
  }

  return NextResponse.json({ error: 'Acción no reconocida' }, { status: 400 })
}
