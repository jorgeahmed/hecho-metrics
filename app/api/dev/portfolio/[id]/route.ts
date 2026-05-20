// PATCH  /api/dev/portfolio/[id]  → actualizar proyecto
// DELETE /api/dev/portfolio/[id]  → eliminar proyecto

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const body   = await req.json()
  const supabase = await createServiceClient()

  const allowed = [
    'title','description','client_industry','project_type','technologies',
    'repo_url','live_url','screenshot_urls','domain',
    'metrics_before','metrics_after',
    'blog_title','blog_excerpt','blog_content',
    'meta_description','is_featured','sort_order',
  ]

  const update: Record<string, unknown> = { updated_at: new Date().toISOString() }
  for (const key of allowed) {
    if (key in body) update[key] = body[key]
  }

  const { error } = await supabase
    .from('portfolio_projects')
    .update(update)
    .eq('id', id)
    .eq('developer_id', session.developer_id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const supabase = await createServiceClient()

  await supabase
    .from('portfolio_projects')
    .delete()
    .eq('id', id)
    .eq('developer_id', session.developer_id)

  return NextResponse.json({ success: true })
}
