// ============================================================
// GET /api/dev/auth/verify?token=xxx
// Valida el magic link token, crea sesión y redirige al dashboard
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createSession, SESSION_COOKIE, SESSION_DURATION } from '@/lib/dev/session'

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')

  if (!token) {
    return NextResponse.redirect(new URL('/dev/auth?error=invalid', req.url))
  }

  const supabase = await createServiceClient()

  // Buscar y validar token
  const { data: authToken } = await supabase
    .from('dev_auth_tokens')
    .select('id, developer_id, expires_at, used_at')
    .eq('token', token)
    .maybeSingle()

  if (!authToken || authToken.used_at || new Date(authToken.expires_at) < new Date()) {
    return NextResponse.redirect(new URL('/dev/auth?error=expired', req.url))
  }

  // Marcar token como usado (un solo uso)
  await supabase
    .from('dev_auth_tokens')
    .update({ used_at: new Date().toISOString() })
    .eq('id', authToken.id)

  // Crear sesión
  const sessionToken = await createSession(authToken.developer_id)
  if (!sessionToken) {
    return NextResponse.redirect(new URL('/dev/auth?error=session', req.url))
  }

  // Setear cookie y redirigir al dashboard
  const res = NextResponse.redirect(new URL('/dev/dashboard', req.url))
  res.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   SESSION_DURATION / 1000,
    path:     '/',
  })
  return res
}
