// ============================================================
// HECHO METRICS — Dev Portal Session Management
// Flujo:
//   1. Dev escribe /acceder al bot
//   2. Bot llama a POST /api/dev/auth/request  (con telegram_chat_id)
//   3. Se guarda token en dev_auth_tokens (15 min)
//   4. Bot manda link: /dev/auth?token=xxx
//   5. Dev da clic → GET /api/dev/auth/verify?token=xxx
//   6. Se crea registro en dev_sessions → cookie dev_session
//   7. Middleware valida cookie en cada request protegido
//
// SQL necesario (ejecutar en Supabase SQL Editor):
// ─────────────────────────────────────────────────────────────
// alter table developer_applications
//   add column if not exists telegram_chat_id bigint,
//   add column if not exists status text not null default 'pending';
//
// create table if not exists dev_auth_tokens (
//   id           uuid primary key default gen_random_uuid(),
//   developer_id uuid not null,
//   token        text not null unique,
//   expires_at   timestamptz not null,
//   used_at      timestamptz,
//   created_at   timestamptz default now()
// );
//
// create table if not exists dev_sessions (
//   id            uuid primary key default gen_random_uuid(),
//   developer_id  uuid not null,
//   session_token text not null unique,
//   expires_at    timestamptz not null,
//   created_at    timestamptz default now()
// );
// ─────────────────────────────────────────────────────────────
// ============================================================

import { cookies } from 'next/headers'
import { createServiceClient } from '@/lib/supabase/server'

export const SESSION_COOKIE   = 'dev_session'
export const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000  // 7 días en ms
export const TOKEN_DURATION   = 15 * 60 * 1000            // 15 minutos en ms

export interface DevSession {
  developer_id: string
  name: string
  email: string
  tier: 'starter' | 'pro' | 'agency'
  completedThisMonth: number
  activeProjects: number
}

// Lee la sesión actual del dev desde la cookie
export async function getDevSession(): Promise<DevSession | null> {
  try {
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE)?.value
    if (!token) return null

    const supabase = await createServiceClient()

    const { data: session } = await supabase
      .from('dev_sessions')
      .select('developer_id, expires_at')
      .eq('session_token', token)
      .gt('expires_at', new Date().toISOString())
      .maybeSingle()

    if (!session) return null

    const { data: dev } = await supabase
      .from('developer_applications')
      .select('id, name, email, status')
      .eq('id', session.developer_id)
      .eq('status', 'approved')
      .maybeSingle()

    if (!dev) return null

    // Métricas del mes
    const monthStart = new Date()
    monthStart.setDate(1); monthStart.setHours(0, 0, 0, 0)

    const [{ count: completed }, { count: active }] = await Promise.all([
      supabase.from('tasks').select('id', { count: 'exact', head: true })
        .eq('dev_app_id', dev.id).eq('status', 'approved').gte('updated_at', monthStart.toISOString()),
      supabase.from('tasks').select('id', { count: 'exact', head: true })
        .eq('dev_app_id', dev.id).in('status', ['in_progress', 'review']),
    ])

    // Tier basado en completados este mes
    const c = completed ?? 0
    const tier = c >= 5 ? 'agency' : c >= 3 ? 'pro' : 'starter'

    return {
      developer_id:       dev.id,
      name:               dev.name,
      email:              dev.email,
      tier,
      completedThisMonth: c,
      activeProjects:     active ?? 0,
    }
  } catch {
    return null
  }
}

// Crea sesión y devuelve el token para guardarlo en cookie
export async function createSession(developerId: string): Promise<string | null> {
  try {
    const { nanoid } = await import('nanoid')
    const supabase   = await createServiceClient()
    const token      = nanoid(48)
    const expiresAt  = new Date(Date.now() + SESSION_DURATION).toISOString()

    const { error } = await supabase
      .from('dev_sessions')
      .insert({ developer_id: developerId, session_token: token, expires_at: expiresAt })

    if (error) return null
    return token
  } catch {
    return null
  }
}

// Elimina la sesión (logout)
export async function destroySession(token: string) {
  try {
    const supabase = await createServiceClient()
    await supabase.from('dev_sessions').delete().eq('session_token', token)
  } catch { /* ignore */ }
}
