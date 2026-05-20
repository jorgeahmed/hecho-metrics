// POST /api/oauth/disconnect   Body: { platform: 'github'|'gitlab'|'linkedin' }
import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { deleteConnection, type OAuthPlatform } from '@/lib/oauth/tokens'

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { platform } = await req.json() as { platform: OAuthPlatform }
  if (!['github', 'gitlab', 'linkedin'].includes(platform))
    return NextResponse.json({ error: 'Plataforma inválida' }, { status: 400 })

  await deleteConnection(session.developer_id, platform)
  return NextResponse.json({ success: true })
}
