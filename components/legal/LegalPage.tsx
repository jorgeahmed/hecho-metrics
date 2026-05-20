import Link from 'next/link'

interface Section {
  id:       string
  title:    string
  content:  React.ReactNode
}

export default function LegalPage({
  title,
  subtitle,
  lastUpdated,
  sections,
}: {
  title:       string
  subtitle?:   string
  lastUpdated: string
  sections:    Section[]
}) {
  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-3xl mx-auto px-4 py-16 pb-24">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-white/30 mb-8">
          <Link href="/" className="hover:text-white/60 transition-colors">Inicio</Link>
          <span>/</span>
          <span className="text-white/50">{title}</span>
        </div>

        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-black text-white">{title}</h1>
          {subtitle && <p className="text-white/50 mt-2 text-lg">{subtitle}</p>}
          <p className="text-white/30 text-sm mt-3">Última actualización: {lastUpdated}</p>
        </div>

        {/* Table of contents */}
        <nav className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 mb-10">
          <p className="text-white/40 text-xs font-bold uppercase tracking-widest mb-3">Contenido</p>
          <ol className="space-y-1.5">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-white/50 hover:text-[#a5b4fc] text-sm transition-colors flex gap-2">
                  <span className="text-white/20">{i + 1}.</span>
                  {s.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {/* Sections */}
        <div className="space-y-12">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} className="scroll-mt-8">
              <h2 className="text-white font-bold text-xl mb-4 flex items-start gap-3">
                <span className="text-[#6c63ff] font-mono text-sm mt-1 flex-shrink-0">{String(i + 1).padStart(2, '0')}</span>
                {s.title}
              </h2>
              <div className="text-white/60 leading-relaxed space-y-3 text-sm">{s.content}</div>
            </section>
          ))}
        </div>

        {/* Footer nav */}
        <div className="mt-16 pt-8 border-t border-white/8">
          <p className="text-white/30 text-xs mb-3">Otros documentos legales:</p>
          <div className="flex flex-wrap gap-3 text-xs">
            {[
              { href: '/legal/privacidad',   label: 'Aviso de Privacidad' },
              { href: '/legal/terminos',      label: 'Términos y Condiciones' },
              { href: '/legal/terminos-dev',  label: 'Contrato Freelancer' },
              { href: '/legal/cookies',       label: 'Política de Cookies' },
              { href: '/legal/reembolsos',    label: 'Política de Reembolsos' },
            ].map(l => (
              <Link key={l.href} href={l.href} className="text-white/40 hover:text-[#a5b4fc] transition-colors">{l.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
