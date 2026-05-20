'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { AppUser } from '@/lib/app/session'

const NAV = [
  { href: '/app/dashboard', label: 'Dashboard', icon: '🏠' },
  { href: '/app/leads',     label: 'Leads',     icon: '🎯' },
  { href: '/app/deals',     label: 'Deals',     icon: '💼' },
  { href: '/app/projects',  label: 'Proyectos', icon: '🗂️' },
  { href: '/app/tasks',     label: 'Tareas',    icon: '📋' },
  { href: '/app/devs',      label: 'Devs',      icon: '👨‍💻' },
  { href: '/app/finanzas',  label: 'Finanzas',  icon: '💸' },
]

export default function AppNav({ user }: { user: AppUser }) {
  const pathname = usePathname()

  const roleColor: Record<string, string> = {
    admin:      'text-[#6c63ff]',
    sales:      'text-blue-400',
    ops:        'text-green-400',
    accountant: 'text-amber-400',
  }

  return (
    <nav className="border-b border-white/8 bg-[#0d0d1a]/90 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center gap-6">

        {/* Logo */}
        <Link href="/app/dashboard" className="text-lg font-black flex-shrink-0 mr-2">
          Echo<span className="text-[#6c63ff]">Metrics</span>
          <span className="text-white/20 font-normal text-xs ml-2">app</span>
        </Link>

        {/* Nav */}
        <div className="flex items-center gap-1 flex-1">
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

        {/* User + logout */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="text-right hidden sm:block">
            <p className="text-white/70 text-xs font-medium leading-tight">{user.full_name}</p>
            <p className={`text-[10px] font-bold uppercase ${roleColor[user.role] ?? 'text-white/30'}`}>
              {user.role}
            </p>
          </div>
          <form action="/api/app/auth/logout" method="POST">
            <button type="submit" className="text-white/30 hover:text-white/60 text-xs transition-colors px-2 py-1 rounded-lg hover:bg-white/5">
              Salir
            </button>
          </form>
        </div>
      </div>
    </nav>
  )
}
