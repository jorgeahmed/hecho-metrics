import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'

interface Props { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug }  = await params
  const supabase  = await createServiceClient()
  const { data }  = await supabase
    .from('developer_profiles')
    .select('display_name, tagline, bio, avatar_url')
    .eq('slug', slug)
    .eq('is_public', true)
    .maybeSingle()

  if (!data) return { title: 'Desarrollador — Echo Metrics' }

  return {
    title:       `${data.display_name ?? slug} — Echo Metrics`,
    description: data.bio ?? data.tagline ?? `Perfil de ${data.display_name} en Echo Metrics.`,
    openGraph: {
      title:  `${data.display_name ?? slug} — Echo Metrics`,
      description: data.bio ?? data.tagline ?? '',
      images: data.avatar_url ? [data.avatar_url] : [],
    },
  }
}

export default async function DevPortfolioPage({ params }: Props) {
  const { slug }  = await params
  const supabase  = await createServiceClient()

  const { data: profile } = await supabase
    .from('developer_profiles')
    .select('*')
    .eq('slug', slug)
    .eq('is_public', true)
    .maybeSingle()

  if (!profile) notFound()

  const { data: projects } = await supabase
    .from('portfolio_projects')
    .select('*')
    .eq('developer_id', profile.developer_id)
    .eq('is_public', true)
    .order('is_featured', { ascending: false })
    .order('sort_order')

  const githubData  = profile.github_data  as { profile: { public_repos: number; followers: number }; repos: { name: string; description: string | null; html_url: string; language: string | null; stargazers_count: number; topics: string[] }[]; languages: Record<string, number> } | null
  const gitlabData  = profile.gitlab_data  as { projects: { name: string; description: string | null; web_url: string; star_count: number }[] } | null

  // JSON-LD structured data para Google
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type':    'Person',
    name:       profile.display_name ?? slug,
    description: profile.bio,
    image:      profile.avatar_url,
    url:        `https://echometrics.com/devs/${slug}`,
    sameAs:     [
      profile.github_username  ? `https://github.com/${profile.github_username}` : null,
      profile.gitlab_username  ? `https://gitlab.com/${profile.gitlab_username}` : null,
      profile.linkedin_url,
    ].filter(Boolean),
    knowsAbout: profile.skills ?? [],
    worksFor:   { '@type': 'Organization', name: 'Echo Metrics', url: 'https://echometrics.com' },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-screen bg-[#0d0d1a] text-white">
        {/* Nav */}
        <nav className="border-b border-white/8 px-4 py-4">
          <div className="max-w-4xl mx-auto flex items-center gap-3">
            <Link href="/" className="text-lg font-black">
              Echo<span className="text-[#6c63ff]">Metrics</span>
            </Link>
            <span className="text-white/20">/</span>
            <Link href="/devs" className="text-white/40 text-sm hover:text-white/70">Equipo</Link>
            <span className="text-white/20">/</span>
            <span className="text-white/60 text-sm">{profile.display_name ?? slug}</span>
          </div>
        </nav>

        <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">

          {/* Hero */}
          <div className="flex items-start gap-6">
            {profile.avatar_url ? (
              <img src={profile.avatar_url} alt={profile.display_name ?? ''} className="w-24 h-24 rounded-2xl object-cover border border-white/10 flex-shrink-0" />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-[#6c63ff]/20 flex items-center justify-center text-4xl flex-shrink-0">👨‍💻</div>
            )}
            <div className="flex-1">
              <h1 className="text-3xl font-black text-white">{profile.display_name ?? slug}</h1>
              {profile.tagline   && <p className="text-[#a5b4fc] font-medium mt-1">{profile.tagline}</p>}
              {profile.location  && <p className="text-white/40 text-sm mt-1">📍 {profile.location}</p>}
              {profile.bio       && <p className="text-white/60 text-sm mt-3 max-w-xl leading-relaxed">{profile.bio}</p>}

              {/* Social links */}
              <div className="flex items-center gap-3 mt-4 flex-wrap">
                {profile.github_username  && <a href={`https://github.com/${profile.github_username}`}  target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">🐙 GitHub</a>}
                {profile.gitlab_username  && <a href={`https://gitlab.com/${profile.gitlab_username}`}  target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">🦊 GitLab</a>}
                {profile.linkedin_url     && <a href={profile.linkedin_url} target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">💼 LinkedIn</a>}
                {profile.behance_url      && <a href={profile.behance_url}  target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">🎨 Behance</a>}
                {profile.dribbble_url     && <a href={profile.dribbble_url} target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">🏀 Dribbble</a>}
                {profile.website_url      && <a href={profile.website_url}  target="_blank" rel="noreferrer" className="text-white/40 hover:text-white text-sm transition-colors">🌐 Web</a>}
              </div>
            </div>
          </div>

          {/* Skills */}
          {(profile.skills ?? []).length > 0 && (
            <section>
              <h2 className="text-white font-bold text-lg mb-3">Habilidades</h2>
              <div className="flex flex-wrap gap-2">
                {(profile.skills ?? []).map((s: string) => (
                  <span key={s} className="bg-[#6c63ff]/15 text-[#a5b4fc] border border-[#6c63ff]/20 text-sm px-3 py-1 rounded-full">{s}</span>
                ))}
              </div>
            </section>
          )}

          {/* GitHub stats + repos */}
          {githubData && (
            <section>
              <h2 className="text-white font-bold text-lg mb-4">
                🐙 GitHub — {githubData.profile.public_repos} repos · {githubData.profile.followers} seguidores
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {githubData.repos.slice(0, 6).map(repo => (
                  <a key={repo.name} href={repo.html_url} target="_blank" rel="noreferrer"
                    className="rounded-xl border border-white/8 bg-white/[0.02] hover:border-white/20 p-4 transition-all group">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-white/80 text-sm font-medium group-hover:text-[#a5b4fc] transition-colors truncate">{repo.name}</p>
                      <span className="text-white/30 text-xs flex-shrink-0 ml-2">⭐ {repo.stargazers_count}</span>
                    </div>
                    {repo.description && <p className="text-white/40 text-xs line-clamp-1">{repo.description}</p>}
                    {repo.language    && <span className="text-[10px] bg-white/5 text-white/30 px-2 py-0.5 rounded-full mt-2 inline-block">{repo.language}</span>}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* GitLab projects */}
          {gitlabData && gitlabData.projects.length > 0 && (
            <section>
              <h2 className="text-white font-bold text-lg mb-4">🦊 GitLab</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {gitlabData.projects.slice(0, 4).map(proj => (
                  <a key={proj.name} href={proj.web_url} target="_blank" rel="noreferrer"
                    className="rounded-xl border border-white/8 bg-white/[0.02] hover:border-white/20 p-4 transition-all">
                    <p className="text-white/80 text-sm font-medium">{proj.name}</p>
                    {proj.description && <p className="text-white/40 text-xs mt-1 line-clamp-1">{proj.description}</p>}
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* Portfolio projects */}
          {(projects ?? []).length > 0 && (
            <section>
              <h2 className="text-white font-bold text-lg mb-4">Proyectos con Echo Metrics</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {projects!.map(project => {
                  const mb = project.metrics_before as { performance: number; seo: number; accessibility: number; best_practices: number } | null
                  const ma = project.metrics_after  as { performance: number; seo: number; accessibility: number; best_practices: number } | null
                  return (
                    <Link key={project.id} href={`/proyectos/${project.slug}`}
                      className="group rounded-2xl border border-white/10 hover:border-[#6c63ff]/30 bg-white/[0.02] hover:bg-white/[0.05] p-5 transition-all">
                      {project.is_featured && (
                        <span className="text-xs text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded-full mb-2 inline-block">★ Destacado</span>
                      )}
                      <h3 className="text-white font-semibold group-hover:text-[#a5b4fc] transition-colors">{project.title}</h3>
                      {project.description && <p className="text-white/40 text-xs mt-1 line-clamp-2">{project.description}</p>}

                      {mb && ma && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          {[['Perf', 'performance'], ['SEO', 'seo'], ['Acc', 'accessibility'], ['BP', 'best_practices']].map(([label, key]) => {
                            const k = key as keyof typeof mb
                            const diff = (ma[k] ?? 0) - (mb[k] ?? 0)
                            return (
                              <div key={key} className="text-center p-2 rounded-xl bg-white/5">
                                <p className="text-white/30 text-[10px]">{label}</p>
                                <p className="text-white font-bold text-sm">{ma[k]}</p>
                                <p className={`text-[10px] font-bold ${diff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                  {diff >= 0 ? '+' : ''}{diff}
                                </p>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      <div className="flex flex-wrap gap-1 mt-3">
                        {(project.technologies ?? []).slice(0, 3).map((t: string) => (
                          <span key={t} className="text-[10px] bg-white/5 text-white/30 px-2 py-0.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    </Link>
                  )
                })}
              </div>
            </section>
          )}

          {/* CTA */}
          <div className="rounded-2xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-8 text-center">
            <h3 className="text-white font-bold text-xl mb-2">¿Quieres trabajar con {profile.display_name?.split(' ')[0] ?? 'este desarrollador'}?</h3>
            <p className="text-white/50 text-sm mb-4">Agenda una auditoría gratuita de tu sitio web.</p>
            <Link href="/" className="inline-block bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-6 py-3 rounded-xl transition-colors">
              Auditar mi sitio gratis →
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
