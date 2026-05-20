import { redirect } from 'next/navigation'
import Link from 'next/link'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import {
  TIERS,
  getMaxConcurrent,
  getNextUnlock,
  calculateDevPayout,
} from '@/lib/developer/subscriptions'

export default async function DevDashboard() {
  const session = await getDevSession()
  if (!session) redirect('/dev/auth')

  const supabase = await createServiceClient()

  // Tareas activas
  const { data: activeTasks } = await supabase
    .from('tasks')
    .select(`
      id, title, status, estimated_hours, due_date,
      project:project_id ( name, client:client_id ( website_url ) )
    `)
    .eq('dev_app_id', session.developer_id)
    .in('status', ['in_progress', 'review', 'blocked'])
    .order('created_at', { ascending: false })

  // Historial del mes
  const monthStart = new Date()
  monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)

  const { data: monthHistory } = await supabase
    .from('tasks')
    .select('id, title, status, estimated_hours, updated_at')
    .eq('dev_app_id', session.developer_id)
    .eq('status', 'approved')
    .gte('updated_at', monthStart.toISOString())
    .order('updated_at', { ascending: false })

  // Suscripción del mes
  const { data: subscription } = await supabase
    .from('developer_subscriptions')
    .select('tier, amount_usd, status, paid_at')
    .eq('developer_id', session.developer_id)
    .gte('paid_at', monthStart.toISOString())
    .maybeSingle()

  const tier      = TIERS[session.tier]
  const maxActive = getMaxConcurrent(session.completedThisMonth)
  const nextUnlock = getNextUnlock(session.completedThisMonth)

  // Estimación de ganancias del mes
  const monthEarnings = (monthHistory ?? []).reduce((sum, t) => {
    const price   = (t.estimated_hours ?? 8) * 45
    const payout  = calculateDevPayout(price)
    return sum + payout.devPayout
  }, 0)

  const statusLabel: Record<string, { label: string; color: string }> = {
    in_progress: { label: 'En progreso', color: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    review:      { label: 'En revisión', color: 'text-amber-400 bg-amber-500/10 border-amber-500/20' },
    blocked:     { label: 'Bloqueado',   color: 'text-red-400 bg-red-500/10 border-red-500/20' },
    approved:    { label: 'Aprobado',    color: 'text-green-400 bg-green-500/10 border-green-500/20' },
  }

  return (
    <div className="space-y-8">

      {/* ── Header ── */}
      <div>
        <p className="text-white/40 text-sm">Bienvenido de vuelta</p>
        <h1 className="text-2xl font-black text-white mt-0.5">{session.name}</h1>
      </div>

      {/* ── Stats rápidas ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          {
            label: 'Plan actual',
            value: `${tier.emoji} ${tier.name}`,
            sub: `$${tier.priceMonthly}/mes`,
            color: 'text-[#6c63ff]',
          },
          {
            label: 'Proyectos activos',
            value: `${session.activeProjects} / ${maxActive > 10 ? '∞' : maxActive}`,
            sub: 'simultáneos',
            color: session.activeProjects >= maxActive ? 'text-red-400' : 'text-white',
          },
          {
            label: 'Completados este mes',
            value: String(session.completedThisMonth),
            sub: nextUnlock ? `${nextUnlock.completedNeeded - session.completedThisMonth} para siguiente nivel` : 'Nivel máximo',
            color: 'text-green-400',
          },
          {
            label: 'Ganancias del mes',
            value: `$${monthEarnings.toFixed(0)} USD`,
            sub: 'estimado',
            color: 'text-amber-400',
          },
        ].map(stat => (
          <div key={stat.label} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-white/40 text-xs mb-1">{stat.label}</p>
            <p className={`font-black text-lg ${stat.color}`}>{stat.value}</p>
            <p className="text-white/25 text-xs mt-0.5">{stat.sub}</p>
          </div>
        ))}
      </div>

      {/* ── Progreso de nivel ── */}
      {nextUnlock && (
        <div className="rounded-xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-4 flex items-center gap-4">
          <div className="text-2xl">🎯</div>
          <div className="flex-1">
            <p className="text-white/70 text-sm font-medium">
              Completa {nextUnlock.completedNeeded - session.completedThisMonth} proyecto(s) más este mes
            </p>
            <p className="text-[#6c63ff] text-xs mt-0.5">{nextUnlock.reward}</p>
          </div>
          <div className="text-right">
            <p className="text-white font-black">{session.completedThisMonth}/{nextUnlock.completedNeeded}</p>
            <div className="w-20 h-1.5 bg-white/10 rounded-full mt-1">
              <div
                className="h-full bg-[#6c63ff] rounded-full transition-all"
                style={{ width: `${Math.min(100, (session.completedThisMonth / nextUnlock.completedNeeded) * 100)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Suscripción del mes ── */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-white/40 text-xs mb-0.5">Suscripción del mes</p>
          <p className="text-white font-bold text-sm">
            Plan {tier.name} — ${tier.priceMonthly} USD
          </p>
        </div>
        {subscription ? (
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${
            subscription.status === 'paid'
              ? 'bg-green-500/15 text-green-400 border border-green-500/30'
              : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
          }`}>
            {subscription.status === 'paid' ? '✓ Pagada' : '⏳ Pendiente de pago'}
          </span>
        ) : (
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-white/5 text-white/30 border border-white/10">
            Se carga al tomar tu primer tarea
          </span>
        )}
      </div>

      {/* ── Tareas activas ── */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold text-base">
            Mis tareas activas
            <span className="ml-2 text-white/30 font-normal text-sm">({activeTasks?.length ?? 0})</span>
          </h2>
          <Link href="/dev/ganancias" className="text-[#6c63ff] text-xs hover:text-[#a5b4fc] transition-colors">
            Ver historial →
          </Link>
        </div>

        {(!activeTasks || activeTasks.length === 0) ? (
          <div className="rounded-xl border border-white/8 bg-white/[0.02] p-8 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-white/40 text-sm">No tienes tareas activas.</p>
            <p className="text-white/25 text-xs mt-1">
              Únete al grupo de Telegram para ver las disponibles.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeTasks.map(task => {
              const client = (task.project as { client?: { website_url?: string } } | null)?.client
              const st     = statusLabel[task.status] ?? statusLabel['in_progress']
              const payout = calculateDevPayout((task.estimated_hours ?? 8) * 45)

              return (
                <Link
                  key={task.id}
                  href={`/dev/tasks/${task.id}`}
                  className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] p-4 hover:border-[#6c63ff]/40 hover:bg-[#6c63ff]/5 transition-all group"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-semibold text-sm truncate group-hover:text-[#a5b4fc] transition-colors">
                      {task.title}
                    </p>
                    <p className="text-white/30 text-xs mt-0.5">
                      {client?.website_url ?? 'Cliente'} · ~{task.estimated_hours ?? '?'} hrs
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${st.color}`}>
                      {st.label}
                    </span>
                    <span className="text-[#6c63ff] font-black text-sm">
                      ${payout.devPayout.toFixed(0)}
                    </span>
                    <span className="text-white/20 text-xs">→</span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
