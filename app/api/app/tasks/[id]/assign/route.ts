// POST /api/app/tasks/[id]/assign
// Asigna un dev a una tarea Y automáticamente:
//   1. Publica la tarea en el grupo de Telegram
//   2. Cambia status a 'backlog' (lista para que el dev la tome)
//   3. Guarda el message_id del grupo para poder editar después

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { telegram } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: taskId } = await params
  const { dev_app_id, skills, notes } = await req.json()

  const supabase = await createServiceClient()

  const { data: task } = await supabase
    .from('tasks')
    .select(`
      id, title, description, estimated_hours, project_price_usd,
      project:project_id ( name, client:client_id ( website_url, company_name ) )
    `)
    .eq('id', taskId)
    .single()

  if (!task) return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })

  const proj   = task.project as { client?: { website_url?: string; company_name?: string } } | null
  const domain = proj?.client?.website_url ?? proj?.client?.company_name ?? '—'

  // 1. Asignar dev y abrir la tarea
  await supabase.from('tasks')
    .update({ dev_app_id, status: 'backlog' })
    .eq('id', taskId)

  // 2. Publicar automáticamente en el grupo de Telegram
  const msgId = await telegram.publishTaskToGroup({
    taskId,
    title:          task.title,
    domain,
    description:    task.description ?? notes ?? '',
    skills:         skills ?? [],
    payUsd:         task.project_price_usd ?? 0,
    estimatedHours: task.estimated_hours ?? 0,
    billing:        'one_time',
  })

  if (msgId) {
    await supabase.from('tasks')
      .update({ telegram_group_message_id: msgId })
      .eq('id', taskId)
  }

  return NextResponse.json({
    success:        true,
    published:      !!msgId,
    group_message:  msgId,
  })
}
