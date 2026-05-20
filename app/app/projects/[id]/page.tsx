'use client'

import { useEffect, useState, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'

interface Credential { id: string; label: string; platform: string; username: string | null; url: string | null; notes: string | null; added_by: string; created_at: string }
interface AccessRequest { id: string; developer_id: string; status: string; reason: string | null; created_at: string; credential: { label: string; platform: string } | null; dev: { name: string } | null }
interface Task { id: string; title: string; status: string; pay_usd: number | null; dev_app_id: string | null }
interface Project { id: string; name: string; status: string; one_time_value: number | null; monthly_value: number | null; client: { id: string; company_name: string; website_url: string | null; portal_token: string } | null; tasks: Task[] }

const PLATFORM_ICONS: Record<string, string> = {
  wordpress: '🔵', hosting: '🖥️', google: '🔴', meta: '📘',
  stripe: '💳', email: '📧', other: '🔑',
}
const PLATFORM_LABELS: Record<string, string> = {
  wordpress:'WordPress', hosting:'Hosting / cPanel', google:'Google / GSC',
  meta:'Meta / Facebook', stripe:'Stripe', email:'Email / SMTP', other:'Otro',
}

const fmtUSD = (n: number | null) => n != null ? `$${n.toLocaleString('en-US', { minimumFractionDigits: 0 })}` : '—'

export default function ProjectDetailPage() {
  const { id: projectId } = useParams<{ id: string }>()
  const [project, setProject]       = useState<Project | null>(null)
  const [creds, setCreds]           = useState<Credential[]>([])
  const [requests, setRequests]     = useState<AccessRequest[]>([])
  const [loading, setLoading]       = useState(true)
  const [showForm, setShowForm]     = useState(false)
  const [acting, setActing]         = useState<string | null>(null)

  // Form state
  const [label, setLabel]           = useState('')
  const [platform, setPlatform]     = useState('wordpress')
  const [username, setUsername]     = useState('')
  const [credential, setCredential] = useState('')
  const [url, setUrl]               = useState('')
  const [notes, setNotes]           = useState('')
  const [saving, setSaving]         = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const [pr, cr] = await Promise.all([
      fetch('/api/app/projects-list').then(r => r.json()),
      fetch('/api/app/credentials-requests').then(r => r.json()),
    ])
    const proj = (pr.projects ?? []).find((p: Project) => p.id === projectId) ?? null
    setProject(proj)
    if (proj?.client?.id) {
      const credsRes = await fetch(`/api/app/credentials?client_id=${proj.client.id}`).then(r => r.json())
      setCreds(credsRes.credentials ?? [])
    }
    setRequests((cr.requests ?? []).filter((r: AccessRequest & { project_id?: string }) => true))
    setLoading(false)
  }, [projectId])

  useEffect(() => { load() }, [load])

  async function saveCred(e: React.FormEvent) {
    e.preventDefault()
    if (!project?.client?.id || !label || !platform || !credential) return
    setSaving(true)
    await fetch('/api/app/credentials', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: project.client.id, label, platform, username, credential, url, notes }),
    })
    setLabel(''); setPlatform('wordpress'); setUsername(''); setCredential(''); setUrl(''); setNotes('')
    setShowForm(false); setSaving(false); await load()
  }

  async function approveRequest(requestId: string, action: 'approve' | 'reject') {
    setActing(requestId)
    await fetch(`/api/app/credentials/${requestId}/approve`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    })
    await load(); setActing(null)
  }

  async function deleteCred(credId: string) {
    if (!confirm('¿Eliminar esta credencial? No se puede deshacer.')) return
    await fetch('/api/app/credentials', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: credId }),
    })
    await load()
  }

  const input = 'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-white/25 focus:outline-none focus:border-[#6c63ff]/60 transition-all text-sm'

  if (loading) return (
    <div className="flex justify-center py-16">
      <div className="w-5 h-5 rounded-full border-2 border-[#6c63ff] border-t-transparent animate-spin" />
    </div>
  )
  if (!project) return (
    <div className="text-center py-16 text-white/30">
      Proyecto no encontrado. <Link href="/app/projects" className="text-[#6c63ff]">← Volver</Link>
    </div>
  )

  const tasks       = project.tasks ?? []
  const done        = tasks.filter(t => t.status === 'approved').length
  const progress    = tasks.length > 0 ? Math.round((done / tasks.length) * 100) : 0
  const pendingReqs = requests.filter(r => r.status === 'pending')

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-center gap-3">
        <Link href="/app/projects" className="text-white/30 hover:text-white/60 text-sm transition-colors">← Proyectos</Link>
      </div>

      {/* Header proyecto */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h1 className="text-white font-black text-xl">{project.name}</h1>
            <p className="text-white/40 text-sm mt-0.5">{project.client?.website_url ?? project.client?.company_name}</p>
          </div>
          <div className="text-right">
            {project.one_time_value && <p className="text-white font-bold">{fmtUSD(project.one_time_value)}</p>}
            {project.monthly_value && <p className="text-[#6c63ff] font-bold">{fmtUSD(project.monthly_value)}/mes</p>}
          </div>
        </div>
        <div className="flex items-center justify-between mb-1">
          <p className="text-white/30 text-xs">{done}/{tasks.length} tareas</p>
          <p className="text-white/50 text-xs font-bold">{progress}%</p>
        </div>
        <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-[#6c63ff] rounded-full" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Solicitudes de acceso pendientes */}
      {pendingReqs.length > 0 && (
        <div>
          <h2 className="text-white font-bold text-base mb-3 flex items-center gap-2">
            🔐 Solicitudes de acceso
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-400">
              {pendingReqs.length} pendiente{pendingReqs.length > 1 ? 's' : ''}
            </span>
          </h2>
          <div className="space-y-2">
            {pendingReqs.map(r => (
              <div key={r.id} className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 flex items-center gap-4 flex-wrap">
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium">
                    <span className="text-amber-400">{r.dev?.name ?? 'Dev'}</span> solicita acceso a <strong>{r.credential?.label}</strong>
                  </p>
                  {r.reason && <p className="text-white/40 text-xs mt-0.5">"{r.reason}"</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => approveRequest(r.id, 'reject')} disabled={acting === r.id}
                    className="text-xs px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-50"
                  >Denegar</button>
                  <button onClick={() => approveRequest(r.id, 'approve')} disabled={acting === r.id}
                    className="text-xs px-3 py-1.5 rounded-lg bg-green-500/15 border border-green-500/30 text-green-400 hover:bg-green-500/25 transition-all font-bold disabled:opacity-50"
                  >{acting === r.id ? '...' : '✓ Aprobar 30 min'}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Credenciales */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-bold text-base">🔑 Credenciales del cliente</h2>
          <button onClick={() => setShowForm(v => !v)}
            className="text-xs px-3 py-1.5 rounded-lg bg-[#6c63ff]/15 border border-[#6c63ff]/30 text-[#a5b4fc] hover:bg-[#6c63ff]/25 transition-all font-bold"
          >
            {showForm ? '× Cancelar' : '+ Agregar'}
          </button>
        </div>

        {/* Formulario agregar credencial */}
        {showForm && (
          <form onSubmit={saveCred} className="rounded-xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-5 mb-4 space-y-3">
            <p className="text-white/60 text-xs font-bold uppercase tracking-wide">Nueva credencial — cifrada con AES-256</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-white/40 text-xs mb-1 block">Etiqueta *</label>
                <input value={label} onChange={e => setLabel(e.target.value)} placeholder="WordPress Admin" className={input} required />
              </div>
              <div>
                <label className="text-white/40 text-xs mb-1 block">Plataforma *</label>
                <select value={platform} onChange={e => setPlatform(e.target.value)} className={`${input} cursor-pointer`}>
                  {Object.entries(PLATFORM_LABELS).map(([k, v]) => (
                    <option key={k} value={k} className="bg-[#1a1a2e]">{v}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-white/40 text-xs mb-1 block">Usuario / email</label>
                <input value={username} onChange={e => setUsername(e.target.value)} placeholder="admin@ejemplo.com" className={input} />
              </div>
              <div>
                <label className="text-white/40 text-xs mb-1 block">Contraseña / Token / API Key *</label>
                <input type="password" value={credential} onChange={e => setCredential(e.target.value)} placeholder="••••••••" className={input} required />
              </div>
            </div>
            <div>
              <label className="text-white/40 text-xs mb-1 block">URL de acceso</label>
              <input value={url} onChange={e => setUrl(e.target.value)} placeholder="https://ejemplo.com/wp-admin" className={input} />
            </div>
            <div>
              <label className="text-white/40 text-xs mb-1 block">Notas (opcional)</label>
              <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Acceso de solo lectura / Application Password" className={input} />
            </div>
            <button type="submit" disabled={saving}
              className="w-full py-3 rounded-xl bg-[#6c63ff] hover:bg-[#5b52e8] text-white font-bold disabled:opacity-50 transition-all text-sm"
            >
              {saving ? 'Cifrando y guardando...' : '🔒 Guardar cifrada'}
            </button>
            <p className="text-white/20 text-[10px] text-center">
              El valor se cifra en el servidor antes de guardarse. Nadie puede verlo sin acceso aprobado.
            </p>
          </form>
        )}

        {/* Lista de credenciales */}
        {creds.length === 0 ? (
          <p className="text-white/25 text-sm py-6 text-center">Sin credenciales guardadas</p>
        ) : (
          <div className="space-y-2">
            {creds.map(c => (
              <div key={c.id} className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex items-center gap-4">
                <span className="text-xl flex-shrink-0">{PLATFORM_ICONS[c.platform] ?? '🔑'}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm">{c.label}</p>
                  <p className="text-white/40 text-xs">
                    {PLATFORM_LABELS[c.platform] ?? c.platform}
                    {c.username ? ` · ${c.username}` : ''}
                    {c.url ? ` · ${c.url}` : ''}
                  </p>
                  <p className="text-white/20 text-[10px] mt-0.5">🔒 Valor cifrado · Agregado por {c.added_by}</p>
                </div>
                <button onClick={() => deleteCred(c.id)}
                  className="text-white/20 hover:text-red-400 transition-colors text-xs flex-shrink-0"
                >🗑</button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Tareas */}
      <div>
        <h2 className="text-white font-bold text-base mb-3">📋 Tareas del proyecto</h2>
        <div className="space-y-1.5">
          {tasks.map(task => {
            const icons: Record<string,string> = { backlog:'📋', in_progress:'🔵', review:'⏳', approved:'✅', blocked:'🚫' }
            return (
              <div key={task.id} className="flex items-center gap-3 rounded-lg border border-white/8 bg-white/[0.02] px-3 py-2.5">
                <span className="text-sm flex-shrink-0">{icons[task.status] ?? '❓'}</span>
                <p className="text-white/70 text-xs flex-1 truncate">{task.title}</p>
                {task.pay_usd && <p className="text-[#6c63ff] text-xs font-bold flex-shrink-0">${task.pay_usd.toFixed(0)}</p>}
              </div>
            )
          })}
        </div>
      </div>

      {/* Portal cliente */}
      {project.client?.portal_token && (
        <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 flex items-center justify-between">
          <p className="text-white/40 text-xs">Portal del cliente</p>
          <a href={`/portal?token=${project.client.portal_token}`} target="_blank" rel="noopener noreferrer"
            className="text-xs text-[#6c63ff] hover:text-[#a5b4fc] transition-colors"
          >
            🔗 Abrir portal →
          </a>
        </div>
      )}
    </div>
  )
}
