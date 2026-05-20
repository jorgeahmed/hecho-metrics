import type { Metadata } from 'next'
import PublicNav from '@/components/landing/PublicNav'

export const metadata: Metadata = {
  title: 'Echo Metrics — Marketing Digital para Restaurantes y Negocios Locales',
  description: 'Auditoría SEO gratuita, desarrollo web y presencia local para negocios que quieren crecer en Google. Precios fijos, resultados medibles.',
  openGraph: {
    title: 'Echo Metrics — Marketing Digital',
    description: 'Descubre qué está frenando a tu negocio en Google. Auditoría gratuita en segundos.',
    type: 'website',
  },
}

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#0a0a12] text-white">
      <PublicNav />
      <main className="pt-[60px]">{children}</main>
    </div>
  )
}
