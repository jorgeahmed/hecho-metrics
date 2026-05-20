import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { getDevSession } from '@/lib/dev/session'
import DevNav from '@/components/dev/DevNav'

export const metadata: Metadata = {
  title: 'Portal Dev — Echo Metrics',
  description: 'Portal de desarrolladores Echo Metrics',
}

export default async function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <DevNav />
      <main className="max-w-5xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  )
}
