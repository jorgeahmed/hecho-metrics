// GET  /api/dev/portfolio  → proyectos del dev
// POST /api/dev/portfolio  → crear proyecto

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

function slugify(title: string, id?: string): string {
  const base = title
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 50)
  return id ? `${base}-${id.slice(0, 6)}` : base
}

export async function GET() {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('portfolio_projects')
    .select('*')
    .eq('developer_id', session.developer_id)
    .order('sort_order')
    .order('created_at', { ascending: false })

  return NextResponse.json({ projects: data ?? [] })
}

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const body = await req.json()
  if (!body.title) return NextResponse.json({ error: 'title es requerido' }, { status: 400 })

  const supabase = await createServiceClient()
  const tempId   = crypto.randomUUID()
  const slug     = slugify(body.title, tempId)

  const { data, error } = await supabase
    .from('portfolio_projects')
    .insert({
      developer_id:    session.developer_id,
      slug,
      title:           body.title,
      description:     body.description       ?? null,
      client_industry: body.client_industry   ?? null,
      project_type:    body.project_type      ?? null,
      technologies:    body.technologies      ?? [],
      repo_url:        body.repo_url          ?? null,
      live_url:        body.live_url          ?? null,
      screenshot_urls: body.screenshot_urls   ?? [],
      domain:          body.domain            ?? null,
      metrics_before:  body.metrics_before    ?? null,
      metrics_after:   body.metrics_after     ?? null,
      blog_title:      body.blog_title        ?? null,
      blog_excerpt:    body.blog_excerpt       ?? null,
      meta_description: body.meta_description ?? null,
      is_featured:     body.is_featured       ?? false,
    })
    .select('id, slug')
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true, id: data.id, slug: data.slug })
}
