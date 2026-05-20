// GET /api/oauth/linkedin/callback?code=xxx&state=xxx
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
    base.searchParams.set('oauth_error', 'linkedin_denied')
    return NextResponse.redirect(base)
  }

  const verified = verifyState(state)
  if (!verified || verified.platform !== 'linkedin') {
    base.searchParams.set('oauth_error', 'invalid_state')
    return NextResponse.redirect(base)
  }

  // Intercambiar code por access_token
  const body = new URLSearchParams({
    grant_type:    'authorization_code',
    code,
    redirect_uri:  `${process.env.NEXT_PUBLIC_URL}/api/oauth/linkedin/callback`,
    client_id:     process.env.LINKEDIN_CLIENT_ID!,
    client_secret: process.env.LINKEDIN_CLIENT_SECRET!,
  })

  const tokenRes = await fetch('https://www.linkedin.com/oauth/v2/accessToken', {
    method:  'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body:    body.toString(),
  })
  const tokenData = await tokenRes.json()
  if (!tokenData.access_token) {
    base.searchParams.set('oauth_error', 'token_exchange_failed')
    return NextResponse.redirect(base)
  }

  const authHeader = { 'Authorization': `Bearer ${tokenData.access_token}` }

  // Obtener perfil básico + email en paralelo
  const [profileRes, emailRes] = await Promise.all([
    fetch('https://api.linkedin.com/v2/me?projection=(id,localizedFirstName,localizedLastName,headline,location,vanityName,profilePicture(displayImage~:playableStreams))', { headers: authHeader }),
    fetch('https://api.linkedin.com/v2/emailAddress?q=members&projection=(elements*(handle~))', { headers: authHeader }),
  ])

  const liProfile = profileRes.ok ? await profileRes.json() : {}
  const liEmail   = emailRes.ok   ? await emailRes.json()   : {}

  const firstName  = liProfile.localizedFirstName ?? ''
  const lastName   = liProfile.localizedLastName  ?? ''
  const fullName   = `${firstName} ${lastName}`.trim() || null
  const headline   = liProfile.headline?.localized ? Object.values(liProfile.headline.localized)[0] as string : null
  const vanityName = liProfile.vanityName ?? null
  const email      = liEmail.elements?.[0]?.['handle~']?.emailAddress ?? null

  // Avatar (primera imagen disponible del array de streams)
  const streams: { identifierUrl?: string }[] = liProfile.profilePicture?.['displayImage~']?.elements ?? []
  const avatarUrl = streams.at(-1)?.identifierUrl ?? null  // mayor resolución al final

  const expiresAt = tokenData.expires_in
    ? new Date(Date.now() + tokenData.expires_in * 1000)
    : null

  await saveToken({
    developerId:      verified.developerId,
    platform:         'linkedin',
    accessToken:      tokenData.access_token,
    refreshToken:     tokenData.refresh_token ?? null,
    scope:            tokenData.scope ?? 'r_liteprofile r_emailaddress',
    expiresAt,
    platformUserId:   liProfile.id ?? null,
    platformUsername: vanityName,
    platformName:     fullName,
    avatarUrl,
  })

  // Actualizar developer_profile con datos de LinkedIn
  const supabase = await createServiceClient()
  const linkedinUrl = vanityName ? `https://www.linkedin.com/in/${vanityName}` : null

  await supabase.from('developer_profiles').upsert({
    developer_id:  verified.developerId,
    linkedin_url:  linkedinUrl ?? undefined,
    display_name:  fullName ?? undefined,
    tagline:       headline ?? undefined,
    avatar_url:    avatarUrl ?? undefined,
    ...(email && { email }),
    updated_at:    new Date().toISOString(),
  }, { onConflict: 'developer_id', ignoreDuplicates: false })

  base.searchParams.set('oauth_success', 'linkedin')
  return NextResponse.redirect(base)
}
