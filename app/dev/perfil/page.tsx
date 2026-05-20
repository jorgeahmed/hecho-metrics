import { redirect } from 'next/navigation'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { getConnections } from '@/lib/oauth/tokens'
import ProfileEditor from '@/components/portfolio/ProfileEditor'
import OAuthConnections from '@/components/portfolio/OAuthConnections'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi Perfil — Echo Metrics Dev' }

export default async function PerfilPage({
  searchParams,
}: {
  searchParams: Promise<{ oauth_success?: string; oauth_error?: string }>
}) {
  const session = await getDevSession()
  if (!session) redirect('/dev/auth')

  const { oauth_success, oauth_error } = await searchParams

  const supabase = await createServiceClient()
  const [{ data: profile }, { data: projects }, connections] = await Promise.all([
    supabase.from('developer_profiles').select('*').eq('developer_id', session.developer_id).maybeSingle(),
    supabase.from('portfolio_projects').select('id,slug,title,project_type,technologies,is_featured,is_public,metrics_before,metrics_after,created_at').eq('developer_id', session.developer_id).order('sort_order'),
    getConnections(session.developer_id),
  ])

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Mi Perfil Público</h1>
          <p className="text-white/40 text-sm mt-0.5">
            Tu portafolio visible para clientes e indexado por Google
          </p>
        </div>
        {profile?.slug && (
          <a
            href={`${baseUrl}/devs/${profile.slug}`}
            target="_blank"
            rel="noreferrer"
            className="flex-shrink-0 bg-[#6c63ff]/15 hover:bg-[#6c63ff]/25 text-[#a5b4fc] text-xs px-4 py-2 rounded-xl transition-colors"
          >
            Ver portafolio →
          </a>
        )}
      </div>

      {/* Conexiones OAuth */}
      <div className="rounded-2xl border border-white/8 bg-white/[0.02] p-6">
        <OAuthConnections
          initial={connections}
          oauthSuccess={oauth_success ?? null}
          oauthError={oauth_error ?? null}
        />
      </div>

      <ProfileEditor
        initialProfile={profile as Parameters<typeof ProfileEditor>[0]['initialProfile']}
        initialProjects={projects as Parameters<typeof ProfileEditor>[0]['initialProjects'] ?? []}
        devName={session.name}
        devEmail={session.email}
        baseUrl={baseUrl}
      />
    </div>
  )
}
