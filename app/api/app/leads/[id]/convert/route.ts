// POST /api/app/leads/[id]/convert
// Convierte un lead en cliente + deal en una sola operación
// Body: { service_ids: string[] }  ← servicios seleccionados del catálogo

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: leadId } = await params
  const { service_ids } = await req.json()

  if (!service_ids?.length) {
    return NextResponse.json({ error: 'Selecciona al menos un servicio' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  // Cargar lead
  const { data: lead } = await supabase
    .from('leads')
    .select('id, name, email, phone, website_url')
    .eq('id', leadId)
    .single()

  if (!lead) return NextResponse.json({ error: 'Lead no encontrado' }, { status: 404 })

  // Cargar servicios seleccionados
  const { data: services } = await supabase
    .from('service_catalog')
    .select('id, name_es, price_usd, billing')
    .in('id', service_ids)
    .eq('is_active', true)

  if (!services?.length) return NextResponse.json({ error: 'Servicios inválidos' }, { status: 400 })

  // 1. Crear cliente
  const domain   = lead.website_url?.replace(/^https?:\/\//, '').split('/')[0] ?? ''
  const nameParts = lead.name.trim().split(' ')
  const { data: client } = await supabase
    .from('clients')
    .insert({
      company_name:  domain || lead.name,
      contact_name:  lead.name,
      email:         lead.email,
      phone:         lead.phone,
      website_url:   lead.website_url,
      country:       'US',
      created_by:    appUser.id,
    })
    .select('id, portal_token')
    .single()

  if (!client) return NextResponse.json({ error: 'Error creando cliente' }, { status: 500 })

  // 2. Calcular total del deal
  const totalUsd = services.reduce((sum, s) => sum + s.price_usd, 0)

  // 3. Crear deal
  const { data: deal } = await supabase
    .from('deals')
    .insert({
      client_id:   client.id,
      assigned_to: appUser.id,
      title:       services.map(s => s.name_es).join(' + '),
      value_usd:   totalUsd,
      stage:       'new_lead',
    })
    .select('id')
    .single()

  if (!deal) return NextResponse.json({ error: 'Error creando deal' }, { status: 500 })

  // 4. Vincular servicios al deal
  await supabase.from('deal_services').insert(
    services.map(s => ({
      deal_id:    deal.id,
      service_id: s.id,
      quantity:   1,
      price_usd:  s.price_usd,
    }))
  )

  // 5. Actualizar lead → converted
  await supabase.from('leads')
    .update({ status: 'qualified', converted_to: client.id })
    .eq('id', leadId)

  const baseUrl   = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
  const portalUrl = `${baseUrl}/portal?token=${client.portal_token}`

  return NextResponse.json({
    success:    true,
    client_id:  client.id,
    deal_id:    deal.id,
    portal_url: portalUrl,
    total_usd:  totalUsd,
  })
}
