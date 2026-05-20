'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface TaskMini { id: string; status: string; pay_usd: number | null; paid_at: string | null; client_authorized_at: string | null }
interface Project {
  id: string; name: string; status: string; start_date: string
  one_time_value: number | null; monthly_value: number | null
  client: { company_name: string; website_url: string | null; portal_token: string } | null
  tasks: TaskMini[]
}

const fmtUSD = (n: number | null) =>
  n != null ? `$${n.toLocaleString('en-US', { minimumFractionDigits: 0 })}` : '—'

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    fetch('/api/app/projects-list').then(r => r.json())
      .then(d => { setProjects(d.projects ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : ''

  return (
    <div className="space-y-6">
      <div>
        <p className="text-white/40 text-sm">ERP</p>
        <h1 className="text-2xl font-black text-white">Proyectos</h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
        </div>
      ) : projects.length === 0 ? (
        <p className="text-center text-white/25 py-16">Sin proyectos activos</p>
      ) : (
        <div className="space-y-3">
          {projects.map(p => {
            const tasks       = p.tasks ?? []
            const total       = tasks.length
            const done        = tasks.filter(t => t.status === 'approved').length
            const inProgress  = tasks.filter(t => t.status === 'in_progress').length
            const review      = tasks.filter(t => t.status === 'review').length
            const urgentPay   = tasks.filter(t => t.client_authorized_at && !t.paid_at).length
            const paidAmt     = tasks.filter(t => t.paid_at).reduce((s, t) => s + (t.pay_usd ?? 0), 0)
            const pendingAmt  = tasks.filter(t => !t.paid_at).reduce((s, t) => s + (t.pay_usd ?? 0), 0)
            const progress    = total > 0 ? Math.round((done / total) * 100) : 0
            const portalUrl   = p.client?.portal_token ? `${baseUrl}/portal?token=${p.client.portal_token}` : null

            return (
              <div key={p.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
                <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-bold text-base truncate">{p.name}</p>
                    <p className="text-white/30 text-xs mt-0.5">
                      {p.client?.website_url ?? p.client?.company_name ?? '—'}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {p.one_time_value && (
                      <p className="text-white/60 text-sm font-bold">{fmtUSD(p.one_time_value)}</p>
                    )}
                    {p.monthly_value && (
                      <p className="text-[#6c63ff] text-xs font-bold">{fmtUSD(p.monthly_value)}/mes</p>
                    )}
                  </div>
                </div>

                {/* Barra de progreso */}
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-white/30 text-xs">{done}/{total} tareas completadas</p>
                    <p className="text-white/50 text-xs font-bold">{progress}%</p>
                  </div>
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-[#6c63ff] rounded-full transition-all" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                {/* Mini stats */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {inProgress > 0 && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400">
                      🔵 {inProgress} en progreso
                    </span>
                  )}
                  {review > 0 && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
                      ⏳ {review} en revisión
                    </span>
                  )}
                  {urgentPay > 0 && (
                    <span className="text-[10px] px-2 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 font-bold">
                      🔴 {urgentPay} por pagar
                    </span>
                  )}
                </div>

                {/* Financiero */}
                <div className="flex items-center gap-4 pt-3 border-t border-white/5 flex-wrap">
                  <div>
                    <p className="text-white/25 text-[10px]">Pagado a devs</p>
                    <p className="text-green-400 font-bold text-sm">{fmtUSD(paidAmt)}</p>
                  </div>
                  <div>
                    <p className="text-white/25 text-[10px]">Pendiente</p>
                    <p className="text-amber-400 font-bold text-sm">{fmtUSD(pendingAmt)}</p>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <Link href={`/app/projects/${p.id}`}
                      className="text-[10px] px-3 py-1.5 rounded-lg bg-[#6c63ff]/15 border border-[#6c63ff]/30 text-[#a5b4fc] hover:bg-[#6c63ff]/25 transition-all font-bold"
                    >
                      Gestionar →
                    </Link>
                    {portalUrl && (
                      <a href={portalUrl} target="_blank" rel="noopener noreferrer"
                        className="text-[10px] px-3 py-1.5 rounded-lg border border-[#6c63ff]/30 text-[#6c63ff]/60 hover:text-[#6c63ff] hover:border-[#6c63ff]/50 transition-all"
                      >
                        🔗 Portal cliente
                      </a>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
