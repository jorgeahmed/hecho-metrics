import { getAppUser } from '@/lib/app/session'
import AppNav from '@/components/app/AppNav'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'App — Echo Metrics' }

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getAppUser()

  // Sin usuario → solo renderiza el children (la página de auth)
  // El proxy ya redirige a /app/auth si no hay sesión en rutas protegidas
  if (!user) {
    return (
      <div className="min-h-screen bg-[#0d0d1a] text-white">
        {children}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <AppNav user={user} />
      <main className="max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
