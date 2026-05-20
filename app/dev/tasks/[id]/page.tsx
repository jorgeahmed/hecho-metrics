'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'

type TaskStatus = 'in_progress' | 'review' | 'approved' | 'blocked'

interface Credential { id: string; label: string; platform: string; username: string | null; url: string | null }
interface CredentialAccess { label: string; platform: string; username: string | null; value: string; url: string | null; notes: string | null; expires_in: number | null }
interface TaskDetail {
  id: string; title: string; description: string | null; status: TaskStatus
  estimated_hours: number; actual_hours: number; due_date: string | null
  project: { name: string; client: { website_url: string | null } | null } | null
  estimated_payout: number
}

const STATUS_INFO: Record<TaskStatus, { label: string; color: string; desc: string }> = {
  in_progress: { label:'En progreso', color:'text-blue-400',  desc:'Estás trabajando en esta tarea.' },
  review:      { label:'En revisión', color:'text-amber-400', desc:'El equipo está revisando tu entregable.' },
  approved:    { label:'Aprobado',    color:'text-green-400', desc:'¡Tarea aprobada! El pago está en proceso.' },
  blocked:     { label:'Bloqueado',   color:'text-red-400',   desc:'Hay un problema. Contacta al equipo.' },
}

const PLATFORM_ICONS: Record<string, string> = {
  wordpress:'🔵', hosting:'🖥️', google:'🔴', meta:'📘', stripe:'💳', email:'📧', other:'🔑',
}

