'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
  { href: '/dev/dashboard',  label: 'Dashboard',  icon: '🏠' },
  { href: '/dev/ganancias',  label: 'Ganancias',  icon: '💰' },
  { href: '/dev/documentos', label: 'Documentos', icon: '📂' },
  { href: '/dev/perfil',     label: 'Perfil',     icon: '🌐' },
]

export default function DevNav() {
  const pathname = usePathname()

  return (
    <nav className="border-b border-white/8 bg-[#0d0d1a]/80 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">

        {/* Logo */}
        <Link href="/dev/dashboard" className="text-lg font-black flex-shrink-0">
          Echo<span className="text-[#6c63ff]">Metrics</span>
          <span className="text-white/20 font-normal text-xs ml-2">dev</span>
        </Link>

        {/* Nav items */}
        <div className="flex items-center gap-1">
          {NAV.map(item => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                pathname.startsWith(item.href)
                  ? 'bg-[#6c63ff]/15 text-[#a5b4fc]'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/5'
              }`}
            >
              <span>{item.icon}</span>
              <span className="hidden sm:inline">{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Logout */}
        <form action="/api/dev/auth/logout" method="POST">
          <button
            type="submit"
            className="text-white/30 hover:text-white/60 text-xs transition-colors px-2 py-1 rounded-lg hover:bg-white/5"
          >
            Salir
          </button>
        </form>
      </div>
    </nav>
  )
}
