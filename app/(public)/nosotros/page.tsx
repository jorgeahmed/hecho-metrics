import NosotrosClient from '@/components/nosotros/NosotrosClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Nosotros — Echo Metrics | Marketing Digital para Negocios Latinos en EE.UU.',
  description: 'Somos un equipo de latinos que se dio cuenta de lo invisibles que son los negocios de nuestra comunidad en Google. Echo Metrics cierra esa brecha.',
}

export default function NosotrosPage() {
  return <NosotrosClient />
}
