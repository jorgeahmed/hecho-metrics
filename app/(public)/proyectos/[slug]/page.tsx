import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import Link from 'next/link'
import type { Metadata } from 'next'

interface PSIScores { performance: number; seo: number; accessibility: number; best_practices: number }
interface Props     { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug }  = await params
  const supabase  = await createServiceClient()
  const { data }  = await supabase
    .from('portfolio_projects')
    .select('title, blog_excerpt, meta_description')
    .eq('slug', slug)
    .eq('is_public', true)
    .maybeSingle()

  if (!data) return { title: 'Proyecto — Echo Metrics' }
  return {
    title:       `${data.title} — Echo Metrics`,
    description: data.meta_description ?? data.blog_excerpt ?? data.title,
  }
}

function ScoreCard({ label, before, after }: { label: string; before: number; after: number }) {
  const diff = after - before
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-center">
      <p className="text-white/40 text-xs mb-1">{label}</p>
      <div className="flex items-center justify-center gap-3">
        <span className="text-white/30 text-lg">{before}</span>
        <span className="text-white/20 text-sm">→</span>
        <span className="text-white font-black text-2xl">{after}</span>
      </div>
      <p className={`text-sm font-bold mt-1 ${diff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
        {diff >= 0 ? '+' : ''}{diff} pts
      </p>
      {/* Mini progress */}
      <div className="mt-2 w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className={`h-full rounded-full transition-all ${after >= 90 ? 'bg-green-400' : after >= 50 ? 'bg-amber-400' : 'bg-red-400'}`}
          style={{ width: `${after}%` }} />
      </div>
    </div>
  )
}

export default async function ProjectPage({ params }: Props) {
  const { slug }  = await params
  const supabase  = await createServiceClient()

  const { data: project } = await supabase
    .from('portfolio_projects')
    .select(`
      *,
      developer:developer_id (
        developer_profiles ( slug, display_name, avatar_url, tagline )
      )
    `)
    .eq('slug', slug)
    .eq('is_public', true)
    .maybeSingle()

  if (!project) notFound()

  const mb = project.metrics_before as PSIScores | null
  const ma = project.metrics_after  as PSIScores | null
  const hasMetrics = mb && ma
  const dev = (project.developer as { developer_profiles: { slug: string; display_name: string | null; avatar_url: string | null; tagline: string | null }[] } | null)?.developer_profiles?.[0]

  const jsonLd = {
    '@context':      'https://schema.org',
    '@type':         'Article',
    headline:        project.title,
    description:     project.blog_excerpt ?? project.description,
    author:          dev ? { '@type': 'Person', name: dev.display_name, url: `https://echometrics.com/devs/${dev.slug}` } : undefined,
    publisher:       { '@type': 'Organization', name: 'Echo Metrics', url: 'https://echometrics.com' },
    datePublished:   project.blog_published_at ?? project.created_at,
    dateModified:    project.updated_at,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-screen bg-[#0d0d1a] text-white">
        {/* Nav */}
        <nav className="border-b border-white/8 px-4 py-4">
          <div className="max-w-3xl mx-auto flex items-center gap-3 text-sm">
            <Link href="/" className="text-lg font-black">Echo<span className="text-[#6c63ff]">Metrics</span></Link>
            <span className="text-white/20">/</span>
            <Link href="/proyectos" className="text-white/40 hover:text-white/70">Proyectos</Link>
            <span className="text-white/20">/</span>
            <span className="text-white/50 truncate">{project.title}</span>
          </div>
        </nav>

        <article className="max-w-3xl mx-auto px-4 py-12 space-y-10">
          {/* Header */}
          <header>
            {project.project_type && (
              <span className="text-xs text-[#6c63ff] bg-[#6c63ff]/15 border border-[#6c63ff]/20 px-3 py-1 rounded-full">
                {project.project_type === 'seo' ? 'SEO Técnico' : project.project_type === 'web_dev' ? 'Desarrollo Web' : project.project_type}
              </span>
            )}
            <h1 className="text-3xl sm:text-4xl font-black mt-3 leading-tight">
              {project.blog_title ?? project.title}
            </h1>
            {project.blog_excerpt && (
              <p className="text-white/50 text-lg mt-3 leading-relaxed">{project.blog_excerpt}</p>
            )}
            <div className="flex items-center gap-4 mt-4 flex-wrap text-white/30 text-sm">
              {project.client_industry && <span>🏢 {project.client_industry}</span>}
              {project.domain && <span>🌐 {project.domain}</span>}
              <span>📅 {new Date(project.created_at).toLocaleDateString('es-MX', { year: 'numeric', month: 'long' })}</span>
            </div>
          </header>

          {/* Dev author */}
          {dev && (
            <div className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3">
              {dev.avatar_url ? (
                <img src={dev.avatar_url} alt="" className="w-10 h-10 rounded-full object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#6c63ff]/20 flex items-center justify-center">👨‍💻</div>
              )}
              <div>
                <p className="text-white/70 text-sm font-medium">{dev.display_name}</p>
                <p className="text-white/30 text-xs">{dev.tagline}</p>
              </div>
              <Link href={`/devs/${dev.slug}`} className="ml-auto text-[#6c63ff] text-xs hover:underline">Ver perfil →</Link>
            </div>
          )}

          {/* Metrics before/after */}
          {hasMetrics && (
            <section>
              <h2 className="text-white font-bold text-xl mb-4">Resultados Google PageSpeed</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <ScoreCard label="Performance"   before={mb.performance}   after={ma.performance} />
                <ScoreCard label="SEO"           before={mb.seo}           after={ma.seo} />
                <ScoreCard label="Accesibilidad" before={mb.accessibility} after={ma.accessibility} />
                <ScoreCard label="Best Practices" before={mb.best_practices} after={ma.best_practices} />
              </div>
            </section>
          )}

          {/* Description */}
          {project.description && (
            <section>
              <h2 className="text-white font-bold text-xl mb-3">Sobre el proyecto</h2>
              <p className="text-white/60 leading-relaxed">{project.description}</p>
            </section>
          )}

          {/* Blog content (AI - coming soon) */}
          {project.blog_content ? (
            <section className="prose prose-invert prose-sm max-w-none">
              <h2 className="text-white font-bold text-xl mb-3">Qué se hizo</h2>
              <div className="text-white/60 leading-relaxed whitespace-pre-wrap">{project.blog_content}</div>
            </section>
          ) : (
            <section className="rounded-2xl border border-dashed border-white/10 bg-white/[0.01] p-6 text-center">
              <p className="text-white/20 text-sm">Blog post con análisis completo — próximamente</p>
            </section>
          )}

          {/* Technologies */}
          {(project.technologies ?? []).length > 0 && (
            <section>
              <h2 className="text-white font-bold text-xl mb-3">Tecnologías utilizadas</h2>
              <div className="flex flex-wrap gap-2">
                {project.technologies!.map((t: string) => (
                  <span key={t} className="bg-white/5 border border-white/10 text-white/60 text-sm px-3 py-1.5 rounded-xl">{t}</span>
                ))}
              </div>
            </section>
          )}

          {/* Links */}
          {(project.live_url || project.repo_url) && (
            <div className="flex gap-3">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noreferrer"
                  className="flex-1 text-center bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-medium py-3 rounded-xl transition-colors text-sm">
                  🌐 Ver sitio en vivo
                </a>
              )}
              {project.repo_url && (
                <a href={project.repo_url} target="_blank" rel="noreferrer"
                  className="flex-1 text-center bg-white/8 hover:bg-white/12 text-white/70 font-medium py-3 rounded-xl transition-colors text-sm">
                  🐙 Ver código
                </a>
              )}
            </div>
          )}

          {/* CTA */}
          <div className="rounded-2xl border border-[#6c63ff]/20 bg-[#6c63ff]/5 p-8 text-center">
            <h3 className="text-white font-bold text-xl mb-2">¿Tu sitio necesita una mejora así?</h3>
            <p className="text-white/50 text-sm mb-4">Auditoría gratuita en menos de 60 segundos.</p>
            <Link href="/" className="inline-block bg-[#6c63ff] hover:bg-[#5a54e6] text-white font-bold px-6 py-3 rounded-xl transition-colors">
              Auditar gratis →
            </Link>
          </div>
        </article>
      </div>
    </>
  )
}
