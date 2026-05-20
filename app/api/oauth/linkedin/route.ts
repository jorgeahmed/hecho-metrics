// GET /api/oauth/linkedin → redirige a LinkedIn OAuth
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { signState } from '@/lib/oauth/state'

// r_liteprofile + r_emailaddress son los scopes estándar disponibles para apps normales
const SCOPES = 'r_liteprofile r_emailaddress'

export async function GET(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.redirect(new URL('/dev/auth', req.url))

  const state    = signState(session.developer_id, 'linkedin')
  const clientId = process.env.LINKEDIN_CLIENT_ID
  if (!clientId) return NextResponse.json({ error: 'LINKEDIN_CLIENT_ID no configurado' }, { status: 500 })

  const params = new URLSearchParams({
    response_type: 'code',
    client_id:     clientId,
    redirect_uri:  `${process.env.NEXT_PUBLIC_URL}/api/oauth/linkedin/callback`,
    scope:         SCOPES,
    state,
  })

  return NextResponse.redirect(`https://www.linkedin.com/oauth/v2/authorization?${params}`)
}
