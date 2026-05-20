// POST /api/app/deals/[id]/won
// Marca un deal como ganado y automáticamente:
//   1. Crea el proyecto
//   2. Crea las tareas desde task_templates del catálogo
//   3. Envía el link del portal al cliente por Telegram (si tiene chat_id)
//   4. Notifica al equipo

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: dealId } = await params
  const supabase = await createServiceClient()

  // Cargar deal con servicios y cliente
  const { data: deal } = await supabase
    .from('deals')
    .select(`
      id, title, value_usd, stage,
      client:client_id (
        id, company_name, contact_name, email, portal_token, website_url
      ),
      services:deal_services (
        id, quantity, price_usd,
        service:service_id (
          id, name_es, slug, billing
        )
      )
    `)
    .eq('id', dealId)
    .single()

  if (!deal) return NextResponse.json({ error: 'Deal no encontrado' }, { status: 404 })
  if (deal.stage === 'won') return NextResponse.json({ error: 'Ya está cerrado como ganado' }, { status: 400 })

  const client   = (deal.client as unknown) as { id: string; company_name: string; contact_name: string; email: string; portal_token: string; website_url: string | null }
  const services = ((deal.services as unknown) as { id: string; quantity: number; price_usd: number; service: { id: string; name_es: string; slug: string; billing: string } | null }[]) ?? []

  // 1. Actualizar deal → won
  await supabase.from('deals')
    .update({ stage: 'won', won_at: new Date().toISOString() })
    .eq('id', dealId)

  // 2. Crear proyecto
  const totalOneTime = services
    .filter(s => s.service?.billing === 'one_time')
    .reduce((sum, s) => sum + s.price_usd * s.quantity, 0)

  const totalRetainer = services
    .filter(s => s.service?.billing === 'monthly_retainer')
    .reduce((sum, s) => sum + s.price_usd * s.quantity, 0)

  const { data: project } = await supabase
    .from('projects')
    .insert({
      deal_id:        dealId,
      client_id:      client.id,
      name:           `${client.company_name} — ${deal.title}`,
      status:         'active',
      start_date:     new Date().toISOString().split('T')[0],
      one_time_value: totalOneTime || null,
      monthly_value:  totalRetainer || null,
      created_by:     appUser.id,
    })
    .select('id')
    .single()

  if (!project) return NextResponse.json({ error: 'Error creando proyecto' }, { status: 500 })

  // 3. Crear tareas desde task_templates para cada servicio
  const tasksCreated: string[] = []
  for (const ds of services) {
    if (!ds.service) continue

    const { data: templates } = await supabase
      .from('task_templates')
      .select('title, description, estimated_hours, sort_order')
      .eq('service_id', ds.service.id)
      .order('sort_order')

    if (!templates?.length) {
      // Si no hay templates → crear una tarea genérica
      const { data: task } = await supabase.from('tasks').insert({
        project_id:        project.id,
        title:             ds.service.name_es,
        status:            'backlog',
        estimated_hours:   8,
        project_price_usd: ds.price_usd,
        pay_usd:           Math.round(((ds.price_usd - (ds.price_usd*0.029+0.30) - 15) * 0.70) * 100) / 100,
        created_by:        appUser.id,
      }).select('id').single()
      if (task) tasksCreated.push(task.id)
      continue
    }

    // Distribuir el precio del servicio entre las tareas por peso de horas
    const totalHours = templates.reduce((s, t) => s + t.estimated_hours, 0)
    for (const tmpl of templates) {
      const taskPrice = totalHours > 0
        ? Math.round((ds.price_usd * tmpl.estimated_hours / totalHours) * 100) / 100
        : ds.price_usd / templates.length
      const devPay = Math.round(((taskPrice - (taskPrice*0.029+0.30) - 15) * 0.70) * 100) / 100

      const { data: task } = await supabase.from('tasks').insert({
        project_id:        project.id,
        title:             `${tmpl.title} — ${client.website_url ?? deal.title}`,
        description:       tmpl.description,
        status:            'backlog',
        estimated_hours:   tmpl.estimated_hours,
        sort_order:        tmpl.sort_order,
        project_price_usd: taskPrice,
        pay_usd:           devPay,
        created_by:        appUser.id,
      }).select('id').single()
      if (task) tasksCreated.push(task.id)
    }
  }

  // 4. Enviar portal link al cliente (si tiene Telegram vinculado — futuro)
  const baseUrl    = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
  const portalUrl  = `${baseUrl}/portal?token=${client.portal_token}`

  // Notificar al equipo
  const teamMsg = [
    `🏆 <b>Deal Cerrado — ${deal.stage !== 'won' ? 'GANADO' : ''}</b>`,
    ``,
    `🏢 ${client.company_name}`,
    `💵 $${deal.value_usd.toLocaleString('en-US')} USD`,
    `📋 ${tasksCreated.length} tareas creadas automáticamente`,
    `🌐 ${client.website_url ?? '—'}`,
    ``,
    `🔗 Portal cliente: ${portalUrl}`,
    ``,
    `Asigna un dev a cada tarea para publicarlas al grupo.`,
  ].join('\n')

  const notify = [process.env.TELEGRAM_JORGE_CHAT_ID, process.env.TELEGRAM_MARCO_CHAT_ID]
    .filter(v => v && v !== 'xxxx') as string[]
  await Promise.all(notify.map(id => sendDM(Number(id), teamMsg).catch(() => {})))

  return NextResponse.json({
    success:       true,
    project_id:    project.id,
    tasks_created: tasksCreated.length,
    portal_url:    portalUrl,
  })
}
