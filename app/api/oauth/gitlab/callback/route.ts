// GET /api/oauth/gitlab/callback?code=xxx&state=xxx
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
    base.searchParams.set('oauth_error', 'gitlab_denied')
    return NextResponse.redirect(base)
  }

  const verified = verifyState(state)
  if (!verified || verified.platform !== 'gitlab') {
    base.searchParams.set('oauth_error', 'invalid_state')
    return NextResponse.redirect(base)
  }

  // Intercambiar code por access_token
  const tokenRes = await fetch('https://gitlab.com/oauth/token', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      client_id:     process.env.GITLAB_CLIENT_ID,
      client_secret: process.env.GITLAB_CLIENT_SECRET,
      code,
      grant_type:    'authorization_code',
      redirect_uri:  `${process.env.NEXT_PUBLIC_URL}/api/oauth/gitlab/callback`,
    }),
  })
  const tokenData = await tokenRes.json()
  if (!tokenData.access_token) {
    base.searchParams.set('oauth_error', 'token_exchange_failed')
    return NextResponse.redirect(base)
  }

  // Obtener perfil de GitLab
  const profileRes = await fetch('https://gitlab.com/api/v4/user', {
    headers: { 'Authorization': `Bearer ${tokenData.access_token}` },
  })
  const glUser = profileRes.ok ? await profileRes.json() : {}

  const expiresAt = tokenData.expires_in
    ? new Date(Date.now() + tokenData.expires_in * 1000)
    : null

  await saveToken({
    developerId:      verified.developerId,
    platform:         'gitlab',
    accessToken:      tokenData.access_token,
    refreshToken:     tokenData.refresh_token ?? null,
    scope:            tokenData.scope ?? null,
    expiresAt,
    platformUserId:   String(glUser.id ?? ''),
    platformUsername: glUser.username ?? null,
    platformName:     glUser.name ?? null,
    avatarUrl:        glUser.avatar_url ?? null,
  })

  // Sync perfil
  const supabase = await createServiceClient()
  const { importFromGitLabOAuth } = await import('@/lib/portfolio/gitlab')
  try {
    const data = await importFromGitLabOAuth(tokenData.access_token, glUser.username)
    await supabase.from('developer_profiles').upsert({
      developer_id:     verified.developerId,
      slug:             (glUser.username ?? '').toLowerCase() || undefined,
      gitlab_username:  glUser.username ?? undefined,
      gitlab_data:      data,
      gitlab_synced_at: data.synced_at,
      display_name:     data.profile.name ?? undefined,
      bio:              data.profile.bio  ?? undefined,
      avatar_url:       data.profile.avatar_url ?? undefined,
      location:         data.profile.location ?? undefined,
      updated_at:       new Date().toISOString(),
    }, { onConflict: 'developer_id', ignoreDuplicates: false })
  } catch { /* silent — token saved, can re-sync */ }

  base.searchParams.set('oauth_success', 'gitlab')
  return NextResponse.redirect(base)
}
