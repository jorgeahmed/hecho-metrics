import { createServiceClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Equipo de Desarrolladores — Echo Metrics',
  description: 'Conoce a los especialistas en SEO y desarrollo web que trabajan en proyectos Echo Metrics.',
}

export default async function DevsPage() {
  const supabase = await createServiceClient()
  const { data: profiles } = await supabase
    .from('developer_profiles')
    .select(`
      slug, display_name, tagline, bio, avatar_url, location,
      skills, specialties, github_username,
      developer_id
    `)
    .eq('is_public', true)
    .order('updated_at', { ascending: false })

  const devIds = (profiles ?? []).map(p => p.developer_id)
  const { data: projectCounts } = devIds.length
    ? await supabase
        .from('portfolio_projects')
        .select('developer_id')
        .in('developer_id', devIds)
        .eq('is_public', true)
    : { data: [] }

  const countMap: Record<string, number> = {}
  for (const row of (projectCounts ?? [])) {
    countMap[row.developer_id] = (countMap[row.developer_id] ?? 0) + 1
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-5xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black mb-3">
            Nuestro <span className="text-[#6c63ff]">Equipo</span>
          </h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto">
            Especialistas en SEO técnico, desarrollo web y marketing digital para negocios locales.
          </p>
        </div>

        {profiles?.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {profiles.map(dev => (
              <Link
                key={dev.slug}
                href={`/devs/${dev.slug}`}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-[#6c63ff]/30 p-6 transition-all"
              >
                <div className="flex items-start gap-4 mb-4">
                  {dev.avatar_url ? (
                    <img src={dev.avatar_url} alt={dev.display_name ?? ''} className="w-14 h-14 rounded-full object-cover border-2 border-white/10" />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-[#6c63ff]/20 flex items-center justify-center text-xl">
                      👨‍💻
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-white font-bold text-base truncate group-hover:text-[#a5b4fc] transition-colors">
                      {dev.display_name ?? dev.slug}
                    </h2>
                    {dev.location && <p className="text-white/30 text-xs">📍 {dev.location}</p>}
                  </div>
                </div>
                {dev.tagline && <p className="text-[#a5b4fc] text-xs font-medium mb-2">{dev.tagline}</p>}
                {dev.bio && <p className="text-white/40 text-xs line-clamp-2 mb-3">{dev.bio}</p>}
                <div className="flex flex-wrap gap-1">
                  {(dev.skills ?? []).slice(0, 4).map((s: string) => (
                    <span key={s} className="text-[10px] bg-white/5 text-white/40 px-2 py-0.5 rounded-full">{s}</span>
                  ))}
                </div>
                {countMap[dev.developer_id] > 0 && (
                  <p className="text-white/20 text-xs mt-3">{countMap[dev.developer_id]} proyectos publicados</p>
                )}
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-white/30">
            <p className="text-4xl mb-4">👨‍💻</p>
            <p>Perfiles próximamente.</p>
          </div>
        )}
      </div>
    </div>
  )
}
