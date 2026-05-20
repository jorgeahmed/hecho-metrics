// ============================================================
// ECHO METRICS — Proxy
// Responsabilidades:
//   1. Routing por subdominio (producción):
//        app.echometrics.com  → /app/*
//        dev.echometrics.com  → /dev/*
//   2. Protección de rutas autenticadas:
//        /dev/* → requiere cookie dev_session (portal freelancer)
//        /app/* → requiere sesión de Supabase Auth (equipo interno)
// ============================================================

import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { SESSION_COOKIE } from '@/lib/dev/session'
import { FINANZAS_2FA_COOKIE } from '@/app/api/app/finanzas/2fa/verify/route'

export async function proxy(req: NextRequest) {
  const host     = req.headers.get('host') ?? ''
  const hostname = host.split(':')[0]
  const url      = req.nextUrl.clone()

  // ── Subdomain routing (solo en producción) ─────────────────
  if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
    if (hostname.startsWith('app.') && !url.pathname.startsWith('/app')) {
      url.pathname = `/app${url.pathname === '/' ? '/dashboard' : url.pathname}`
      return NextResponse.rewrite(url)
    }
    if (hostname.startsWith('dev.') && !url.pathname.startsWith('/dev')) {
      url.pathname = `/dev${url.pathname === '/' ? '/dashboard' : url.pathname}`
      return NextResponse.rewrite(url)
    }
  }

  const { pathname } = req.nextUrl

  // ── Portal del dev: cookie custom ─────────────────────────
  if (pathname.startsWith('/dev') && !pathname.startsWith('/dev/auth')) {
    const session = req.cookies.get(SESSION_COOKIE)?.value
    if (!session) {
      const url = req.nextUrl.clone()
      url.pathname = '/dev/auth'
      return NextResponse.redirect(url)
    }
    return NextResponse.next()
  }

  // ── Finanzas: Supabase Auth + 2FA obligatorio ─────────────
  if (pathname.startsWith('/app/finanzas') && !pathname.startsWith('/app/finanzas/auth')) {
    // 1. Verificar sesión Supabase (admin autenticado)
    const supabase2fa = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { cookies: { getAll: () => req.cookies.getAll(), setAll: () => {} } },
    )
    const { data: { session: supaSession } } = await supabase2fa.auth.getSession()
    if (!supaSession) {
      const to = req.nextUrl.clone()
      to.pathname = '/app/auth'
      return NextResponse.redirect(to)
    }

    // 2. Verificar cookie 2FA
    const twoFaCookie = req.cookies.get(FINANZAS_2FA_COOKIE)?.value
    if (!twoFaCookie) {
      const to = req.nextUrl.clone()
      to.pathname = '/app/finanzas/auth'
      return NextResponse.redirect(to)
    }

    // 3. Validar token 2FA en DB
    const { createServiceClient } = await import('@/lib/supabase/server')
    const svc = await createServiceClient()
    const { data: twoFaRecord } = await svc
      .from('finanzas_2fa_sessions')
      .select('id')
      .eq('session_token', twoFaCookie)
      .not('verified_at', 'is', null)
      .maybeSingle()

    if (!twoFaRecord) {
      const to = req.nextUrl.clone()
      to.pathname = '/app/finanzas/auth'
      return NextResponse.redirect(to)
    }

    return NextResponse.next()
  }

  // ── App interna: Supabase Auth ─────────────────────────────
  if (pathname.startsWith('/app') && !pathname.startsWith('/app/auth')) {
    let res = NextResponse.next({ request: req })

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll: () => req.cookies.getAll(),
          setAll: (toSet: { name: string; value: string; options: CookieOptions }[]) => {
            toSet.forEach(({ name, value }) => req.cookies.set(name, value))
            res = NextResponse.next({ request: req })
            toSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options))
          },
        },
      },
    )

    const { data: { session } } = await supabase.auth.getSession()

    if (!session) {
      const url = req.nextUrl.clone()
      url.pathname = '/app/auth'
      return NextResponse.redirect(url)
    }

    return res
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dev/:path*',
    '/app/:path*',
    // Subdomain rewriting en producción — excluye API y assets estáticos
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
