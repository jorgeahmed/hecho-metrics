// GET  /api/app/credentials?client_id=xxx — lista credenciales (label, platform, url — SIN el valor)
// POST /api/app/credentials — agrega credencial cifrada

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { encrypt } from '@/lib/vault/crypto'

export async function GET(req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const clientId = req.nextUrl.searchParams.get('client_id')
  if (!clientId) return NextResponse.json({ error: 'client_id requerido' }, { status: 400 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('client_credentials')
    .select('id, label, platform, username, url, notes, added_by, created_at')
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })

  return NextResponse.json({ credentials: data ?? [] })
}

export async function POST(req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  // Solo admin y ops pueden agregar credenciales
  if (!['admin', 'ops', 'sales'].includes(appUser.role)) {
    return NextResponse.json({ error: 'Sin permisos' }, { status: 403 })
  }

  const { client_id, label, platform, username, credential, url, notes } = await req.json()
  if (!client_id || !label || !platform || !credential) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('client_credentials')
    .insert({
      client_id,
      label,
      platform,
      username:       username || null,
      credential_enc: encrypt(credential),
      url:            url || null,
      notes:          notes || null,
      added_by:       appUser.email,
    })
    .select('id, label, platform, username, url, created_at')
    .single()

  return NextResponse.json({ success: true, credential: data })
}

export async function DELETE(req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser || appUser.role !== 'admin') {
    return NextResponse.json({ error: 'Solo admin puede eliminar' }, { status: 403 })
  }

  const { id } = await req.json()
  const supabase = await createServiceClient()
  await supabase.from('client_credentials').delete().eq('id', id)
  return NextResponse.json({ success: true })
}
