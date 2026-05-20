// POST /api/dev/tasks/[id]/deliverable
// El dev sube un link de entregable (Google Drive, GitHub, etc.)
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { telegram } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: taskId } = await params
  const { url, notes } = await req.json()

  if (!url) return NextResponse.json({ error: 'URL del entregable requerida' }, { status: 400 })

  const supabase = await createServiceClient()

  // Verificar que la tarea le pertenece al dev
  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, dev_app_id, status, project:project_id(name)')
    .eq('id', taskId)
    .eq('dev_app_id', session.developer_id)
    .maybeSingle()

  if (!task) return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })
  if (task.status === 'approved') return NextResponse.json({ error: 'Esta tarea ya fue aprobada' }, { status: 400 })

  // Guardar entregable y cambiar status a "review"
  await supabase.from('deliverables').insert({
    task_id:     taskId,
    uploaded_by: session.developer_id,
    file_name:   `Entregable — ${task.title}`,
    file_url:    url,
    approved:    null,
  })

  await supabase
    .from('tasks')
    .update({ status: 'review' })
    .eq('id', taskId)

  // Notificar al equipo
  const projectName = (task.project as { name?: string } | null)?.name ?? 'Proyecto'
  const notify = [
    process.env.TELEGRAM_JORGE_CHAT_ID,
    process.env.TELEGRAM_MARCO_CHAT_ID,
    process.env.TELEGRAM_ELI_CHAT_ID,
  ].filter(Boolean) as string[]

  for (const chatId of notify) {
    telegram.deliverableReady(chatId, {
      task:       task.title,
      freelancer: session.name,
    }).catch(() => {})
  }

  return NextResponse.json({ success: true })
}
