// POST /api/app/finanzas/2fa/verify
// Body: { otp: string }
// Verifica el OTP, crea sesión 2FA y setea cookie HttpOnly.

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export const FINANZAS_2FA_COOKIE  = 'finanzas_2fa'
export const SESSION_TTL_MS       = 4 * 60 * 60 * 1000  // 4 horas

export async function POST(req: NextRequest) {
  const user = await getAppUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { otp } = await req.json()
  if (!otp || typeof otp !== 'string')
    return NextResponse.json({ error: 'Código requerido' }, { status: 400 })

  const supabase = await createServiceClient()

  // Buscar OTP válido
  const { data: record } = await supabase
    .from('finanzas_2fa_sessions')
    .select('id, otp_code, expires_at, verified_at')
    .eq('user_id', user.id)
    .is('verified_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!record)
    return NextResponse.json({ error: 'Código expirado. Solicita uno nuevo.' }, { status: 400 })

  if (record.otp_code !== otp.trim())
    return NextResponse.json({ error: 'Código incorrecto.' }, { status: 401 })

  // Crear token de sesión 2FA
  const { nanoid } = await import('nanoid')
  const sessionToken = nanoid(48)
  const expiresAt    = new Date(Date.now() + SESSION_TTL_MS).toISOString()

  await supabase
    .from('finanzas_2fa_sessions')
    .update({ verified_at: new Date().toISOString(), session_token: sessionToken })
    .eq('id', record.id)

  const res = NextResponse.json({ success: true })
  res.cookies.set(FINANZAS_2FA_COOKIE, sessionToken, {
    httpOnly: true,
    secure:   process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge:   SESSION_TTL_MS / 1000,
    path:     '/app/finanzas',
  })
  return res
}
