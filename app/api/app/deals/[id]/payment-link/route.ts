// POST /api/app/deals/[id]/payment-link
// Genera un Stripe Payment Link para el deal y lo guarda en DB
// Opcionalmente envía el link al cliente por Telegram si tiene chat_id vinculado

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { createPaymentLink, createOrGetCustomer } from '@/lib/stripe/client'
import { sendDM } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: dealId } = await params
  const { send_to_client = false } = await req.json().catch(() => ({}))

  const supabase = await createServiceClient()

  // Cargar deal con cliente y servicios
  const { data: deal } = await supabase
    .from('deals')
    .select(`
      id, title, value_usd, stage, stripe_payment_link,
      client:client_id ( id, company_name, contact_name, email, telegram_chat_id ),
      services:deal_services (
        quantity, price_usd,
        service:service_id ( name_es, billing )
      )
    `)
    .eq('id', dealId)
    .single()

  if (!deal) return NextResponse.json({ error: 'Deal no encontrado' }, { status: 404 })
  if (deal.stage === 'won' || deal.stage === 'lost') {
    return NextResponse.json({ error: 'El deal ya está cerrado' }, { status: 400 })
  }

  // Si ya tiene link, devolvemos el existente
  if (deal.stripe_payment_link) {
    return NextResponse.json({ payment_url: deal.stripe_payment_link, existing: true })
  }

  const client   = (deal.client as unknown) as { id: string; company_name: string; contact_name: string; email: string; telegram_chat_id: number | null }
  const services = ((deal.services as unknown) as { quantity: number; price_usd: number; service: { name_es: string; billing: string } | null }[]) ?? []

  // Crear o recuperar customer en Stripe
  let customerId: string | undefined
  try {
    customerId = await createOrGetCustomer({ email: client.email, name: client.contact_name })
    await supabase.from('clients').update({ stripe_customer: customerId }).eq('id', client.id)
  } catch { /* Stripe no disponible aún */ }

  // Generar el payment link
  const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

  let paymentUrl: string
  try {
    paymentUrl = await createPaymentLink({
      clientName:  client.contact_name,
      clientEmail: client.email,
      services:    services.map(s => ({
        name:      s.service?.name_es ?? 'Servicio',
        price_usd: s.price_usd,
        quantity:  s.quantity,
      })),
      dealId,
      successUrl: `${baseUrl}/gracias?deal=${dealId}`,
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Error Stripe'
    return NextResponse.json({ error: `No se pudo generar el link: ${msg}` }, { status: 500 })
  }

  // Guardar en el deal
  await supabase.from('deals')
    .update({ stripe_payment_link: paymentUrl, stage: 'negotiation' })
    .eq('id', dealId)

  // Enviar al cliente por Telegram si lo pidieron y tiene chat_id
  let sent_to_telegram = false
  if (send_to_client && client.telegram_chat_id) {
    const svcList = services.map(s => `• ${s.service?.name_es ?? '—'}`).join('\n')
    await sendDM(client.telegram_chat_id,
      [
        `💳 <b>Link de pago — Echo Metrics</b>`,
        ``,
        `Hola <b>${client.contact_name}</b>!`,
        `Aquí está el link para proceder con el pago de tu proyecto:`,
        ``,
        `🏢 ${client.company_name}`,
        svcList,
        `💰 <b>Total: $${deal.value_usd.toLocaleString('en-US')} USD</b>`,
        ``,
        `🔐 Pago seguro vía Stripe (tarjeta de crédito/débito)`,
        ``,
        paymentUrl,
        ``,
        `Una vez completado el pago, tu proyecto inicia automáticamente. ¡Gracias!`,
      ].join('\n')
    ).then(() => { sent_to_telegram = true }).catch(() => {})
  }

  return NextResponse.json({
    success:           true,
    payment_url:       paymentUrl,
    sent_to_telegram,
    client_has_telegram: !!client.telegram_chat_id,
  })
}

// GET — obtener el link existente
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: dealId } = await params
  const supabase = await createServiceClient()

  const { data } = await supabase
    .from('deals')
    .select('stripe_payment_link, value_usd, stage')
    .eq('id', dealId)
    .single()

  return NextResponse.json({ payment_url: data?.stripe_payment_link ?? null, stage: data?.stage })
}
