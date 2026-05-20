// GET  /api/dev/documents           → lista documentos del dev
// POST /api/dev/documents            → sube un documento (multipart/form-data)
//   fields: doc_type (string), file (File)
//   Borra el documento anterior del mismo tipo antes de guardar el nuevo.

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { DOC_TYPES, type DocType } from '@/lib/dev/documents'

const BUCKET = 'dev-documents'

export async function GET() {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('developer_documents')
    .select('*')
    .eq('developer_id', session.developer_id)
    .order('uploaded_at', { ascending: false })

  return NextResponse.json({ documents: data ?? [] })
}

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  let formData: FormData
  try {
    formData = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Formato de solicitud inválido' }, { status: 400 })
  }

  const docType = formData.get('doc_type') as DocType | null
  const file    = formData.get('file') as File | null

  if (!docType || !DOC_TYPES[docType])
    return NextResponse.json({ error: 'Tipo de documento inválido' }, { status: 400 })
  if (!file || file.size === 0)
    return NextResponse.json({ error: 'Archivo requerido' }, { status: 400 })
  if (file.size > 10 * 1024 * 1024)
    return NextResponse.json({ error: 'El archivo no puede superar 10 MB' }, { status: 400 })

  const supabase = await createServiceClient()

  // Borrar documento anterior del mismo tipo (archivo en Storage + registro en DB)
  const { data: existing } = await supabase
    .from('developer_documents')
    .select('storage_path')
    .eq('developer_id', session.developer_id)
    .eq('doc_type', docType)
    .maybeSingle()

  if (existing?.storage_path) {
    await supabase.storage.from(BUCKET).remove([existing.storage_path])
  }

  // Subir nuevo archivo
  const ext          = file.name.split('.').pop() ?? 'bin'
  const storagePath  = `${session.developer_id}/${docType}/${Date.now()}.${ext}`
  const arrayBuffer  = await file.arrayBuffer()
  const buffer       = Buffer.from(arrayBuffer)

  const { error: uploadErr } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, buffer, { contentType: file.type, upsert: true })

  if (uploadErr)
    return NextResponse.json({ error: 'Error subiendo archivo: ' + uploadErr.message }, { status: 500 })

  // Guardar (upsert) en DB — UNIQUE(developer_id, doc_type) reemplaza el registro
  await supabase
    .from('developer_documents')
    .upsert({
      developer_id: session.developer_id,
      doc_type:     docType,
      file_name:    file.name,
      storage_path: storagePath,
      file_size:    file.size,
      mime_type:    file.type,
      uploaded_at:  new Date().toISOString(),
    }, { onConflict: 'developer_id,doc_type' })

  // Notificar al admin que hay documento nuevo
  const adminId = process.env.TELEGRAM_JORGE_CHAT_ID
  if (adminId) {
    const { sendDM } = await import('@/lib/telegram/bot')
    await sendDM(Number(adminId),
      `📂 <b>Documento actualizado</b>\n\n👨‍💻 ${session.name}\n📄 ${DOC_TYPES[docType].label}\n📎 ${file.name}`
    ).catch(() => {})
  }

  return NextResponse.json({ success: true, doc_type: docType, file_name: file.name })
}
