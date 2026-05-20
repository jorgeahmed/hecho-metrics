import ComoFuncionaClient from '@/components/como-funciona/ComoFuncionaClient'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cómo Funciona — Echo Metrics',
  description: 'Descubre cómo Echo Metrics conecta negocios locales con especialistas digitales. Flujo transparente para clientes y desarrolladores.',
}

export default function ComoFuncionaPage() {
  return <ComoFuncionaClient />
}
