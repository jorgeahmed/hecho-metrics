// GET  /api/dev/profile  → perfil completo del dev
// POST /api/dev/profile  → crear/actualizar perfil

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60)
}

export async function GET() {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data: profile } = await supabase
    .from('developer_profiles')
    .select('*')
    .eq('developer_id', session.developer_id)
    .maybeSingle()

  const { data: projects } = await supabase
    .from('portfolio_projects')
    .select('id, slug, title, project_type, technologies, is_public, is_featured, created_at')
    .eq('developer_id', session.developer_id)
    .order('sort_order')

  return NextResponse.json({ profile: profile ?? null, projects: projects ?? [] })
}

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const body = await req.json()
  const supabase = await createServiceClient()

  // Verificar si ya tiene perfil para mantener el slug existente
  const { data: existing } = await supabase
    .from('developer_profiles')
    .select('slug')
    .eq('developer_id', session.developer_id)
    .maybeSingle()

  const slug = existing?.slug ?? generateSlug(body.display_name ?? session.name)

  const payload = {
    developer_id:     session.developer_id,
    slug,
    display_name:     body.display_name     ?? session.name,
    tagline:          body.tagline          ?? null,
    bio:              body.bio              ?? null,
    avatar_url:       body.avatar_url       ?? null,
    location:         body.location         ?? null,
    website_url:      body.website_url      ?? null,
    github_username:  body.github_username  ?? null,
    gitlab_username:  body.gitlab_username  ?? null,
    linkedin_url:     body.linkedin_url     ?? null,
    behance_url:      body.behance_url      ?? null,
    dribbble_url:     body.dribbble_url     ?? null,
    skills:           body.skills           ?? [],
    specialties:      body.specialties      ?? [],
    updated_at:       new Date().toISOString(),
  }

  await supabase
    .from('developer_profiles')
    .upsert(payload, { onConflict: 'developer_id' })

  return NextResponse.json({ success: true, slug })
}
