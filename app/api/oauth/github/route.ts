// GET /api/oauth/github → redirige a GitHub OAuth
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { signState } from '@/lib/oauth/state'

const SCOPES = ['read:user', 'repo', 'read:org'].join(' ')

export async function GET(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.redirect(new URL('/dev/auth', req.url))

  const state    = signState(session.developer_id, 'github')
  const clientId = process.env.GITHUB_CLIENT_ID
  if (!clientId) return NextResponse.json({ error: 'GITHUB_CLIENT_ID no configurado' }, { status: 500 })

  const params = new URLSearchParams({
    client_id:    clientId,
    redirect_uri: `${process.env.NEXT_PUBLIC_URL}/api/oauth/github/callback`,
    scope:        SCOPES,
    state,
  })

  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params}`)
}
