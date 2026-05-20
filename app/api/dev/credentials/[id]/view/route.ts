// GET /api/dev/credentials/[id]/view
// El dev ve el valor DESCIFRADO — solo si tiene una solicitud aprobada y vigente
// Se registra viewed_at para auditoría
// Después de expires_at el endpoint devuelve 403

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { decrypt } from '@/lib/vault/crypto'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: credentialId } = await params
  const supabase = await createServiceClient()

  // Verificar solicitud aprobada y vigente
  const { data: request } = await supabase
    .from('credential_access_requests')
    .select('id, status, expires_at, viewed_at')
    .eq('credential_id', credentialId)
    .eq('developer_id', session.developer_id)
    .eq('status', 'approved')
    .order('approved_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!request) {
    return NextResponse.json({ error: 'Sin acceso aprobado para esta credencial' }, { status: 403 })
  }

  if (request.expires_at && new Date(request.expires_at) < new Date()) {
    return NextResponse.json({ error: 'El acceso expiró. Solicita uno nuevo.', expired: true }, { status: 403 })
  }

  // Obtener y descifrar credencial
  const { data: cred } = await supabase
    .from('client_credentials')
    .select('id, label, platform, username, credential_enc, url, notes')
    .eq('id', credentialId)
    .single()

  if (!cred) return NextResponse.json({ error: 'Credencial no encontrada' }, { status: 404 })

  let value: string
  try {
    value = decrypt(cred.credential_enc)
  } catch {
    return NextResponse.json({ error: 'Error al descifrar' }, { status: 500 })
  }

  // Registrar primera visualización
  if (!request.viewed_at) {
    await supabase.from('credential_access_requests')
      .update({ viewed_at: new Date().toISOString() })
      .eq('id', request.id)
  }

  const expiresAt = request.expires_at ? new Date(request.expires_at) : null
  const minutesLeft = expiresAt
    ? Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 60000))
    : null

  return NextResponse.json({
    label:       cred.label,
    platform:    cred.platform,
    username:    cred.username,
    value,                           // <-- descifrado, solo visible si hay acceso
    url:         cred.url,
    notes:       cred.notes,
    expires_in:  minutesLeft,
    expires_at:  request.expires_at,
  })
}
