import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

// Fórmula de pago al dev (Stripe + overhead + 30% comisión)
function devPayout(price: number) {
  const net = price - (price * 0.029 + 0.30) - 15
  return net * 0.70
}

export default async function AppDashboard() {
  const user = await getAppUser()
  if (!user) redirect('/app/auth')

  const supabase = await createServiceClient()
  const today    = new Date(); today.setHours(0, 0, 0, 0)
  const month    = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0)

  const [
    { count: leadsHoy },
    { count: leadsSinContactar },
    { count: proyectosActivos },
    { count: devsP },
    { data: tareasFinancieras },
    { data: suscripciones },
    { data: recentLeads },
    { data: enRevision },
  ] = await Promise.all([
    supabase.from('leads').select('id', { count: 'exact', head: true })
      .gte('created_at', today.toISOString()),
    supabase.from('leads').select('id', { count: 'exact', head: true })
      .eq('status', 'new'),
    supabase.from('projects').select('id', { count: 'exact', head: true })
      .eq('status', 'active'),
    supabase.from('developer_applications').select('id', { count: 'exact', head: true })
      .eq('status', 'pending'),
    // Tareas con datos de pago (approved + en progreso/revisión)
    supabase.from('tasks')
      .select('id, status, project_price_usd, pay_usd, client_authorized_at, paid_at')
      .not('project_price_usd', 'is', null),
    // Suscripciones del mes
    supabase.from('developer_subscriptions')
      .select('amount_usd, tier, status')
      .gte('paid_at', month.toISOString())
      .eq('status', 'paid'),
    supabase.from('leads')
      .select('id, name, email, website_url, status, source, created_at')
      .order('created_at', { ascending: false })
      .limit(6),
    supabase.from('tasks')
      .select(`id, title, updated_at,
        project:project_id ( name, client:client_id ( company_name ) )`)
      .eq('status', 'review')
      .order('updated_at', { ascending: false })
      .limit(5),
  ])

  // ── Calcular métricas financieras ──────────────────────────
  const tareas = tareasFinancieras ?? []

  const pagadasMes     = tareas.filter(t => t.paid_at && new Date(t.paid_at) >= month)
  const urgentes       = tareas.filter(t => t.status === 'approved' && t.client_authorized_at && !t.paid_at)
  const pendCliente    = tareas.filter(t => t.status === 'approved' && !t.client_authorized_at && !t.paid_at)
  const totalPagado    = pagadasMes.reduce((s, t) => s + (t.pay_usd ?? devPayout(t.project_price_usd)), 0)
  const totalUrgente   = urgentes.reduce((s, t) => s + (t.pay_usd ?? devPayout(t.project_price_usd)), 0)
  const totalPendCli   = pendCliente.reduce((s, t) => s + (t.pay_usd ?? devPayout(t.project_price_usd)), 0)
  const ingresosCobr   = pagadasMes.reduce((s, t) => s + (t.project_price_usd ?? 0), 0)
  const margenEcho     = ingresosCobr - totalPagado - pagadasMes.reduce((s, t) => s + ((t.project_price_usd ?? 0) * 0.029 + 0.30 + 15), 0)

  const subsPagadas    = (suscripciones ?? []).reduce((s, sub) => s + sub.amount_usd, 0)
  const devengadoTotal = totalUrgente + totalPendCli

  const fmtUSD = (n: number) => `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

  const statusLabel: Record<string, string> = {
    new:'Nuevo', contacted:'Contactado', qualified:'Calificado', disqualified:'Descartado',
  }
  const statusColor: Record<string, string> = {
    new: 'text-[#6c63ff] bg-[#6c63ff]/10 border-[#6c63ff]/30',
    contacted: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
    qualified: 'text-green-400 bg-green-500/10 border-green-500/20',
    disqualified: 'text-white/30 bg-white/5 border-white/10',
  }

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">Bienvenido</p>
          <h1 className="text-2xl font-black text-white">{user.full_name}</h1>
        </div>
        <p className="text-white/20 text-xs">
          {new Date().toLocaleDateString('es-MX', { day:'numeric', month:'long', year:'numeric' })}
        </p>
      </div>

      {/* ── Stats operativos ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label:'Leads hoy',         value: leadsHoy??0,          href:'/app/leads', color:'text-[#6c63ff]', urgent:(leadsHoy??0)>0 },
          { label:'Sin contactar',     value: leadsSinContactar??0, href:'/app/leads', color:'text-blue-400',  urgent:(leadsSinContactar??0)>3 },
          { label:'Proyectos activos', value: proyectosActivos??0,  href:'/app/tasks', color:'text-green-400', urgent:false },
          { label:'Devs pendientes',   value: devsP??0,             href:'/app/devs',  color:'text-rose-400',  urgent:(devsP??0)>0 },
        ].map(s => (
          <Link key={s.label} href={s.href}
            className={`rounded-xl border p-4 hover:border-white/20 transition-all ${
              s.urgent && s.value > 0 ? 'border-white/15 bg-white/[0.04]' : 'border-white/8 bg-white/[0.02]'
            }`}
          >
            <p className={`font-black text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-xs mt-1 leading-tight">{s.label}</p>
          </Link>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          BLOQUE FINANCIERO — Pagado vs Devengado
      ══════════════════════════════════════════════════════ */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-base">Flujo de caja — {new Date().toLocaleDateString('es-MX',{month:'long', year:'numeric'})}</h2>
          <span className="text-white/20 text-xs">Solo tareas con precio asignado</span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">

          {/* PAGADO */}
          <div className="rounded-xl border border-green-500/25 bg-green-500/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <p className="text-green-400 text-xs font-bold uppercase tracking-wide">Pagado a devs</p>
            </div>
            <p className="text-white font-black text-xl">{fmtUSD(totalPagado)}</p>
            <p className="text-white/30 text-xs mt-1">SPEI enviado · {pagadasMes.length} tarea{pagadasMes.length !== 1 ? 's' : ''}</p>
          </div>

          {/* URGENTE */}
          <div className={`rounded-xl border p-4 ${totalUrgente > 0 ? 'border-red-500/40 bg-red-500/8 animate-pulse' : 'border-white/8 bg-white/[0.02]'}`}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`w-2 h-2 rounded-full ${totalUrgente > 0 ? 'bg-red-500' : 'bg-white/20'}`} />
              <p className={`text-xs font-bold uppercase tracking-wide ${totalUrgente > 0 ? 'text-red-400' : 'text-white/30'}`}>
                Pagar ahora
              </p>
              {totalUrgente > 0 && <span className="text-[10px] bg-red-500 text-white font-black px-1.5 py-0.5 rounded-full">{urgentes.length}</span>}
            </div>
            <p className={`font-black text-xl ${totalUrgente > 0 ? 'text-red-300' : 'text-white/30'}`}>{fmtUSD(totalUrgente)}</p>
            <p className="text-white/30 text-xs mt-1">Cliente autorizó · SPEI pendiente</p>
          </div>

          {/* DEVENGADO PENDIENTE CLIENTE */}
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <p className="text-amber-400 text-xs font-bold uppercase tracking-wide">Pend. cliente</p>
            </div>
            <p className="text-white font-black text-xl">{fmtUSD(totalPendCli)}</p>
            <p className="text-white/30 text-xs mt-1">Equipo aprobó · cliente sin autorizar</p>
          </div>

          {/* INGRESOS + MARGEN */}
          <div className="rounded-xl border border-[#6c63ff]/25 bg-[#6c63ff]/5 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[#6c63ff]" />
              <p className="text-[#6c63ff] text-xs font-bold uppercase tracking-wide">Margen Echo</p>
            </div>
            <p className="text-white font-black text-xl">{fmtUSD(margenEcho)}</p>
            <p className="text-white/30 text-xs mt-1">De {fmtUSD(ingresosCobr)} cobrado</p>
          </div>
        </div>

        {/* Barra de composición del devengado */}
        {devengadoTotal > 0 && (
          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white/60 text-xs font-bold">Devengado total — {fmtUSD(devengadoTotal)}</p>
              <p className="text-white/30 text-xs">{urgentes.length + pendCliente.length} tareas aprobadas sin pagar</p>
            </div>
            <div className="flex rounded-full overflow-hidden h-2 bg-white/5">
              {devengadoTotal > 0 && (
                <>
                  <div className="bg-red-500 transition-all" style={{width:`${(totalUrgente/devengadoTotal*100).toFixed(1)}%`}} title={`Pagar ahora: ${fmtUSD(totalUrgente)}`} />
                  <div className="bg-amber-500 transition-all" style={{width:`${(totalPendCli/devengadoTotal*100).toFixed(1)}%`}} title={`Pendiente cliente: ${fmtUSD(totalPendCli)}`} />
                </>
              )}
            </div>
            <div className="flex gap-4 mt-2">
              <span className="flex items-center gap-1.5 text-xs text-red-400"><span className="w-2 h-2 rounded-full bg-red-500"/>Pagar ahora {fmtUSD(totalUrgente)}</span>
              <span className="flex items-center gap-1.5 text-xs text-amber-400"><span className="w-2 h-2 rounded-full bg-amber-500"/>Pendiente cliente {fmtUSD(totalPendCli)}</span>
            </div>
          </div>
        )}

        {/* Suscripciones */}
        {subsPagadas > 0 && (
          <div className="mt-3 rounded-xl border border-white/8 bg-white/[0.02] p-4 flex items-center justify-between">
            <div>
              <p className="text-white/50 text-xs font-bold">Suscripciones de devs cobradas este mes</p>
              <p className="text-white/25 text-xs mt-0.5">Starter $29 · Pro $79 · descuento al primer proyecto del mes</p>
            </div>
            <p className="text-white font-black text-lg">{fmtUSD(subsPagadas)}</p>
          </div>
        )}
      </div>

      {/* ── Actividad reciente ── */}
      <div className="grid sm:grid-cols-2 gap-6">

        {/* Últimos leads */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-bold text-sm">Últimos leads</h2>
            <Link href="/app/leads" className="text-[#6c63ff] text-xs hover:text-[#a5b4fc] transition-colors">Ver todos →</Link>
          </div>
          <div className="space-y-2">
            {(recentLeads ?? []).length === 0 ? (
              <p className="text-white/25 text-sm py-4 text-center">Sin leads aún</p>
            ) : (recentLeads ?? []).map(lead => (
              <div key={lead.id} className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-white/80 text-xs font-medium truncate">{lead.name}</p>
                  <p className="text-white/30 text-[11px] truncate">{lead.website_url}</p>
                </div>
                {lead.source === 'landing_audit_no_website' && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold flex-shrink-0">Sin web</span>
                )}
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex-shrink-0 ${statusColor[lead.status] ?? 'text-white/30 bg-white/5 border-white/10'}`}>
                  {statusLabel[lead.status] ?? lead.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Entregables en revisión */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-white font-bold text-sm">Entregables en revisión</h2>
            <Link href="/app/tasks" className="text-[#6c63ff] text-xs hover:text-[#a5b4fc] transition-colors">Ver todos →</Link>
          </div>
          <div className="space-y-2">
            {(enRevision ?? []).length === 0 ? (
              <p className="text-white/25 text-sm py-4 text-center">Sin entregables pendientes ✓</p>
            ) : (enRevision ?? []).map(task => {
              const client = (task.project as { client?: { company_name?: string } } | null)?.client
              return (
                <Link key={task.id} href={`/app/tasks?review=${task.id}`}
                  className="flex items-center gap-3 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2.5 hover:bg-amber-500/10 transition-all"
                >
                  <span className="text-amber-400 text-xs flex-shrink-0">⏳</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 text-xs truncate">{task.title}</p>
                    <p className="text-white/30 text-[11px] truncate">{client?.company_name}</p>
                  </div>
                  <span className="text-white/20 text-xs">→</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
