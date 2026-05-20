// POST /api/dev/profile/import
// Body: { platform: 'github' | 'gitlab', username: string }
// Importa datos del perfil público y actualiza el developer_profile.

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { importFromGitHub } from '@/lib/portfolio/github'
import { importFromGitLab } from '@/lib/portfolio/gitlab'

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { platform, username } = await req.json()
  if (!platform || !username)
    return NextResponse.json({ error: 'platform y username son requeridos' }, { status: 400 })

  const supabase = await createServiceClient()

  try {
    if (platform === 'github') {
      const data = await importFromGitHub(username)

      await supabase
        .from('developer_profiles')
        .upsert({
          developer_id:    session.developer_id,
          slug:            username.toLowerCase(),
          github_username: username,
          github_data:     data,
          github_synced_at: data.synced_at,
          // Pre-rellenar si no hay datos propios aún
          display_name:    data.profile.name   ?? undefined,
          bio:             data.profile.bio    ?? undefined,
          avatar_url:      data.profile.avatar_url,
          location:        data.profile.location ?? undefined,
          website_url:     data.profile.blog   ?? undefined,
          skills:          data.top_skills,
          updated_at:      new Date().toISOString(),
        }, { onConflict: 'developer_id', ignoreDuplicates: false })

      return NextResponse.json({
        success:    true,
        platform:   'github',
        username,
        name:       data.profile.name,
        repos:      data.repos.length,
        skills:     data.top_skills,
        avatar_url: data.profile.avatar_url,
      })
    }

    if (platform === 'gitlab') {
      const data = await importFromGitLab(username)

      await supabase
        .from('developer_profiles')
        .upsert({
          developer_id:    session.developer_id,
          slug:            username.toLowerCase(),
          gitlab_username: username,
          gitlab_data:     data,
          gitlab_synced_at: data.synced_at,
          display_name:    data.profile.name  ?? undefined,
          bio:             data.profile.bio   ?? undefined,
          avatar_url:      data.profile.avatar_url,
          location:        data.profile.location ?? undefined,
          website_url:     data.profile.website_url ?? undefined,
          updated_at:      new Date().toISOString(),
        }, { onConflict: 'developer_id', ignoreDuplicates: false })

      return NextResponse.json({
        success:    true,
        platform:   'gitlab',
        username,
        name:       data.profile.name,
        projects:   data.projects.length,
        skills:     data.top_skills,
        avatar_url: data.profile.avatar_url,
      })
    }

    return NextResponse.json({ error: 'Plataforma no soportada' }, { status: 400 })

  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error desconocido'
    if (msg === 'GITHUB_NOT_FOUND' || msg === 'GITLAB_NOT_FOUND')
      return NextResponse.json({ error: 'Usuario no encontrado en esa plataforma' }, { status: 404 })
    if (msg === 'GITHUB_RATE_LIMIT')
      return NextResponse.json({ error: 'Límite de requests de GitHub alcanzado. Intenta en 1 hora.' }, { status: 429 })
    return NextResponse.json({ error: 'Error al importar datos: ' + msg }, { status: 500 })
  }
}
