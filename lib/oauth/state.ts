// ============================================================
// OAuth State — HMAC-SHA256 signed, TTL 10 min
// Formato: base64url(developerId:platform:timestamp:sig)
// ============================================================

import { createHmac } from 'crypto'

const SECRET = () => process.env.OAUTH_STATE_SECRET ?? 'dev-oauth-secret-change-in-prod'
const TTL_MS = 10 * 60 * 1000

export function signState(developerId: string, platform: string): string {
  const ts      = Date.now().toString()
  const payload = `${developerId}:${platform}:${ts}`
  const sig     = createHmac('sha256', SECRET()).update(payload).digest('hex').slice(0, 24)
  return Buffer.from(`${payload}:${sig}`).toString('base64url')
}

export function verifyState(state: string): {
  developerId: string
  platform: string
} | null {
  try {
    const decoded = Buffer.from(state, 'base64url').toString()
    const parts   = decoded.split(':')
    if (parts.length !== 4) return null
    const [developerId, platform, ts, sig] = parts
    const payload  = `${developerId}:${platform}:${ts}`
    const expected = createHmac('sha256', SECRET()).update(payload).digest('hex').slice(0, 24)
    if (sig !== expected) return null
    if (Date.now() - parseInt(ts) > TTL_MS) return null
    return { developerId, platform }
  } catch {
    return null
  }
}
