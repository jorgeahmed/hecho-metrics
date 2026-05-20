// GET /api/oauth/gitlab → redirige a GitLab OAuth
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { signState } from '@/lib/oauth/state'

const SCOPES = 'read_user read_api read_repository'

export async function GET(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.redirect(new URL('/dev/auth', req.url))

  const state    = signState(session.developer_id, 'gitlab')
  const clientId = process.env.GITLAB_CLIENT_ID
  if (!clientId) return NextResponse.json({ error: 'GITLAB_CLIENT_ID no configurado' }, { status: 500 })

  const params = new URLSearchParams({
    client_id:     clientId,
    redirect_uri:  `${process.env.NEXT_PUBLIC_URL}/api/oauth/gitlab/callback`,
    response_type: 'code',
    scope:         SCOPES,
    state,
  })

  return NextResponse.redirect(`https://gitlab.com/oauth/authorize?${params}`)
}
