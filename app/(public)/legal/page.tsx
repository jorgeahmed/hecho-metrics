import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Documentos Legales — Echo Metrics',
  description: 'Aviso de privacidad, términos y condiciones, política de cookies y demás documentos legales de Echo Metrics.',
}

const DOCS = [
  {
    href:        '/legal/privacidad',
    icon:        '🔒',
    title:       'Aviso de Privacidad',
    description: 'Cómo recopilamos, usamos y protegemos tus datos personales conforme a la LFPDPPP. Incluye derechos ARCO.',
    badge:       'LFPDPPP',
  },
  {
    href:        '/legal/terminos',
    icon:        '📋',
    title:       'Términos y Condiciones',
    description: 'Condiciones de uso de la plataforma, proceso de contratación, garantías, pagos y ley aplicable para clientes.',
    badge:       'Clientes',
  },
  {
    href:        '/legal/terminos-dev',
    icon:        '👨‍💻',
    title:       'Contrato Freelancer',
    description: 'Contrato de prestación de servicios para desarrolladores y especialistas. Incluye modelo de pago y documentación fiscal requerida.',
    badge:       'Freelancers',
  },
  {
    href:        '/legal/reembolsos',
    icon:        '💳',
    title:       'Política de Reembolsos',
    description: 'Condiciones para cancelaciones y reembolsos según el estado del proyecto.',
    badge:       '',
  },
  {
    href:        '/legal/cookies',
    icon:        '🍪',
    title:       'Política de Cookies',
    description: 'Qué cookies utilizamos, para qué y cómo controlarlas desde tu navegador.',
    badge:       '',
  },
]

export default function LegalIndexPage() {
  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="mb-10">
          <Link href="/" className="text-[#6c63ff] text-sm hover:underline">← Volver al inicio</Link>
          <h1 className="text-3xl font-black mt-4">Centro Legal</h1>
          <p className="text-white/50 mt-2">
            Todos los documentos legales de Echo Metrics. Última revisión: mayo 2026.
          </p>
        </div>

        <div className="space-y-4">
          {DOCS.map(doc => (
            <Link key={doc.href} href={doc.href}
              className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.06] hover:border-[#6c63ff]/30 p-5 transition-all group">
              <span className="text-2xl mt-0.5">{doc.icon}</span>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-white font-semibold group-hover:text-[#a5b4fc] transition-colors">{doc.title}</h2>
                  {doc.badge && (
                    <span className="text-[10px] text-[#6c63ff] bg-[#6c63ff]/15 border border-[#6c63ff]/20 px-2 py-0.5 rounded-full">{doc.badge}</span>
                  )}
                </div>
                <p className="text-white/40 text-sm mt-1">{doc.description}</p>
              </div>
              <span className="text-white/20 group-hover:text-[#6c63ff] text-lg transition-colors">→</span>
            </Link>
          ))}
        </div>

        <p className="text-white/20 text-xs mt-10 text-center">
          ¿Tienes preguntas legales?{' '}
          <a href="mailto:privacidad@echometrics.com" className="text-[#6c63ff] hover:underline">privacidad@echometrics.com</a>
        </p>
      </div>
    </div>
  )
}
