// ============================================================
// OAuth Token Storage — cifrado AES-256-GCM (mismo vault)
// ============================================================

import { encrypt, decrypt } from '@/lib/vault/crypto'
import { createServiceClient } from '@/lib/supabase/server'

export type OAuthPlatform = 'github' | 'gitlab' | 'linkedin'

export interface OAuthConnection {
  platform:         OAuthPlatform
  platform_user_id: string | null
  platform_username: string | null
  platform_name:    string | null
  avatar_url:       string | null
  scope:            string | null
  connected_at:     string
  last_sync_at:     string | null
}

// Guarda (o reemplaza) el token OAuth cifrado
export async function saveToken(params: {
  developerId:     string
  platform:        OAuthPlatform
  accessToken:     string
  refreshToken?:   string | null
  tokenType?:      string
  scope?:          string
  expiresAt?:      Date | null
  platformUserId?: string | null
  platformUsername?: string | null
  platformName?:   string | null
  avatarUrl?:      string | null
}) {
  const supabase = await createServiceClient()
  await supabase.from('oauth_connections').upsert({
    developer_id:      params.developerId,
    platform:          params.platform,
    access_token_enc:  encrypt(params.accessToken),
    refresh_token_enc: params.refreshToken ? encrypt(params.refreshToken) : null,
    token_type:        params.tokenType ?? 'bearer',
    scope:             params.scope ?? null,
    expires_at:        params.expiresAt?.toISOString() ?? null,
    platform_user_id:  params.platformUserId ?? null,
    platform_username: params.platformUsername ?? null,
    platform_name:     params.platformName ?? null,
    avatar_url:        params.avatarUrl ?? null,
    connected_at:      new Date().toISOString(),
    last_sync_at:      new Date().toISOString(),
  }, { onConflict: 'developer_id,platform' })
}

// Obtiene el access token descifrado
export async function getAccessToken(developerId: string, platform: OAuthPlatform): Promise<string | null> {
  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('oauth_connections')
    .select('access_token_enc, expires_at')
    .eq('developer_id', developerId)
    .eq('platform', platform)
    .maybeSingle()

  if (!data) return null
  if (data.expires_at && new Date(data.expires_at) < new Date()) return null

  try {
    return decrypt(data.access_token_enc)
  } catch {
    return null
  }
}

// Lista conexiones (sin tokens)
export async function getConnections(developerId: string): Promise<OAuthConnection[]> {
  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('oauth_connections')
    .select('platform,platform_user_id,platform_username,platform_name,avatar_url,scope,connected_at,last_sync_at')
    .eq('developer_id', developerId)

  return (data ?? []) as OAuthConnection[]
}

// Desconectar plataforma
export async function deleteConnection(developerId: string, platform: OAuthPlatform) {
  const supabase = await createServiceClient()
  await supabase
    .from('oauth_connections')
    .delete()
    .eq('developer_id', developerId)
    .eq('platform', platform)
}

// Actualiza last_sync_at
export async function touchSync(developerId: string, platform: OAuthPlatform) {
  const supabase = await createServiceClient()
  await supabase
    .from('oauth_connections')
    .update({ last_sync_at: new Date().toISOString() })
    .eq('developer_id', developerId)
    .eq('platform', platform)
}
