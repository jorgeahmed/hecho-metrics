// GET /api/dev/tasks — tareas del dev autenticado
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { calculateDevPayout } from '@/lib/developer/subscriptions'

export async function GET(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const status   = req.nextUrl.searchParams.get('status') // 'active' | 'history'

  const statusFilter = status === 'history'
    ? ['approved', 'completed']
    : ['in_progress', 'review', 'blocked']

  const { data: tasks } = await supabase
    .from('tasks')
    .select(`
      id, title, description, status, estimated_hours, actual_hours,
      due_date, created_at, updated_at,
      project:project_id (
        id, name,
        client:client_id ( company_name, website_url )
      )
    `)
    .eq('dev_app_id', session.developer_id)
    .in('status', statusFilter)
    .order('created_at', { ascending: false })

  // Calcular payout estimado por tarea (basado en precio del proyecto)
  const enriched = (tasks ?? []).map(task => {
    // Usamos un precio promedio ya que no tenemos el precio de la tarea específica
    // En producción, la tabla tasks debería tener price_usd o service_id
    const estimatedPrice = (task.estimated_hours ?? 8) * 45 // $45 USD/hr promedio del catálogo
    const payout = calculateDevPayout(estimatedPrice)
    return { ...task, estimated_payout: payout.devPayout }
  })

  return NextResponse.json({ tasks: enriched })
}