export default function TaskDetailPage() {
  const { id }   = useParams<{ id: string }>()
  const router   = useRouter()
  const [task, setTask]           = useState<TaskDetail | null>(null)
  const [creds, setCreds]         = useState<Credential[]>([])
  const [loading, setLoading]     = useState(true)
  const [url, setUrl]             = useState('')
  const [notes, setNotes]         = useState('')
  const [sending, setSending]     = useState(false)
  const [sent, setSent]           = useState(false)
  const [error, setError]         = useState('')

  // Vault state
  const [requestingCred, setRequestingCred]   = useState<string | null>(null)
  const [reason, setReason]                   = useState('')
  const [requestSent, setRequestSent]         = useState<Record<string, string>>({}) // credId → status
  const [viewingCred, setViewingCred]         = useState<string | null>(null)
  const [credAccess, setCredAccess]           = useState<CredentialAccess | null>(null)
  const [credError, setCredError]             = useState('')
  const [countdowns, setCountdowns]           = useState<Record<string, number>>({})

  useEffect(() => {
    fetch(`/api/dev/tasks?status=active`)
      .then(r => r.json())
      .then(d => {
        const found = (d.tasks ?? []).find((t: TaskDetail) => t.id === id)
        setTask(found ?? null)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [id])

  // Cargar credenciales del proyecto cuando tengamos la tarea
  useEffect(() => {
    if (!task) return
    fetch(`/api/dev/project-credentials?task_id=${task.id}`)
      .then(r => r.json())
      .then(d => setCreds(d.credentials ?? []))
      .catch(() => {})
  }, [task])

  // Countdown timer para accesos activos
  useEffect(() => {
    if (Object.keys(countdowns).length === 0) return
    const interval = setInterval(() => {
      setCountdowns(prev => {
        const updated = { ...prev }
        for (const key in updated) {
          updated[key] = Math.max(0, updated[key] - 1)
        }
        return updated
      })
    }, 60000)
    return () => clearInterval(interval)
  }, [countdowns])

  async function submitDeliverable(e: React.FormEvent) {
    e.preventDefault()
    if (!url.trim()) { setError('Ingresa la URL del entregable.'); return }
    setSending(true); setError('')
    try {
      const res = await fetch(`/api/dev/tasks/${id}/deliverable`, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ url, notes }),
      })
      if (!res.ok) throw new Error((await res.json()).error)
      setSent(true)
      setTimeout(() => router.push('/dev/dashboard'), 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al enviar.')
    } finally { setSending(false) }
  }

  async function requestAccess(credId: string) {
    setRequestingCred(null)
    const res = await fetch('/api/dev/credentials/request', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ credential_id: credId, task_id: id, reason }),
    })
    const json = await res.json()
    if (json.already_approved) {
      await viewCredential(credId)
    } else if (json.success || json.already_pending) {
      setRequestSent(prev => ({ ...prev, [credId]: json.already_pending ? 'pending' : 'requested' }))
    }
    setReason('')
  }

  async function viewCredential(credId: string) {
    setCredError('')
    const res = await fetch(`/api/dev/credentials/${credId}/view`)
    if (!res.ok) {
      const json = await res.json()
      setCredError(json.error ?? 'Error de acceso')
      return
    }
    const json = await res.json()
    setCredAccess(json)
    setViewingCred(credId)
    if (json.expires_in != null) {
      setCountdowns(prev => ({ ...prev, [credId]: json.expires_in }))
    }
  }

  const inp = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 transition-all text-sm'

  if (loading) return (
    <div className="flex items-center justify-center py-24">
      <div className="w-6 h-6 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
    </div>
  )
  if (!task) return (
    <div className="text-center py-24">
      <p className="text-white/40">Tarea no encontrada.</p>
      <Link href="/dev/dashboard" className="text-[#6c63ff] text-sm mt-2 inline-block">← Volver</Link>
    </div>
  )

  const st = STATUS_INFO[task.status] ?? STATUS_INFO.in_progress

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Link href="/dev/dashboard" className="text-white/30 text-sm hover:text-white/60 transition-colors">← Mis tareas</Link>

      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-4 mb-1">
          <h1 className="text-xl font-black text-white leading-snug">{task.title}</h1>
          <span className={`flex-shrink-0 text-xs font-bold ${st.color}`}>{st.label}</span>
        </div>
        <p className="text-white/30 text-sm">{st.desc}</p>
      </div>

      {/* Info */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
          <p className="text-white/30 text-xs mb-1">Cliente</p>
          <p className="text-white/70 text-xs font-medium truncate">{task.project?.client?.website_url ?? '—'}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
          <p className="text-white/30 text-xs mb-1">Hrs estimadas</p>
          <p className="text-white font-black text-lg">{task.estimated_hours ?? '?'}</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-center">
          <p className="text-white/30 text-xs mb-1">Tu pago</p>
          <p className="text-[#6c63ff] font-black text-lg">${task.estimated_payout.toFixed(0)}</p>
        </div>
      </div>

      {task.description && (
        <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-white/40 text-xs font-bold uppercase tracking-wide mb-3">Descripción</p>
          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-wrap">{task.description}</p>
        </div>
      )}

      {/* ── VAULT: Acceso a credenciales ── */}
      {creds.length > 0 && (
        <div className="rounded-xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-5">
          <p className="text-[#a5b4fc] text-sm font-bold mb-1">🔑 Acceso a sistemas del cliente</p>
          <p className="text-white/40 text-xs mb-4">
            Solicita acceso temporal (30 min) para ver las credenciales que necesitas.
            El equipo aprobará tu solicitud.
          </p>

          {credError && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-red-400 text-xs mb-3">
              {credError}
            </div>
          )}

          <div className="space-y-2">
            {creds.map(c => {
              const status    = requestSent[c.id]
              const isViewing = viewingCred === c.id
              const countdown = countdowns[c.id]

              return (
                <div key={c.id}>
                  <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
                    <span className="text-lg flex-shrink-0">{PLATFORM_ICONS[c.platform] ?? '🔑'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-white/80 text-xs font-medium">{c.label}</p>
                      {c.username && <p className="text-white/30 text-[10px]">{c.username}</p>}
                    </div>

                    {isViewing && credAccess ? (
                      <button onClick={() => { setViewingCred(null); setCredAccess(null) }}
                        className="text-[10px] text-white/30 hover:text-white/60 transition-colors"
                      >Cerrar</button>
                    ) : status === 'requested' || status === 'pending' ? (
                      <span className="text-[10px] text-amber-400 font-bold">⏳ Esperando aprobación</span>
                    ) : countdown != null && countdown > 0 ? (
                      <button onClick={() => viewCredential(c.id)}
                        className="text-[10px] px-3 py-1 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 font-bold"
                      >
                        🔓 Ver ({countdown} min)
                      </button>
                    ) : (
                      <button onClick={() => setRequestingCred(c.id)}
                        className="text-[10px] px-3 py-1 rounded-lg border border-[#6c63ff]/30 text-[#a5b4fc] hover:bg-[#6c63ff]/15 transition-all"
                      >
                        Solicitar acceso
                      </button>
                    )}
                  </div>

                  {/* Modal de motivo */}
                  {requestingCred === c.id && (
                    <div className="mt-1 p-3 rounded-lg border border-[#6c63ff]/20 bg-[#6c63ff]/5 space-y-2">
                      <p className="text-white/50 text-[10px]">¿Por qué necesitas este acceso?</p>
                      <input value={reason} onChange={e => setReason(e.target.value)}
                        placeholder="Ej: Necesito instalar el plugin de caché"
                        className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white text-xs placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/40"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => requestAccess(c.id)}
                          className="flex-1 text-xs py-1.5 rounded-lg bg-[#6c63ff] text-white font-bold hover:bg-[#5b52e8] transition-all"
                        >Enviar solicitud</button>
                        <button onClick={() => setRequestingCred(null)}
                          className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/40"
                        >Cancelar</button>
                      </div>
                    </div>
                  )}

                  {/* Credencial revelada */}
                  {isViewing && credAccess && (
                    <div className="mt-1 p-3 rounded-lg border border-green-500/20 bg-green-500/5 space-y-2">
                      <div className="flex items-center justify-between">
                        <p className="text-green-400 text-[10px] font-bold">🔓 ACCESO ACTIVO</p>
                        {countdown != null && <p className="text-white/30 text-[10px]">Expira en {countdown} min</p>}
                      </div>
                      {credAccess.url && (
                        <div>
                          <p className="text-white/30 text-[10px]">URL</p>
                          <a href={credAccess.url} target="_blank" rel="noopener noreferrer"
                            className="text-[#6c63ff] text-xs hover:text-[#a5b4fc] transition-colors"
                          >{credAccess.url}</a>
                        </div>
                      )}
                      {credAccess.username && (
                        <div>
                          <p className="text-white/30 text-[10px]">Usuario</p>
                          <p className="text-white text-xs font-mono">{credAccess.username}</p>
                        </div>
                      )}
                      <div>
                        <p className="text-white/30 text-[10px]">Contraseña / Token</p>
                        <p className="text-white text-xs font-mono bg-white/5 rounded px-2 py-1 break-all select-all">{credAccess.value}</p>
                      </div>
                      {credAccess.notes && <p className="text-white/40 text-[10px] italic">{credAccess.notes}</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Entregable */}
      {(task.status === 'in_progress' || task.status === 'blocked') ? (
        sent ? (
          <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-6 text-center">
            <div className="text-3xl mb-2">✅</div>
            <p className="text-white font-bold">¡Entregable enviado!</p>
            <p className="text-white/40 text-sm mt-1">El equipo lo revisará pronto.</p>
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-white font-bold text-sm mb-1">Subir entregable</p>
            <p className="text-white/40 text-xs mb-4">Link de tu trabajo (Google Drive, GitHub, URL en vivo...)</p>
            <form onSubmit={submitDeliverable} className="space-y-3">
              <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://..." className={inp} required />
              <textarea value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="Notas para el equipo..." rows={2} className={`${inp} resize-none`}
              />
              {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-red-400 text-sm">{error}</div>}
              <button type="submit" disabled={sending}
                className="w-full rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] disabled:opacity-50 transition-all py-3.5 text-white font-bold text-sm shadow-lg shadow-[#6c63ff]/20"
              >
                {sending ? 'Enviando...' : '📤 Enviar para revisión'}
              </button>
            </form>
          </div>
        )
      ) : task.status === 'review' ? (
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5 text-center">
          <p className="text-amber-400 font-bold text-sm">⏳ En revisión</p>
          <p className="text-white/40 text-xs mt-1">El equipo revisa tu trabajo. Te avisamos por Telegram.</p>
        </div>
      ) : task.status === 'approved' ? (
        <div className="rounded-xl border border-green-500/20 bg-green-500/5 p-5 text-center">
          <p className="text-green-400 font-bold text-sm">🎉 Tarea aprobada</p>
          <p className="text-white/40 text-xs mt-1">
            Tu pago de <strong className="text-white/70">${task.estimated_payout.toFixed(0)} USD</strong> está en proceso.
          </p>
        </div>
      ) : null}
    </div>
  )
}
