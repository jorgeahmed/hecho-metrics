// POST /api/dev/auth/dev-login
// SOLO disponible en NODE_ENV=development
// Crea sesión directamente para un dev aprobado (sin Telegram)

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { createSession, SESSION_COOKIE, SESSION_DURATION } from '@/lib/dev/session'

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Solo disponible en desarrollo' }, { status: 403 })
  }

  const { developer_id } = await req.json()
  if (!developer_id) return NextResponse.json({ error: 'developer_id requerido' }, { status: 400 })

  const supabase = await createServiceClient()

  const { data: dev } = await supabase
    .from('developer_applications')
    .select('id, name, status')
    .eq('id', developer_id)
    .eq('status', 'approved')
    .maybeSingle()

  if (!dev) return NextResponse.json({ error: 'Dev no encontrado o no aprobado' }, { status: 404 })

  const sessionToken = await createSession(dev.id)
  if (!sessionToken) return NextResponse.json({ error: 'Error creando sesión' }, { status: 500 })

  const res = NextResponse.json({ success: true, name: dev.name })
  res.cookies.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure:   false,
    sameSite: 'lax',
    maxAge:   SESSION_DURATION / 1000,
    path:     '/',
  })
  return res
}

// GET — lista devs aprobados para mostrar en el selector
export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Solo disponible en desarrollo' }, { status: 403 })
  }

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('developer_applications')
    .select('id, name, email')
    .eq('status', 'approved')
    .order('name')

  return NextResponse.json({ developers: data ?? [] })
}
