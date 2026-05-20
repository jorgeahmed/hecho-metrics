import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="border-t border-white/5 pt-12 pb-8 px-4">
      <div className="mx-auto max-w-5xl space-y-8">

        {/* Main row */}
        <div className="flex flex-col sm:flex-row items-start justify-between gap-6">
          <div>
            <p className="text-xl font-black">
              Echo<span className="text-[#6c63ff]">Metrics</span>
            </p>
            <p className="text-white/30 text-sm mt-1">
              Agencia de Marketing Digital & Tecnología
            </p>
            <div className="flex items-center gap-4 mt-3 text-sm text-white/40">
              <a
                href={process.env.NEXT_PUBLIC_TELEGRAM_CONTACT ?? 'https://t.me/EchoMx_Bot'}
                target="_blank" rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                Telegram
              </a>
              <a
                href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? 'ventas@echometrics.com'}`}
                className="hover:text-white transition-colors"
              >
                ventas@echometrics.com
              </a>
            </div>
          </div>

          {/* Legal links */}
          <div className="space-y-1">
            <p className="text-white/20 text-xs uppercase tracking-widest mb-2">Legal</p>
            {[
              { href: '/legal/privacidad',  label: 'Aviso de Privacidad' },
              { href: '/legal/terminos',    label: 'Términos y Condiciones' },
              { href: '/legal/terminos-dev',label: 'Contrato Freelancer' },
              { href: '/legal/reembolsos',  label: 'Política de Reembolsos' },
              { href: '/legal/cookies',     label: 'Política de Cookies' },
            ].map(l => (
              <Link key={l.href} href={l.href}
                className="block text-white/30 hover:text-white/60 text-xs transition-colors">
                {l.label}
              </Link>
            ))}
          </div>

          {/* Platform links */}
          <div className="space-y-1">
            <p className="text-white/20 text-xs uppercase tracking-widest mb-2">Plataforma</p>
            {[
              { href: '/devs',      label: 'Directorio de Devs' },
              { href: '/app/auth',  label: 'Acceso Equipo' },
              { href: '/dev/auth',  label: 'Portal Freelancer' },
            ].map(l => (
              <Link key={l.href} href={l.href}
                className="block text-white/30 hover:text-white/60 text-xs transition-colors">
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Bottom row */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-6 border-t border-white/5">
          <p className="text-white/20 text-xs">
            © {new Date().getFullYear()} Echo Metrics · Ciudad de México, México
          </p>
          <p className="text-white/15 text-xs">
            Al usar este sitio aceptas nuestros{' '}
            <Link href="/legal/terminos" className="text-white/30 hover:text-white/50 underline">Términos</Link>
            {' '}y{' '}
            <Link href="/legal/privacidad" className="text-white/30 hover:text-white/50 underline">Aviso de Privacidad</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
