// ============================================================
// PORTAL DEL CLIENTE — acceso por token (sin contraseña)
// URL: /portal?token=xxx
// El token está en clients.portal_token (generado al crear el cliente)
// ============================================================

import { notFound } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import ClientPortalView from '@/components/portal/ClientPortalView'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mi Proyecto — Echo Metrics' }

interface Task {
  id: string
  title: string
  description: string | null
  status: string
  estimated_hours: number
  client_authorized_at: string | null
  paid_at: string | null
  pay_usd: number | null
  project_price_usd: number | null
  deliverables: { id: string; file_url: string; file_name: string; approved: boolean | null }[]
}

interface Project {
  id: string
  name: string
  status: string
  start_date: string
  tasks: Task[]
}

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>
}) {
  const { token } = await searchParams
  if (!token) notFound()

  const supabase = await createServiceClient()

  // Buscar cliente por portal_token
  const { data: client } = await supabase
    .from('clients')
    .select('id, company_name, contact_name, email, website_url')
    .eq('portal_token', token)
    .single()

  if (!client) notFound()

  // Cargar proyectos y tareas del cliente
  const { data: projects } = await supabase
    .from('projects')
    .select(`
      id, name, status, start_date,
      tasks (
        id, title, description, status, estimated_hours,
        client_authorized_at, paid_at, pay_usd, project_price_usd,
        deliverables ( id, file_url, file_name, approved )
      )
    `)
    .eq('client_id', client.id)
    .eq('status', 'active')
    .order('start_date', { ascending: false })

  return (
    <div className="min-h-screen bg-[#0d0d1a] text-white">
      <ClientPortalView
        client={client}
        projects={(projects ?? []) as unknown as Project[]}
        token={token}
      />
    </div>
  )
}
