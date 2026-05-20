// GET /api/app/finanzas
// Devuelve todos los pagos pendientes, bloqueados y recientes con datos de cumplimiento

import { NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { evaluateCompliance, type FiscalInfo, type InvoiceInfo } from '@/lib/finance/compliance'

export async function GET() {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0)

  // Pagos pendientes y bloqueados
  const { data: tasks } = await supabase
    .from('tasks')
    .select(`
      id, title, status, pay_usd, project_price_usd,
      client_authorized_at, paid_at,
      payment_locked, payment_lock_reason, payment_lock_at,
      dev_app_id,
      project:project_id (
        id, name,
        client:client_id ( id, company_name, contact_name, email )
      )
    `)
    .not('client_authorized_at', 'is', null)
    .is('paid_at', null)
    .order('client_authorized_at', { ascending: false })

  // Pagos recientes (últimos 30 días)
  const { data: recentPaid } = await supabase
    .from('tasks')
    .select(`
      id, title, pay_usd, paid_at, dev_app_id,
      project:project_id ( name, client:client_id ( company_name ) )
    `)
    .not('paid_at', 'is', null)
    .gte('paid_at', monthStart.toISOString())
    .order('paid_at', { ascending: false })
    .limit(20)

  if (!tasks) return NextResponse.json({ pending: [], recent: [] })

  // Cargar info fiscal + facturas + auditoría para cada tarea pendiente
  const devIds   = [...new Set(tasks.map(t => t.dev_app_id).filter(Boolean))] as string[]
  const taskIds  = tasks.map(t => t.id)

  const [{ data: fiscalRows }, { data: invoiceRows }, { data: auditRows }, { data: devRows }] =
    await Promise.all([
      supabase.from('developer_fiscal_info').select('*').in('developer_id', devIds),
      supabase.from('task_invoices').select('*').in('task_id', taskIds).order('submitted_at', { ascending: false }),
      supabase.from('payment_audit_log').select('*').in('task_id', taskIds).order('created_at', { ascending: false }),
      supabase.from('developer_applications').select('id, name, email, telegram, telegram_chat_id').in('id', devIds),
    ])

  const fiscalMap  = Object.fromEntries((fiscalRows  ?? []).map(f => [f.developer_id, f]))
  const devMap     = Object.fromEntries((devRows     ?? []).map(d => [d.id, d]))
  // Latest invoice per task
  const invoiceMap: Record<string, InvoiceInfo> = {}
  for (const inv of (invoiceRows ?? [])) {
    if (!invoiceMap[inv.task_id]) invoiceMap[inv.task_id] = inv as InvoiceInfo
  }
  // Audit log per task
  const auditMap: Record<string, typeof auditRows> = {}
  for (const log of (auditRows ?? [])) {
    ;(auditMap[log.task_id] ??= []).push(log)
  }

  const pending = tasks.map(task => {
    const dev     = task.dev_app_id ? devMap[task.dev_app_id]     : null
    const fiscal  = task.dev_app_id ? fiscalMap[task.dev_app_id]  : null
    const invoice = invoiceMap[task.id] ?? null
    const compliance = evaluateCompliance(
      fiscal as FiscalInfo | null,
      invoice,
    )
    return {
      ...task,
      dev,
      fiscal:    fiscal    ?? null,
      invoice:   invoice   ?? null,
      audit_log: auditMap[task.id] ?? [],
      compliance,
    }
  })

  // Enriquecer pagados recientes con dev
  const recentDevIds = [...new Set((recentPaid ?? []).map(t => t.dev_app_id).filter(Boolean))] as string[]
  const { data: recentDevs } = recentDevIds.length
    ? await supabase.from('developer_applications').select('id, name').in('id', recentDevIds)
    : { data: [] }
  const recentDevMap = Object.fromEntries((recentDevs ?? []).map(d => [d.id, d]))

  const recent = (recentPaid ?? []).map(t => ({
    ...t,
    dev: t.dev_app_id ? recentDevMap[t.dev_app_id] : null,
  }))

  return NextResponse.json({ pending, recent })
}
