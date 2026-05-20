'use client'

import { useState } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface Profile {
  slug:             string
  display_name:     string | null
  tagline:          string | null
  bio:              string | null
  avatar_url:       string | null
  location:         string | null
  website_url:      string | null
  github_username:  string | null
  gitlab_username:  string | null
  linkedin_url:     string | null
  behance_url:      string | null
  dribbble_url:     string | null
  skills:           string[]
  specialties:      string[]
  is_public:        boolean
  github_data:      { profile: { public_repos: number; followers: number }; repos: { name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; topics: string[] }[]; languages: Record<string, number> } | null
  github_synced_at: string | null
  gitlab_data:      { projects: { name: string; description: string | null; web_url: string; star_count: number }[] } | null
}

interface Project {
  id:             string
  slug:           string
  title:          string
  project_type:   string | null
  technologies:   string[]
  is_featured:    boolean
  is_public:      boolean
  metrics_before: { performance: number; seo: number } | null
  metrics_after:  { performance: number; seo: number } | null
  created_at:     string
}

const PROJECT_TYPES = [
  { value: 'web_dev',   label: 'Desarrollo Web' },
  { value: 'seo',       label: 'SEO Técnico' },
  { value: 'local_seo', label: 'SEO Local' },
  { value: 'wordpress', label: 'WordPress' },
  { value: 'other',     label: 'Otro' },
]

