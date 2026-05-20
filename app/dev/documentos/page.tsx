import { redirect } from 'next/navigation'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { DOC_TYPES, REQUIRED_DOCS } from '@/lib/dev/documents'
import DocumentRepository from '@/components/dev/DocumentRepository'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Documentos Fiscales — Echo Metrics Dev' }

export default async function DocumentosPage() {
  const session = await getDevSession()
  if (!session) redirect('/dev/auth')

  const supabase = await createServiceClient()
  const { data: docs } = await supabase
    .from('developer_documents')
    .select('doc_type, file_name, file_size, mime_type, uploaded_at')
    .eq('developer_id', session.developer_id)

  const docMap = Object.fromEntries((docs ?? []).map(d => [d.doc_type, d]))
  const completed = REQUIRED_DOCS.filter(k => !!docMap[k]).length
  const total     = REQUIRED_DOCS.length

  const items = (Object.entries(DOC_TYPES) as [keyof typeof DOC_TYPES, typeof DOC_TYPES[keyof typeof DOC_TYPES]][])
    .map(([type, meta]) => ({
      type,
      ...meta,
      uploaded: docMap[type] ?? null,
    }))

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black text-white">Documentos Fiscales</h1>
        <p className="text-white/40 text-sm mt-0.5">
          Requeridos para recibir pagos — {completed}/{total} documentos obligatorios subidos
        </p>
      </div>

      {/* Progress */}
      <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-white/60 text-sm">Progreso de documentación</span>
          <span className={`text-sm font-bold ${completed === total ? 'text-green-400' : 'text-amber-400'}`}>
            {completed}/{total} requeridos
          </span>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all ${completed === total ? 'bg-green-400' : 'bg-amber-400'}`}
            style={{ width: `${Math.round((completed / total) * 100)}%` }}
          />
        </div>
        {completed < total && (
          <p className="text-white/30 text-xs mt-2">
            ⚠️ Los pagos no se procesarán hasta que todos los documentos obligatorios estén completos.
          </p>
        )}
      </div>

      <DocumentRepository items={items} devName={session.name} />
    </div>
  )
}
