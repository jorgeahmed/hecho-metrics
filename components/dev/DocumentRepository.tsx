'use client'

import { useRef, useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import type { DOC_TYPES } from '@/lib/dev/documents'

interface DocItem {
  type: keyof typeof DOC_TYPES
  label: string
  description: string
  icon: string
  required: boolean
  accept: string
  uploaded: {
    file_name: string
    file_size: number | null
    mime_type: string | null
    uploaded_at: string
  } | null
}

function fmtSize(bytes: number | null) {
  if (!bytes) return ''
  if (bytes < 1024)       return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function DocCard({ item, onRefresh }: { item: DocItem; onRefresh: () => void }) {
  const inputRef               = useRef<HTMLInputElement>(null)
  const [busy,    setBusy]     = useState(false)
  const [error,   setError]    = useState<string | null>(null)
  const [success, setSuccess]  = useState(false)

  async function upload(file: File) {
    setBusy(true); setError(null); setSuccess(false)
    const fd = new FormData()
    fd.append('doc_type', item.type)
    fd.append('file', file)

    const res = await fetch('/api/dev/documents', { method: 'POST', body: fd })
    const json = await res.json()
    if (!res.ok) setError(json.error ?? 'Error al subir')
    else { setSuccess(true); onRefresh() }
    setBusy(false)
  }

  async function remove() {
    if (!confirm(`¿Eliminar "${item.label}"?`)) return
    setBusy(true)
    await fetch(`/api/dev/documents/${item.type}`, { method: 'DELETE' })
    setBusy(false); onRefresh()
  }

  const hasDoc = !!item.uploaded
  const borderColor = hasDoc
    ? 'border-green-500/25'
    : item.required
    ? 'border-amber-500/20'
    : 'border-white/8'

  return (
    <div className={`rounded-2xl border ${borderColor} bg-white/[0.02] p-4 transition-all`}>
      {/* Header */}
      <div className="flex items-start gap-3">
        <span className="text-2xl mt-0.5">{item.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-white font-semibold text-sm">{item.label}</h3>
            {item.required
              ? <span className="text-[10px] font-bold text-amber-400/80 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full">Obligatorio</span>
              : <span className="text-[10px] text-white/20 bg-white/5 px-1.5 py-0.5 rounded-full">Opcional</span>
            }
          </div>
          <p className="text-white/40 text-xs mt-0.5">{item.description}</p>
        </div>
        {hasDoc && <span className="text-green-400 text-lg flex-shrink-0">✓</span>}
      </div>

      {/* Uploaded file info */}
      {hasDoc && item.uploaded && (
        <div className="mt-3 rounded-xl bg-green-500/5 border border-green-500/15 px-3 py-2.5 flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <p className="text-white/70 text-xs font-medium truncate">{item.uploaded.file_name}</p>
            <p className="text-white/30 text-[11px] mt-0.5">
              {fmtSize(item.uploaded.file_size)} ·{' '}
              Subido {format(new Date(item.uploaded.uploaded_at), "d MMM yyyy HH:mm", { locale: es })}
            </p>
          </div>
          <a
            href={`/api/dev/documents/${item.type}/view`}
            target="_blank"
            rel="noreferrer"
            className="text-[#6c63ff] hover:text-[#a5b4fc] text-xs transition-colors flex-shrink-0"
          >
            Ver →
          </a>
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="mt-2 text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-xl px-3 py-2">
          {error}
        </p>
      )}
      {success && (
        <p className="mt-2 text-green-400 text-xs bg-green-500/10 border border-green-500/20 rounded-xl px-3 py-2">
          ✅ Documento actualizado correctamente
        </p>
      )}

      {/* Actions */}
      <div className="mt-3 flex gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={item.accept}
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = '' }}
        />
        <button
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
            hasDoc
              ? 'bg-white/8 hover:bg-white/12 text-white/60'
              : 'bg-[#6c63ff]/20 hover:bg-[#6c63ff]/30 text-[#a5b4fc]'
          } disabled:opacity-50`}
        >
          {busy ? (
            <span className="animate-pulse">Subiendo…</span>
          ) : hasDoc ? (
            <><span>📤</span><span>Actualizar</span></>
          ) : (
            <><span>⬆️</span><span>Subir documento</span></>
          )}
        </button>
        {hasDoc && (
          <button
            onClick={remove}
            disabled={busy}
            className="px-3 py-2.5 rounded-xl text-xs text-white/30 hover:text-red-400 hover:bg-red-500/10 transition-all"
            title="Eliminar"
          >
            🗑️
          </button>
        )}
      </div>
    </div>
  )
}

export default function DocumentRepository({
  items,
  devName,
}: {
  items: DocItem[]
  devName: string
}) {
  const [list, setList] = useState(items)

  async function refresh() {
    const res  = await fetch('/api/dev/documents')
    const json = await res.json()
    const docMap = Object.fromEntries((json.documents ?? []).map((d: { doc_type: string; file_name: string; file_size: number; mime_type: string; uploaded_at: string }) => [d.doc_type, d]))
    setList(prev => prev.map(item => ({
      ...item,
      uploaded: docMap[item.type] ?? null,
    })))
  }

  const required = list.filter(i => i.required)
  const optional = list.filter(i => !i.required)

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-white/60 text-xs font-bold uppercase tracking-widest mb-3">
          Documentos Obligatorios
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {required.map(item => (
            <DocCard key={item.type} item={item} onRefresh={refresh} />
          ))}
        </div>
      </section>

      {optional.length > 0 && (
        <section>
          <h2 className="text-white/60 text-xs font-bold uppercase tracking-widest mb-3">
            Documentos Opcionales
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {optional.map(item => (
              <DocCard key={item.type} item={item} onRefresh={refresh} />
            ))}
          </div>
        </section>
      )}

      <div className="rounded-xl border border-white/8 bg-white/[0.02] p-4 text-xs text-white/30 space-y-1">
        <p>📌 Cada documento reemplaza al anterior — siempre conservamos solo la versión más reciente.</p>
        <p>🔒 Tus archivos son privados y solo el equipo de Echo Metrics puede verlos.</p>
        <p>📱 También puedes usar <code className="text-[#6c63ff]">/SATanas</code> en el bot para ver tu estado fiscal.</p>
      </div>
    </div>
  )
}
