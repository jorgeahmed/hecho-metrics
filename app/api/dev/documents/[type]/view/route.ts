// GET /api/dev/documents/[type]/view  → URL firmada (60 min) para ver el archivo

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ type: string }> },
) {
  // Permite acceso al dev dueño del documento O a un admin
  const devSession  = await getDevSession()
  const adminSession = await getAppUser()
  if (!devSession && !adminSession)
    return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { type: docType } = await params
  const supabase = await createServiceClient()

  // Si es admin, necesita el dev_id en query param
  const url = new URL(_req.url)
  const devId = devSession?.developer_id ?? url.searchParams.get('dev_id') ?? ''

  const { data: doc } = await supabase
    .from('developer_documents')
    .select('storage_path, file_name, mime_type')
    .eq('developer_id', devId)
    .eq('doc_type', docType)
    .maybeSingle()

  if (!doc) return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })

  const { data: signed } = await supabase.storage
    .from('dev-documents')
    .createSignedUrl(doc.storage_path, 3600)

  if (!signed?.signedUrl)
    return NextResponse.json({ error: 'No se pudo generar el link' }, { status: 500 })

  // Redirigir directo al archivo
  return NextResponse.redirect(signed.signedUrl)
}
