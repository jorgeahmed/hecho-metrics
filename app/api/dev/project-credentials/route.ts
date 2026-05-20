// GET /api/dev/project-credentials?task_id=xxx
// Devuelve las credenciales disponibles para el proyecto de una tarea
// Solo labels y plataformas — SIN valores cifrados

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const taskId = req.nextUrl.searchParams.get('task_id')
  if (!taskId) return NextResponse.json({ credentials: [] })

  const supabase = await createServiceClient()

  // Verificar que la tarea está asignada a este dev
  const { data: task } = await supabase
    .from('tasks')
    .select('id, project:project_id ( client_id )')
    .eq('id', taskId)
    .eq('dev_app_id', session.developer_id)
    .maybeSingle()

  if (!task) return NextResponse.json({ credentials: [] })

  const clientId = (task.project as { client_id?: string } | null)?.client_id
  if (!clientId) return NextResponse.json({ credentials: [] })

  const { data } = await supabase
    .from('client_credentials')
    .select('id, label, platform, username, url')
    .eq('client_id', clientId)

  return NextResponse.json({ credentials: data ?? [] })
}