const SKILL_SUGGESTIONS = [
  'JavaScript','TypeScript','React','Next.js','Node.js','PHP','WordPress',
  'Python','SEO On-Page','SEO Técnico','Google Search Console',
  'PageSpeed','Schema Markup','Tailwind CSS','PostgreSQL','Supabase',
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ScoreBar({ label, before, after }: { label: string; before: number; after: number }) {
  const diff = after - before
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="text-white/40 w-28 flex-shrink-0">{label}</span>
      <span className="text-white/30 w-8">{before}</span>
      <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full bg-[#6c63ff] rounded-full" style={{ width: `${after}%` }} />
      </div>
      <span className="text-white/70 w-8">{after}</span>
      <span className={`w-10 text-right font-bold ${diff > 0 ? 'text-green-400' : 'text-red-400'}`}>
        {diff > 0 ? '+' : ''}{diff}
      </span>
    </div>
  )
}

// ─── Subcomponents ────────────────────────────────────────────────────────────

function ImportSection({ profile, onImported }: { profile: Profile | null; onImported: (data: Partial<Profile>) => void }) {
  const [platform, setPlatform]  = useState<'github' | 'gitlab'>('github')
  const [username, setUsername]  = useState(profile?.github_username ?? '')
  const [busy,     setBusy]      = useState(false)
  const [result,   setResult]    = useState<string | null>(null)
  const [error,    setError]     = useState<string | null>(null)

  async function doImport() {
    if (!username.trim()) return
    setBusy(true); setError(null); setResult(null)
    const res  = await fetch('/api/dev/profile/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ platform, username: username.trim() }),
    })
    const json = await res.json()
    if (!res.ok) { setError(json.error); setBusy(false); return }
    setResult(`✅ Importado: ${json.repos ?? json.projects ?? 0} repositorios · ${json.skills?.length ?? 0} habilidades detectadas`)
    onImported({
      avatar_url:      json.avatar_url,
      display_name:    json.name ?? undefined,
      github_username: platform === 'github' ? username.trim() : undefined,
      gitlab_username: platform === 'gitlab' ? username.trim() : undefined,
      skills:          json.skills ?? [],
    })
    setBusy(false)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <h3 className="text-white font-semibold text-sm mb-3">Importar desde plataforma</h3>
      <div className="flex gap-2 mb-3">
        {(['github', 'gitlab'] as const).map(p => (
          <button key={p} onClick={() => setPlatform(p)}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              platform === p ? 'bg-[#6c63ff] text-white' : 'bg-white/5 text-white/40 hover:text-white/60'
            }`}>
            {p === 'github' ? '🐙 GitHub' : '🦊 GitLab'}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={username}
          onChange={e => setUsername(e.target.value)}
          placeholder={`Usuario de ${platform === 'github' ? 'GitHub' : 'GitLab'}…`}
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/50"
        />
        <button onClick={doImport} disabled={busy || !username.trim()}
          className="bg-[#6c63ff] hover:bg-[#5a54e6] disabled:opacity-40 text-white text-xs font-bold px-4 rounded-xl transition-colors">
          {busy ? '…' : 'Importar'}
        </button>
      </div>
      {result && <p className="text-green-400 text-xs mt-2">{result}</p>}
      {error  && <p className="text-red-400 text-xs mt-2">⚠️ {error}</p>}

      {/* GitHub stats preview */}
      {profile?.github_data && (
        <div className="mt-4 pt-4 border-t border-white/8">
          <p className="text-white/30 text-xs mb-2">
            Último sync: {new Date(profile.github_synced_at!).toLocaleDateString('es-MX')}
            {' · '}{profile.github_data.profile.public_repos} repos
            {' · '}{profile.github_data.profile.followers} seguidores
          </p>
          <div className="flex flex-wrap gap-1">
            {Object.keys(profile.github_data.languages).slice(0, 6).map(lang => (
              <span key={lang} className="text-[10px] bg-[#6c63ff]/15 text-[#a5b4fc] px-2 py-0.5 rounded-full">
                {lang}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SkillsEditor({ skills, onChange }: { skills: string[]; onChange: (s: string[]) => void }) {
  const [input, setInput] = useState('')

  function add(skill: string) {
    const s = skill.trim()
    if (!s || skills.includes(s)) return
    onChange([...skills, s])
    setInput('')
  }

  function remove(skill: string) {
    onChange(skills.filter(s => s !== skill))
  }

  return (
    <div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {skills.map(s => (
          <span key={s} className="flex items-center gap-1 text-xs bg-[#6c63ff]/15 text-[#a5b4fc] border border-[#6c63ff]/20 px-2 py-0.5 rounded-full">
            {s}
            <button onClick={() => remove(s)} className="text-[#6c63ff]/60 hover:text-red-400 ml-0.5">×</button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add(input)}
          placeholder="Agregar habilidad…"
          list="skill-suggestions"
          className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/30"
        />
        <datalist id="skill-suggestions">
          {SKILL_SUGGESTIONS.map(s => <option key={s} value={s} />)}
        </datalist>
        <button onClick={() => add(input)} className="bg-white/8 text-white/60 text-xs px-3 rounded-xl hover:bg-white/12">
          +
        </button>
      </div>
    </div>
  )
}

function ProjectCard({ project, onDelete }: { project: Project; onDelete: (id: string) => void }) {
  const [busy,      setBusy]      = useState(false)
  const [expanded,  setExpanded]  = useState(false)
  const [form,      setForm]      = useState({ ...project })
  const [saving,    setSaving]    = useState(false)

  const hasMetrics = project.metrics_before && project.metrics_after

  async function save() {
    setSaving(true)
    await fetch(`/api/dev/portfolio/${project.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
  }

  async function remove() {
    if (!confirm('¿Eliminar este proyecto?')) return
    setBusy(true)
    await fetch(`/api/dev/portfolio/${project.id}`, { method: 'DELETE' })
    onDelete(project.id)
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
      <div className="flex items-center gap-3 p-4 cursor-pointer" onClick={() => setExpanded(v => !v)}>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-white font-medium text-sm truncate">{project.title}</p>
            {project.is_featured && <span className="text-[10px] text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded-full">★ Destacado</span>}
            {project.is_public   && <span className="text-[10px] text-green-400 bg-green-500/10 px-1.5 py-0.5 rounded-full">Público</span>}
          </div>
          <p className="text-white/30 text-xs mt-0.5">
            {project.project_type ?? 'Sin tipo'} · {project.technologies.slice(0, 3).join(', ')}
          </p>
        </div>
        {hasMetrics && (
          <div className="text-right flex-shrink-0">
            <p className="text-green-400 text-xs font-bold">
              SEO +{(project.metrics_after!.seo - project.metrics_before!.seo)}pts
            </p>
          </div>
        )}
        <span className="text-white/20 text-xs">{expanded ? '▲' : '▼'}</span>
      </div>

      {expanded && (
        <div className="border-t border-white/8 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-white/40 text-xs">Tipo de proyecto</span>
              <select value={form.project_type ?? ''} onChange={e => setForm(f => ({ ...f, project_type: e.target.value }))}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none">
                <option value="">Sin tipo</option>
                {PROJECT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </label>
            <label className="space-y-1">
              <span className="text-white/40 text-xs">URL en vivo</span>
              <input value={(form as { live_url?: string }).live_url ?? ''} onChange={e => setForm(f => ({ ...f, live_url: e.target.value }))}
                placeholder="https://…" className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none" />
            </label>
          </div>

          {hasMetrics && (
            <div className="space-y-1.5">
              <p className="text-white/40 text-xs font-medium">Resultados</p>
              <ScoreBar label="Performance" before={project.metrics_before!.performance ?? 0} after={project.metrics_after!.performance ?? 0} />
              <ScoreBar label="SEO"         before={project.metrics_before!.seo ?? 0}         after={project.metrics_after!.seo ?? 0} />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            <button onClick={save} disabled={saving} className="flex-1 bg-[#6c63ff]/20 hover:bg-[#6c63ff]/30 text-[#a5b4fc] text-xs font-medium py-2 rounded-xl transition-colors disabled:opacity-50">
              {saving ? 'Guardando…' : 'Guardar'}
            </button>
            <button onClick={remove} disabled={busy} className="px-4 py-2 rounded-xl text-red-400/60 hover:text-red-400 hover:bg-red-500/10 text-xs transition-colors">
              Eliminar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── Main Editor ──────────────────────────────────────────────────────────────

export default function ProfileEditor({
  initialProfile,
  initialProjects,
  devName,
  devEmail,
  baseUrl,
}: {
  initialProfile:  Profile | null
  initialProjects: Project[]
  devName:         string
  devEmail:        string
  baseUrl:         string
}) {
  const [profile,  setProfile]  = useState<Profile>(initialProfile ?? {
    slug: '', display_name: devName, tagline: null, bio: null, avatar_url: null,
    location: null, website_url: null, github_username: null, gitlab_username: null,
    linkedin_url: null, behance_url: null, dribbble_url: null,
    skills: [], specialties: [], is_public: false,
    github_data: null, github_synced_at: null, gitlab_data: null,
  } as Profile)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [saving,   setSaving]   = useState(false)
  const [saved,    setSaved]    = useState(false)

  // New project form
  const [newTitle, setNewTitle] = useState('')
  const [creating, setCreating] = useState(false)

  async function saveProfile() {
    setSaving(true); setSaved(false)
    await fetch('/api/dev/profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    setSaving(false); setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function createProject() {
    if (!newTitle.trim()) return
    setCreating(true)
    const res  = await fetch('/api/dev/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newTitle.trim() }),
    })
    const json = await res.json()
    if (res.ok) {
      setProjects(prev => [...prev, { id: json.id, slug: json.slug, title: newTitle.trim(),
        project_type: null, technologies: [], is_featured: false, is_public: false,
        metrics_before: null, metrics_after: null, created_at: new Date().toISOString() }])
      setNewTitle('')
    }
    setCreating(false)
  }

  return (
    <div className="space-y-8">
      {/* Import Section */}
      <ImportSection
        profile={profile}
        onImported={data => setProfile(p => ({ ...p, ...data }))}
      />

      {/* Basic Info */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-4">
        <h3 className="text-white font-semibold text-sm">Información básica</h3>

        {/* Avatar preview */}
        {profile.avatar_url && (
          <div className="flex items-center gap-3">
            <img src={profile.avatar_url} alt="" className="w-14 h-14 rounded-full object-cover border-2 border-[#6c63ff]/30" />
            <div>
              <p className="text-white/60 text-xs">Avatar importado desde GitHub/GitLab</p>
              <button onClick={() => setProfile(p => ({ ...p, avatar_url: null }))} className="text-white/30 hover:text-red-400 text-xs">Eliminar</button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'display_name', label: 'Nombre para mostrar', placeholder: 'Tu nombre' },
            { key: 'tagline',      label: 'Tagline',             placeholder: 'Full-stack · SEO Técnico' },
            { key: 'location',     label: 'Ubicación',           placeholder: 'Ciudad de México, MX' },
            { key: 'website_url',  label: 'Sitio web',           placeholder: 'https://tudominio.com' },
          ].map(({ key, label, placeholder }) => (
            <label key={key} className="space-y-1">
              <span className="text-white/40 text-xs">{label}</span>
              <input
                value={(profile as unknown as Record<string, string | null>)[key] ?? ''}
                onChange={e => setProfile(p => ({ ...p, [key]: e.target.value || null }))}
                placeholder={placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/30"
              />
            </label>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-white/40 text-xs">Bio</span>
          <textarea
            value={profile.bio ?? ''}
            onChange={e => setProfile(p => ({ ...p, bio: e.target.value || null }))}
            placeholder="Cuéntale a los clientes sobre ti…"
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/30 resize-none"
          />
        </label>
      </div>

      {/* Platform Links */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
        <h3 className="text-white font-semibold text-sm">Plataformas</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'github_username', label: '🐙 GitHub', placeholder: 'usuario' },
            { key: 'gitlab_username', label: '🦊 GitLab', placeholder: 'usuario' },
            { key: 'linkedin_url',    label: '💼 LinkedIn', placeholder: 'https://linkedin.com/in/…' },
            { key: 'behance_url',     label: '🎨 Behance',  placeholder: 'https://behance.net/…' },
            { key: 'dribbble_url',    label: '🏀 Dribbble', placeholder: 'https://dribbble.com/…' },
          ].map(({ key, label, placeholder }) => (
            <label key={key} className="space-y-1">
              <span className="text-white/40 text-xs">{label}</span>
              <input
                value={(profile as unknown as Record<string, string | null>)[key] ?? ''}
                onChange={e => setProfile(p => ({ ...p, [key]: e.target.value || null }))}
                placeholder={placeholder}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/30"
              />
            </label>
          ))}
        </div>
      </div>

      {/* Skills */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 space-y-3">
        <h3 className="text-white font-semibold text-sm">Habilidades</h3>
        <SkillsEditor skills={profile.skills} onChange={s => setProfile(p => ({ ...p, skills: s }))} />
      </div>

      {/* Save button */}
      <button onClick={saveProfile} disabled={saving}
        className="w-full bg-[#6c63ff] hover:bg-[#5a54e6] disabled:opacity-50 text-white font-bold py-3 rounded-2xl transition-colors">
        {saving ? 'Guardando…' : saved ? '✅ Guardado' : 'Guardar perfil'}
      </button>

      {/* Projects */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-white font-bold">Proyectos del portafolio <span className="text-white/30 font-normal text-sm">({projects.length})</span></h2>
        </div>

        {/* Add project */}
        <div className="flex gap-2">
          <input
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && createProject()}
            placeholder="Título del proyecto…"
            className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#6c63ff]/30"
          />
          <button onClick={createProject} disabled={creating || !newTitle.trim()}
            className="bg-[#6c63ff]/20 hover:bg-[#6c63ff]/30 text-[#a5b4fc] text-xs font-medium px-4 rounded-xl disabled:opacity-40 transition-colors">
            {creating ? '…' : '+ Agregar'}
          </button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-2xl border border-white/8 bg-white/2 p-8 text-center">
            <p className="text-white/30 text-sm">Agrega tu primer proyecto</p>
            <p className="text-white/20 text-xs mt-1">Aparecerá en tu portafolio público</p>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map(p => (
              <ProjectCard
                key={p.id}
                project={p}
                onDelete={id => setProjects(prev => prev.filter(p => p.id !== id))}
              />
            ))}
          </div>
        )}
      </div>

      <div className="rounded-xl border border-white/8 bg-white/2 p-4 text-xs text-white/30 space-y-1">
        <p>🌐 Tu portafolio público: <code className="text-[#6c63ff]">{baseUrl}/devs/{profile.slug || '(slug-pendiente)'}</code></p>
        <p>📊 El equipo de Echo Metrics activa la visibilidad pública cuando tu perfil esté listo.</p>
      </div>
    </div>
  )
}
