'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV_LINKS = [
  { href: '/como-funciona', label: 'Cómo funciona' },
  { href: '/nosotros',      label: 'Nosotros'       },
  { href: '/desarrolladores', label: 'Desarrolladores' },
]

export default function PublicNav() {
  const pathname          = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
      scrolled
        ? 'bg-[#0a0a12]/90 backdrop-blur-xl border-b border-white/8 shadow-lg shadow-black/20'
        : 'bg-transparent border-b border-transparent'
    }`}>
      <div className="mx-auto max-w-6xl px-5 h-[60px] flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/" className="text-[18px] font-black tracking-tight flex-shrink-0 hover:opacity-80 transition-opacity">
          Echo<span className="text-[#6c63ff]">Metrics</span>
        </Link>

        {/* Links (centered, hidden mobile) */}
        <div className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
          {NAV_LINKS.map(l => (
            <Link key={l.href} href={l.href}
              className={`text-[13px] font-medium px-3.5 py-1.5 rounded-xl transition-all ${
                pathname === l.href
                  ? 'text-white bg-white/8'
                  : 'text-white/50 hover:text-white hover:bg-white/5'
              }`}>
              {l.label}
            </Link>
          ))}
        </div>

        {/* Right: CTA + ERP */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <a href="/#auditoria"
            className="hidden sm:inline-flex items-center text-[13px] font-semibold bg-[#6c63ff] hover:bg-[#5a54e6] text-white px-4 py-2 rounded-xl transition-colors">
            Auditoría gratis
          </a>
          <Link href="/app/auth"
            className="text-[12px] text-white/25 hover:text-white/60 px-3 py-2 rounded-xl hover:bg-white/5 transition-all">
            ERP →
          </Link>
        </div>
      </div>
    </nav>
  )
}
