// DELETE /api/dev/documents/[type]  → elimina un documento del dev

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ type: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { type: docType } = await params
  const supabase = await createServiceClient()

  const { data: doc } = await supabase
    .from('developer_documents')
    .select('storage_path')
    .eq('developer_id', session.developer_id)
    .eq('doc_type', docType)
    .maybeSingle()

  if (!doc) return NextResponse.json({ error: 'Documento no encontrado' }, { status: 404 })

  // Borrar de Storage
  await supabase.storage.from('dev-documents').remove([doc.storage_path])

  // Borrar registro
  await supabase
    .from('developer_documents')
    .delete()
    .eq('developer_id', session.developer_id)
    .eq('doc_type', docType)

  return NextResponse.json({ success: true })
}
