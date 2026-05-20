'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'

interface Dev { id: string; name: string; tier: string; skills: string[] }
interface Task {
  id: string; title: string; status: string; estimated_hours: number
  pay_usd: number | null; project_price_usd: number | null
  client_authorized_at: string | null; paid_at: string | null
  telegram_group_message_id: number | null; dev_app_id: string | null
  project: { name: string; client: { company_name: string; website_url: string | null } | null } | null
  deliverables: { id: string; file_url: string; file_name: string; approved: boolean | null }[]
}

const TABS = [
  { v:'review',      label:'⏳ En revisión',   urgent:true  },
  { v:'approved',    label:'✅ Por pagar',      urgent:true  },
  { v:'backlog',     label:'📋 Sin asignar',    urgent:false },
  { v:'in_progress', label:'🔵 En progreso',    urgent:false },
]

const fmtUSD = (n: number | null) =>
  n != null ? `$${n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}` : '—'

function TasksContent() {
  const searchParams = useSearchParams()
  const highlightId  = searchParams.get('review')
  const [tasks, setTasks]     = useState<Task[]>([])
  const [devs, setDevs]       = useState<Dev[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab]         = useState(highlightId ? 'review' : 'review')
  const [acting, setActing]   = useState<string | null>(null)
  const [assignModal, setAssignModal] = useState<string | null>(null)
  const [selectedDev, setSelectedDev] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const [taskRes, devRes] = await Promise.all([
      fetch(`/api/app/tasks-list?status=${tab}`).then(r => r.json()),
      fetch('/api/app/devs-list').then(r => r.json()),
    ])
    setTasks(taskRes.tasks ?? [])
    setDevs((devRes.devs ?? []).filter((d: Dev & { status: string }) => d.status === 'approved'))
    setLoading(false)
  }, [tab])

  useEffect(() => { load() }, [load])

  async function approveDeliverable(taskId: string) {
    setActing(taskId)
    await fetch(`/api/app/tasks/${taskId}`, {
      method:'PATCH', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ action:'approve_deliverable' }),
    })
    await load(); setActing(null)
  }

  async function confirmPayment(taskId: string) {
    setActing(taskId)
    await fetch(`/api/app/tasks/${taskId}/pay`, { method:'POST' })
    await load(); setActing(null)
  }

  async function assignDev(taskId: string) {
    if (!selectedDev) return
    setActing(taskId)
    await fetch(`/api/app/tasks/${taskId}/assign`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ dev_app_id: selectedDev, skills:[] }),
    })
    setAssignModal(null); setSelectedDev('')
    await load(); setActing(null)
  }

  const urgentCount = tasks.filter(t =>
    (tab === 'review' && !t.paid_at) ||
    (tab === 'approved' && t.client_authorized_at && !t.paid_at)
  ).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/40 text-sm">ERP</p>
          <h1 className="text-2xl font-black text-white">Tareas</h1>
        </div>
        {urgentCount > 0 && (
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400">
            {urgentCount} urgente{urgentCount > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl border border-white/10 bg-white/5 p-1 flex-wrap">
        {TABS.map(t => (
          <button key={t.v} onClick={() => setTab(t.v)}
            className={`flex-1 min-w-[120px] rounded-lg py-2 text-xs font-medium transition-all ${
              tab === t.v ? 'bg-[#6c63ff] text-white shadow-lg shadow-[#6c63ff]/20' : 'text-white/40 hover:text-white/70'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
        </div>
      ) : tasks.length === 0 ? (
        <div className="text-center py-16 text-white/25">Sin tareas en este estado ✓</div>
      ) : (
        <div className="space-y-3">
          {tasks.map(task => {
            const isHL     = task.id === highlightId
            const pending  = (task.deliverables ?? []).filter(d => d.approved === null)
            const isUrgent = tab === 'approved' && !!task.client_authorized_at && !task.paid_at
            const needsPay = tab === 'approved' && !!task.client_authorized_at && !task.paid_at
            const client   = task.project?.client

            return (
              <div key={task.id}
                className={`rounded-xl border p-5 transition-all ${
                  isHL || isUrgent ? 'border-red-500/30 bg-red-500/5' :
                  tab === 'review' ? 'border-amber-500/20 bg-amber-500/5' :
                  'border-white/8 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="flex-1 min-w-0 space-y-1">
                    <p className="text-white font-semibold text-sm">{task.title}</p>
                    <p className="text-white/30 text-xs">
                      {client?.company_name ?? '—'}
                      {client?.website_url ? ` · ${client.website_url}` : ''}
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-[#6c63ff] font-black text-sm">{fmtUSD(task.pay_usd)}</span>
                      <span className="text-white/20 text-xs">al dev</span>
                      {task.project_price_usd && (
                        <span className="text-white/20 text-xs">{fmtUSD(task.project_price_usd)} al cliente</span>
                      )}
                    </div>

                    {/* Entregables */}
                    {pending.length > 0 && (
                      <div className="pt-1 space-y-1">
                        {pending.map(d => (
                          <a key={d.id} href={d.file_url} target="_blank" rel="noopener noreferrer"
                            className="flex items-center gap-1.5 text-xs text-[#6c63ff] hover:text-[#a5b4fc] transition-colors"
                          >
                            🔗 {d.file_name}
                          </a>
                        ))}
                      </div>
                    )}

                    {/* Estado de pago */}
                    {tab === 'approved' && (
                      <div className="text-xs mt-1">
                        {task.paid_at
                          ? <span className="text-green-400">✅ SPEI enviado</span>
                          : task.client_authorized_at
                          ? <span className="text-red-400 font-bold">🔴 Cliente autorizó — ENVIAR SPEI</span>
                          : <span className="text-amber-400">⏳ Esperando autorización del cliente</span>
                        }
                      </div>
                    )}

                    {/* Sin dev asignado */}
                    {tab === 'backlog' && !task.dev_app_id && (
                      <span className="text-white/30 text-xs">Sin desarrollador asignado</span>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-col gap-2 flex-shrink-0">
                    {tab === 'review' && pending.length > 0 && (
                      <button onClick={() => approveDeliverable(task.id)} disabled={acting === task.id}
                        className="text-xs px-4 py-2 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 hover:bg-green-500/25 transition-all disabled:opacity-50 font-bold"
                      >
                        {acting === task.id ? '...' : '✓ Aprobar entregable'}
                      </button>
                    )}

                    {needsPay && !task.paid_at && (
                      <button onClick={() => confirmPayment(task.id)} disabled={acting === task.id}
                        className="text-xs px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/30 text-red-400 hover:bg-red-500/25 transition-all disabled:opacity-50 font-bold"
                      >
                        {acting === task.id ? '...' : '💸 Confirmar SPEI enviado'}
                      </button>
                    )}

                    {tab === 'backlog' && !task.dev_app_id && (
                      <button onClick={() => { setAssignModal(task.id); setSelectedDev('') }}
                        className="text-xs px-4 py-2 rounded-lg bg-[#6c63ff]/15 border border-[#6c63ff]/30 text-[#a5b4fc] hover:bg-[#6c63ff]/25 transition-all font-bold"
                      >
                        👨‍💻 Asignar dev → publicar
                      </button>
                    )}
                  </div>
                </div>

                {/* Modal asignar dev */}
                {assignModal === task.id && (
                  <div className="mt-4 p-4 rounded-xl border border-[#6c63ff]/30 bg-[#6c63ff]/5 space-y-3">
                    <p className="text-white/60 text-xs font-bold">Seleccionar desarrollador</p>
                    <select value={selectedDev} onChange={e => setSelectedDev(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#1a1a2e] px-3 py-2 text-white text-xs"
                    >
                      <option value="">— Seleccionar —</option>
                      {devs.map(d => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.tier}) — {d.skills.slice(0,2).join(', ')}
                        </option>
                      ))}
                    </select>
                    <div className="flex gap-2">
                      <button onClick={() => assignDev(task.id)} disabled={!selectedDev || acting === task.id}
                        className="flex-1 text-xs py-2 rounded-lg bg-[#6c63ff] text-white font-bold disabled:opacity-50 hover:bg-[#5b52e8] transition-all"
                      >
                        {acting === task.id ? '...' : '✅ Asignar y publicar al grupo'}
                      </button>
                      <button onClick={() => setAssignModal(null)}
                        className="text-xs px-3 py-2 rounded-lg border border-white/10 text-white/40 hover:text-white/70 transition-all"
                      >
                        Cancelar
                      </button>
                    </div>
                    <p className="text-white/20 text-[10px]">
                      Al confirmar, la tarea se publica automáticamente en el grupo de Telegram.
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function TasksPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-16"><div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" /></div>}>
      <TasksContent />
    </Suspense>
  )
}
