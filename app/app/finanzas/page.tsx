import { redirect } from 'next/navigation'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { evaluateCompliance, type FiscalInfo, type InvoiceInfo } from '@/lib/finance/compliance'
import FinanzasPanel from '@/components/finanzas/FinanzasPanel'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Finanzas — Echo Metrics' }

export default async function FinanzasPage() {
  const user = await getAppUser()
  if (!user) redirect('/app/auth')

  const supabase = await createServiceClient()
  const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)

  // Pagos pendientes de procesar (cliente autorizó, sin paid_at)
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
    .order('pay_usd', { ascending: false })

  // Pagos del mes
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

  const allTasks  = tasks ?? []
  const devIds    = [...new Set(allTasks.map(t => t.dev_app_id).filter(Boolean))] as string[]
  const taskIds   = allTasks.map(t => t.id)

  const [{ data: fiscalRows }, { data: invoiceRows }, { data: auditRows }, { data: devRows }] =
    await Promise.all([
      devIds.length  ? supabase.from('developer_fiscal_info').select('*').in('developer_id', devIds) : Promise.resolve({ data: [] }),
      taskIds.length ? supabase.from('task_invoices').select('*').in('task_id', taskIds).order('submitted_at', { ascending: false }) : Promise.resolve({ data: [] }),
      taskIds.length ? supabase.from('payment_audit_log').select('*').in('task_id', taskIds).order('created_at', { ascending: false }) : Promise.resolve({ data: [] }),
      devIds.length  ? supabase.from('developer_applications').select('id, name, email, telegram, telegram_chat_id').in('id', devIds) : Promise.resolve({ data: [] }),
    ])

  const fiscalMap: Record<string, FiscalInfo>  = Object.fromEntries((fiscalRows  ?? []).map(f => [f.developer_id, f]))
  const devMap:    Record<string, typeof devRows extends (infer T)[] | null ? T : never> = Object.fromEntries((devRows ?? []).map(d => [d.id, d]))

  // Una factura activa (no superseded) por tarea
  const invoiceMap: Record<string, InvoiceInfo> = {}
  for (const inv of (invoiceRows ?? [])) {
    if (inv.status !== 'superseded' && !invoiceMap[inv.task_id]) {
      invoiceMap[inv.task_id] = inv as InvoiceInfo
    }
  }

  const auditMap: Record<string, object[]> = {}
  for (const log of (auditRows ?? [])) {
    ;(auditMap[log.task_id] ??= []).push(log)
  }

  const enriched = allTasks.map(task => {
    const dev        = task.dev_app_id ? (devMap as Record<string, { id: string; name: string; email: string; telegram: string | null; telegram_chat_id: number | null }>)[task.dev_app_id] ?? null : null
    const fiscal     = task.dev_app_id ? fiscalMap[task.dev_app_id] ?? null : null
    const invoice    = invoiceMap[task.id] ?? null
    const compliance = evaluateCompliance(fiscal, invoice)
    return { ...task, dev, fiscal, invoice, compliance, audit_log: auditMap[task.id] ?? [] }
  })

  // Stats
  const locked  = enriched.filter(t => t.payment_locked).length
  const pending = enriched.filter(t => !t.payment_locked).length

  const recentDevIds = [...new Set((recentPaid ?? []).map(t => t.dev_app_id).filter(Boolean))] as string[]
  const { data: recentDevs } = recentDevIds.length
    ? await supabase.from('developer_applications').select('id, name').in('id', recentDevIds)
    : { data: [] }
  const recentDevMap = Object.fromEntries((recentDevs ?? []).map(d => [d.id, d]))
  const recent = (recentPaid ?? []).map(t => ({
    ...t,
    dev: t.dev_app_id ? (recentDevMap[t.dev_app_id] ?? null) : null,
  }))
  const totalPaidMonth = recent.reduce((s, t) => s + Number(t.pay_usd ?? 0), 0)

  return (
    <FinanzasPanel
      payments={enriched as unknown as Parameters<typeof FinanzasPanel>[0]['payments']}
      recent={recent as unknown as Parameters<typeof FinanzasPanel>[0]['recent']}
      stats={{ locked, pending, totalPaidMonth }}
    />
  )
}
