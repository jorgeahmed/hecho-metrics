'use client'

import { useState } from 'react'

interface Deliverable { id: string; file_url: string; file_name: string; approved: boolean | null }
interface Task {
  id: string; title: string; description: string | null; status: string
  estimated_hours: number; client_authorized_at: string | null; paid_at: string | null
  pay_usd: number | null; project_price_usd: number | null; deliverables: Deliverable[]
}
interface Project { id: string; name: string; status: string; start_date: string; tasks: Task[] }
interface Client  { id: string; company_name: string; contact_name: string; email: string; website_url: string | null }

const STATUS_MAP: Record<string, { label: string; color: string; icon: string }> = {
  backlog:     { label: 'Pendiente',    color: 'text-white/40',  icon: '⏸' },
  in_progress: { label: 'En progreso',  color: 'text-blue-400',  icon: '🔵' },
  review:      { label: 'En revisión',  color: 'text-amber-400', icon: '⏳' },
  approved:    { label: 'Completado',   color: 'text-green-400', icon: '✅' },
  blocked:     { label: 'Bloqueado',    color: 'text-red-400',   icon: '🚫' },
}

export default function ClientPortalView({ client, projects, token }: {
  client: Client; projects: Project[]; token: string
}) {
  const [authorizing, setAuthorizing] = useState<string | null>(null)
  const [authorized, setAuthorized]   = useState<Set<string>>(new Set())
  const [error, setError]             = useState('')

  async function authorizeTask(taskId: string) {
    setAuthorizing(taskId); setError('')
    try {
      const res = await fetch('/api/portal/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task_id: taskId, token }),
      })
      const json = await res.json()
      if (!res.ok && !json.already_authorized) throw new Error(json.error)
      setAuthorized(prev => new Set([...prev, taskId]))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error. Intenta de nuevo.')
    } finally {
      setAuthorizing(null)
    }
  }

  const allTasks     = projects.flatMap(p => p.tasks ?? [])
  const totalPagas   = allTasks.filter(t => t.paid_at).length
  const totalActivas = allTasks.filter(t => !t.paid_at && t.status !== 'backlog').length
  const pendAuth     = allTasks.filter(t => t.status === 'approved' && !t.client_authorized_at && !authorized.has(t.id)).length

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-2xl font-black text-white">Echo<span className="text-[#6c63ff]">Metrics</span></p>
          <p className="text-white/40 text-sm mt-0.5">Portal de Cliente</p>
        </div>
        <div className="text-right">
          <p className="text-white font-bold">{client.company_name}</p>
          <p className="text-white/40 text-xs">{client.contact_name}</p>
          {client.website_url && <p className="text-[#6c63ff]/60 text-xs">{client.website_url}</p>}
        </div>
      </div>

      {/* Stats rápidas */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Tareas activas',       value: totalActivas, color: 'text-blue-400' },
          { label: 'Esperando tu OK',      value: pendAuth,     color: pendAuth > 0 ? 'text-amber-400' : 'text-white/30' },
          { label: 'Completadas y pagadas',value: totalPagas,   color: 'text-green-400' },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-white/8 bg-white/[0.03] p-4 text-center">
            <p className={`font-black text-2xl ${s.color}`}>{s.value}</p>
            <p className="text-white/30 text-xs mt-1 leading-tight">{s.label}</p>
          </div>
        ))}
      </div>

      {pendAuth > 0 && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/8 px-5 py-4 flex items-center gap-3">
          <span className="text-2xl">👆</span>
          <div>
            <p className="text-amber-300 font-bold text-sm">
              Tienes {pendAuth} entregable{pendAuth > 1 ? 's' : ''} esperando tu autorización
            </p>
            <p className="text-white/40 text-xs mt-0.5">
              Al aprobar, se activa el pago al desarrollador. Solo aprueba si estás conforme.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">{error}</div>
      )}

      {/* Proyectos */}
      {projects.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-white/25 text-sm">No hay proyectos activos en este momento.</p>
          <p className="text-white/15 text-xs mt-1">¿Tienes alguna duda? Contáctanos por Telegram.</p>
        </div>
      ) : projects.map(project => (
        <div key={project.id} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-white font-bold text-base">{project.name}</h2>
            <span className="text-xs text-green-400 bg-green-500/10 border border-green-500/20 px-2.5 py-1 rounded-full font-bold">
              Activo
            </span>
          </div>

          {(project.tasks ?? []).length === 0 ? (
            <p className="text-white/25 text-sm py-4 text-center">Sin tareas asignadas aún</p>
          ) : (project.tasks ?? []).map(task => {
            const st        = STATUS_MAP[task.status] ?? STATUS_MAP.in_progress
            const isAuthed  = !!task.client_authorized_at || authorized.has(task.id)
            const isPaid    = !!task.paid_at
            const needsAuth = task.status === 'approved' && !isAuthed && !isPaid
            const delivering = (task.deliverables ?? []).filter(d => d.approved !== false)

            return (
              <div key={task.id}
                className={`rounded-xl border p-5 transition-all ${
                  needsAuth ? 'border-amber-500/30 bg-amber-500/5' :
                  isPaid    ? 'border-green-500/15 bg-white/[0.02]' :
                              'border-white/8 bg-white/[0.02]'
                }`}
              >
                {/* Header de tarea */}
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="text-white font-semibold text-sm">{task.title}</p>
                  <span className={`text-xs font-bold flex-shrink-0 ${st.color}`}>
                    {st.icon} {isPaid ? 'Pagado ✓' : isAuthed ? 'Autorizado ✓' : st.label}
                  </span>
                </div>

                {task.description && (
                  <p className="text-white/40 text-xs leading-relaxed mb-3">{task.description}</p>
                )}

                {/* Entregables */}
                {delivering.length > 0 && (
                  <div className="space-y-1.5 mb-3">
                    {delivering.map(d => (
                      <a key={d.id} href={d.file_url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center gap-2 text-xs text-[#6c63ff] hover:text-[#a5b4fc] transition-colors"
                      >
                        🔗 <span className="underline">{d.file_name}</span>
                      </a>
                    ))}
                  </div>
                )}

                {/* Botón de autorización */}
                {needsAuth && (
                  <button
                    onClick={() => authorizeTask(task.id)}
                    disabled={authorizing === task.id}
                    className="w-full mt-1 rounded-xl bg-green-500/15 border border-green-500/30 hover:bg-green-500/25 active:scale-[0.98] transition-all py-2.5 text-green-400 font-bold text-sm disabled:opacity-50"
                  >
                    {authorizing === task.id
                      ? 'Procesando...'
                      : '✓ Aprobar entregable y autorizar pago'}
                  </button>
                )}

                {isAuthed && !isPaid && (
                  <p className="text-amber-400/70 text-xs mt-2">
                    ✓ Autorizado — el pago al desarrollador está en proceso
                  </p>
                )}
                {isPaid && (
                  <p className="text-green-400/70 text-xs mt-2">✓ Pago completado</p>
                )}
              </div>
            )
          })}
        </div>
      ))}

      <div className="border-t border-white/5 pt-6 text-center">
        <p className="text-white/20 text-xs">
          ¿Dudas sobre tu proyecto? Escríbenos a{' '}
          <a href={`https://t.me/${process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? 'EchoMx_Bot'}`}
             className="text-[#6c63ff]/60 hover:text-[#6c63ff]" target="_blank" rel="noopener noreferrer">
            @EchoMx_Bot
          </a>
          {' '}o a ventas@echometrics.com
        </p>
      </div>
    </div>
  )
}
