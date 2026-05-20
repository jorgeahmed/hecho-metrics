// ============================================================
// HECHO METRICS — Stripe Webhook
// POST /api/webhooks/stripe
//
// Evento: checkout.session.completed
// Flujo automático al recibir pago:
//   1. Marcar deal como ganado
//   2. Crear proyecto y tareas desde templates
//   3. Crear carpeta en Google Drive (opcional — si está configurado)
//   4. Notificar al equipo por Telegram
//   5. Notificar al CLIENTE por Telegram (bienvenida al proyecto)
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'
import { stripe } from '@/lib/stripe/client'
import { telegram } from '@/lib/telegram/bot'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig  = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid signature'
    return NextResponse.json({ error: msg }, { status: 400 })
  }

  // Solo procesar pagos completados
  if (event.type !== 'checkout.session.completed') {
    return NextResponse.json({ received: true })
  }

  const session = event.data.object as Stripe.Checkout.Session
  const dealId  = session.metadata?.deal_id
  if (!dealId) return NextResponse.json({ received: true })

  const supabase = await createServiceClient()

  // ── 1. Cargar deal ────────────────────────────────────────────
  const { data: deal } = await supabase
    .from('deals')
    .select(`
      id, title, value_usd, stage, client_id,
      client:client_id (
        id, company_name, contact_name, email,
        gdrive_folder_id, portal_token, telegram_chat_id
      ),
      services:deal_services (
        quantity, price_usd,
        service:service_id ( id, name_es, billing )
      )
    `)
    .eq('id', dealId)
    .single()

  if (!deal) return NextResponse.json({ error: 'Deal not found' }, { status: 404 })
  if (deal.stage === 'won') return NextResponse.json({ already: true }) // idempotente

  const client   = (deal.client as unknown) as {
    id: string; company_name: string; contact_name: string; email: string
    gdrive_folder_id: string | null; portal_token: string; telegram_chat_id: number | null
  }
  const services = ((deal.services as unknown) as {
    quantity: number; price_usd: number
    service: { id: string; name_es: string; billing: string } | null
  }[]) ?? []

  // ── 2. Marcar deal como ganado ────────────────────────────────
  await supabase.from('deals').update({
    stage:              'won',
    won_at:             new Date().toISOString(),
    stripe_payment_id:  session.payment_intent as string ?? session.id,
  }).eq('id', dealId)

  // ── 3. Google Drive (opcional) ───────────────────────────────
  let driveFolderId:  string | null = client.gdrive_folder_id
  let driveFolderUrl: string | null = null

  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON && process.env.GOOGLE_SERVICE_ACCOUNT_JSON !== '{}') {
    try {
      const { createClientFolder, createProjectFolder } = await import('@/lib/google/drive')
      if (!driveFolderId) {
        const clientFolder = await createClientFolder(client.company_name)
        driveFolderId  = clientFolder.id
        driveFolderUrl = clientFolder.url
        await supabase.from('clients').update({
          gdrive_folder_id:  driveFolderId,
          gdrive_folder_url: driveFolderUrl,
        }).eq('id', client.id)
      }
      const projectFolder = await createProjectFolder(deal.title, driveFolderId!)
      driveFolderId  = projectFolder.id
      driveFolderUrl = projectFolder.url
    } catch (driveErr) {
      console.warn('Google Drive no disponible:', driveErr)
    }
  }

  // ── 4. Crear proyecto ─────────────────────────────────────────
  const totalOneTime  = services.filter(s => s.service?.billing === 'one_time').reduce((a, s) => a + s.price_usd * s.quantity, 0)
  const totalRetainer = services.filter(s => s.service?.billing === 'monthly_retainer').reduce((a, s) => a + s.price_usd * s.quantity, 0)

  const { data: project } = await supabase.from('projects').insert({
    deal_id:           dealId,
    client_id:         client.id,
    name:              `${client.company_name} — ${deal.title}`,
    status:            'active',
    start_date:        new Date().toISOString().split('T')[0],
    one_time_value:    totalOneTime  || null,
    monthly_value:     totalRetainer || null,
    gdrive_folder_id:  driveFolderId,
    gdrive_folder_url: driveFolderUrl,
  }).select('id').single()

  // ── 5. Crear tareas desde templates ──────────────────────────
  const serviceIds = services.map(s => s.service?.id).filter(Boolean) as string[]
  let tasksCreated = 0

  if (project && serviceIds.length) {
    const { data: templates } = await supabase
      .from('task_templates')
      .select('service_id, title, description, estimated_hours, sort_order')
      .in('service_id', serviceIds)
      .order('sort_order')

    if (templates?.length) {
      // Calcular payout por tarea
      const serviceMap = Object.fromEntries(services.map(s => [s.service?.id, s]))
      const taskRows = templates.map(t => {
        const ds    = serviceMap[t.service_id]
        const price = ds ? ds.price_usd / (templates.filter(tt => tt.service_id === t.service_id).length) : 0
        const pay   = Math.round(((price - (price*0.029+0.30) - 15) * 0.70) * 100) / 100
        return {
          project_id:        project.id,
          title:             `${t.title} — ${client.email.split('@')[1]?.split('.')[0] ?? 'cliente'}`,
          description:       t.description,
          estimated_hours:   t.estimated_hours,
          status:            'backlog' as const,
          sort_order:        t.sort_order,
          project_price_usd: price,
          pay_usd:           pay,
        }
      })
      await supabase.from('tasks').insert(taskRows)
      tasksCreated = taskRows.length
    }
  }

  // ── 6. Notificaciones Telegram ────────────────────────────────
  const baseUrl    = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
  const portalUrl  = `${baseUrl}/portal?token=${client.portal_token}`
  const serviceNames = services.map(s => s.service?.name_es ?? '—')

  // Equipo
  const teamIds = [
    process.env.TELEGRAM_ADMIN_CHAT_ID,
    process.env.TELEGRAM_JORGE_CHAT_ID,
  ].filter((v): v is string => !!v && v !== 'xxxx')

  await Promise.all(teamIds.map(id =>
    telegram.dealWon(id, { client: client.company_name, value: deal.value_usd, services: serviceNames })
      .catch(() => {})
  ))

  // Cliente — bienvenida al proyecto (si tiene Telegram vinculado)
  if (client.telegram_chat_id && project) {
    await telegram.clientWelcome(String(client.telegram_chat_id), {
      contactName:  client.contact_name,
      companyName:  client.company_name,
      projectName:  `${client.company_name} — ${deal.title}`,
      totalTasks:   tasksCreated,
      doneTasks:    0,
      portalUrl,
    }).catch(() => {})
  }

  return NextResponse.json({ success: true, project_id: project?.id, tasks_created: tasksCreated })
}
