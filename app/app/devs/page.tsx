'use client'

import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

interface DevApp {
  id: string
  name: string
  email: string
  telegram: string | null
  telegram_chat_id: number | null
  skills: string[]
  hours_week: string
  portfolio_url: string | null
  message: string | null
  status: 'pending' | 'approved' | 'rejected'
  created_at: string
}

export default function DevsPage() {
  const [devs, setDevs]       = useState<DevApp[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter]   = useState<'pending' | 'approved' | 'all'>('pending')
  const [acting, setActing]   = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/app/devs-list')
      .then(r => r.json())
      .then(d => { setDevs(d.devs ?? []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  async function doAction(id: string, action: 'approve' | 'reject') {
    setActing(id)
    const res = await fetch(`/api/app/devs/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    if (res.ok) {
      const newStatus = action === 'approve' ? 'approved' : 'rejected'
      setDevs(prev => prev.map(d => d.id === id ? { ...d, status: newStatus } : d))
    }
    setActing(null)
  }

  const filtered = filter === 'all' ? devs : devs.filter(d => d.status === filter)
  const pendingCount = devs.filter(d => d.status === 'pending').length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">Equipo</p>
          <h1 className="text-2xl font-black text-white">Desarrolladores</h1>
        </div>
        {pendingCount > 0 && (
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400">
            {pendingCount} pendiente{pendingCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        {[
          { v: 'pending' as const,  label: `Pendientes (${pendingCount})` },
          { v: 'approved' as const, label: `Aprobados (${devs.filter(d=>d.status==='approved').length})` },
          { v: 'all' as const,      label: `Todos (${devs.length})` },
        ].map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              filter === f.v
                ? 'bg-[#6c63ff]/15 border-[#6c63ff]/40 text-[#a5b4fc] font-bold'
                : 'border-white/10 text-white/40 hover:border-white/20'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-white/25">Sin solicitudes</div>
      ) : (
        <div className="space-y-3">
          {filtered.map(dev => (
            <div key={dev.id}
              className={`rounded-xl border p-5 transition-all ${
                dev.status === 'pending'
                  ? 'border-amber-500/20 bg-amber-500/5'
                  : dev.status === 'approved'
                  ? 'border-green-500/15 bg-white/[0.02]'
                  : 'border-white/5 bg-white/[0.01] opacity-60'
              }`}
            >
              <div className="flex items-start gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <p className="text-white font-bold text-sm">{dev.name}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      dev.status === 'pending'  ? 'text-amber-400 bg-amber-500/10 border-amber-500/30' :
                      dev.status === 'approved' ? 'text-green-400 bg-green-500/10 border-green-500/20' :
                                                  'text-white/30 bg-white/5 border-white/10'
                    }`}>
                      {dev.status === 'pending' ? 'Pendiente' : dev.status === 'approved' ? 'Aprobado' : 'Rechazado'}
                    </span>
                  </div>
                  <p className="text-white/40 text-xs">{dev.email}</p>
                  {dev.telegram && <p className="text-[#6c63ff]/60 text-xs mt-0.5">{dev.telegram}</p>}

                  <div className="flex flex-wrap gap-1 mt-2">
                    {dev.skills.map(s => (
                      <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-[#6c63ff]/10 border border-[#6c63ff]/20 text-[#a5b4fc]">
                        {s}
                      </span>
                    ))}
                  </div>

                  <p className="text-white/30 text-xs mt-1.5">
                    ⏱ {dev.hours_week} hrs/semana
                    {dev.portfolio_url && (
                      <> · <a href={dev.portfolio_url} target="_blank" rel="noopener noreferrer" className="text-[#6c63ff]/60 hover:text-[#6c63ff] transition-colors">Portfolio →</a></>
                    )}
                  </p>

                  {dev.message && (
                    <p className="text-white/30 text-xs mt-1.5 italic bg-white/5 rounded-lg px-3 py-2 border border-white/8">
                      "{dev.message}"
                    </p>
                  )}
                </div>

                <div className="flex-shrink-0 text-right">
                  <p className="text-white/20 text-[10px] mb-2">
                    {format(new Date(dev.created_at), "d MMM yyyy", { locale: es })}
                  </p>
                  {dev.status === 'pending' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => doAction(dev.id, 'reject')}
                        disabled={acting === dev.id}
                        className="text-xs px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                      >
                        Rechazar
                      </button>
                      <button
                        onClick={() => doAction(dev.id, 'approve')}
                        disabled={acting === dev.id}
                        className="text-xs px-3 py-1.5 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 hover:bg-green-500/25 transition-all disabled:opacity-50 font-bold"
                      >
                        {acting === dev.id ? '...' : '✓ Aprobar'}
                      </button>
                    </div>
                  )}
                  {dev.status === 'approved' && (
                    <p className="text-green-400/60 text-xs">✓ Activo</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
