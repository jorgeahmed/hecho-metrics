// ============================================================
// POST /api/dev/auth/request
// Llamado por el bot cuando el dev escribe /acceder
// Body: { telegram_chat_id: number }
// Genera un token de 15 min y devuelve el magic link
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { TOKEN_DURATION } from '@/lib/dev/session'

export async function POST(req: NextRequest) {
  const { telegram_chat_id } = await req.json()
  if (!telegram_chat_id) {
    return NextResponse.json({ error: 'telegram_chat_id requerido' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  // Buscar dev registrado y aprobado con ese chat_id
  const { data: dev } = await supabase
    .from('developer_applications')
    .select('id, name, status')
    .eq('telegram_chat_id', telegram_chat_id)
    .eq('status', 'approved')
    .maybeSingle()

  if (!dev) {
    return NextResponse.json({ error: 'not_registered' }, { status: 404 })
  }

  const { nanoid } = await import('nanoid')
  const token      = nanoid(32)
  const expiresAt  = new Date(Date.now() + TOKEN_DURATION).toISOString()

  await supabase.from('dev_auth_tokens').insert({
    developer_id: dev.id,
    token,
    expires_at: expiresAt,
  })

  const baseUrl  = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
  const magicUrl = `${baseUrl}/dev/auth?token=${token}`

  return NextResponse.json({ magic_url: magicUrl, name: dev.name })
}
