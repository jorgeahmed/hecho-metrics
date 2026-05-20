// GET /api/oauth/github/callback?code=xxx&state=xxx
import { NextRequest, NextResponse } from 'next/server'
import { verifyState } from '@/lib/oauth/state'
import { saveToken } from '@/lib/oauth/tokens'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const code  = searchParams.get('code')
  const state = searchParams.get('state')
  const error = searchParams.get('error')

  const base = new URL('/dev/perfil', req.url)

  if (error || !code || !state) {
    base.searchParams.set('oauth_error', 'github_denied')
    return NextResponse.redirect(base)
  }

  const verified = verifyState(state)
  if (!verified || verified.platform !== 'github') {
    base.searchParams.set('oauth_error', 'invalid_state')
    return NextResponse.redirect(base)
  }

  // Intercambiar code por access_token
  const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
    method:  'POST',
    headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      client_id:     process.env.GITHUB_CLIENT_ID,
      client_secret: process.env.GITHUB_CLIENT_SECRET,
      code,
      redirect_uri:  `${process.env.NEXT_PUBLIC_URL}/api/oauth/github/callback`,
    }),
  })
  const tokenData = await tokenRes.json()
  if (!tokenData.access_token) {
    base.searchParams.set('oauth_error', 'token_exchange_failed')
    return NextResponse.redirect(base)
  }

  // Obtener perfil de GitHub
  const profileRes = await fetch('https://api.github.com/user', {
    headers: {
      'Authorization': `Bearer ${tokenData.access_token}`,
      'Accept':        'application/vnd.github.v3+json',
      'User-Agent':    'EchoMetrics/1.0',
    },
  })
  const ghUser = profileRes.ok ? await profileRes.json() : {}

  // Guardar token cifrado
  await saveToken({
    developerId:     verified.developerId,
    platform:        'github',
    accessToken:     tokenData.access_token,
    scope:           tokenData.scope,
    platformUserId:  String(ghUser.id ?? ''),
    platformUsername: ghUser.login ?? null,
    platformName:    ghUser.name ?? null,
    avatarUrl:       ghUser.avatar_url ?? null,
  })

  // Actualizar developer_profile con datos de GitHub
  const supabase = await createServiceClient()
  const { importFromGitHubOAuth } = await import('@/lib/portfolio/github')
  try {
    const data = await importFromGitHubOAuth(tokenData.access_token, ghUser.login)
    await supabase.from('developer_profiles').upsert({
      developer_id:     verified.developerId,
      slug:             (ghUser.login ?? '').toLowerCase() || undefined,
      github_username:  ghUser.login ?? undefined,
      github_data:      data,
      github_synced_at: data.synced_at,
      display_name:     data.profile.name ?? undefined,
      bio:              data.profile.bio  ?? undefined,
      avatar_url:       data.profile.avatar_url,
      location:         data.profile.location ?? undefined,
      website_url:      data.profile.blog ?? undefined,
      skills:           data.top_skills,
      updated_at:       new Date().toISOString(),
    }, { onConflict: 'developer_id', ignoreDuplicates: false })
  } catch { /* si falla el sync, el token ya está guardado — usuario puede re-sincronizar */ }

  base.searchParams.set('oauth_success', 'github')
  return NextResponse.redirect(base)
}
