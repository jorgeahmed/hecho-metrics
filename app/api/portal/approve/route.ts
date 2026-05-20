// POST /api/portal/approve
// El cliente autoriza un entregable desde su portal
// Body: { task_id, token }
// Efectos automáticos:
//   1. Marca client_authorized_at en la tarea
//   2. Notifica a Jorge + Selene por Telegram con monto y detalles
//   3. El dashboard lo muestra como "PAGAR AHORA" automáticamente

import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM, telegram } from '@/lib/telegram/bot'

export async function POST(req: NextRequest) {
  const { task_id, token } = await req.json()
  if (!task_id || !token) {
    return NextResponse.json({ error: 'task_id y token requeridos' }, { status: 400 })
  }

  const supabase = await createServiceClient()

  // Validar que el token pertenece al cliente dueño del proyecto
  const { data: client } = await supabase
    .from('clients')
    .select('id, company_name, contact_name')
    .eq('portal_token', token)
    .single()

  if (!client) return NextResponse.json({ error: 'Token inválido' }, { status: 403 })

  // Verificar que la tarea pertenece a un proyecto de este cliente
  const { data: task } = await supabase
    .from('tasks')
    .select(`
      id, title, pay_usd, project_price_usd, dev_app_id, client_authorized_at,
      project:project_id ( id, name, client_id )
    `)
    .eq('id', task_id)
    .single()

  const proj = task?.project as { client_id?: string; name?: string } | null
  if (!task || proj?.client_id !== client.id) {
    return NextResponse.json({ error: 'Tarea no encontrada' }, { status: 404 })
  }

  if (task.client_authorized_at) {
    return NextResponse.json({ already_authorized: true })
  }

  // 1. Marcar autorización del cliente
  const now = new Date().toISOString()
  await supabase
    .from('tasks')
    .update({ client_authorized_at: now })
    .eq('id', task_id)

  // 2. Obtener info del dev
  let devName = 'Dev'
  let devTelegram = ''
  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('name, telegram')
      .eq('id', task.dev_app_id)
      .single()
    if (dev) {
      devName     = dev.name
      devTelegram = dev.telegram ?? ''
    }
  }

  const payAmt  = task.pay_usd ?? 0
  const projAmt = task.project_price_usd ?? 0

  // 3. Notificar a Jorge (y Selene si está configurada)
  const notify = [
    process.env.TELEGRAM_JORGE_CHAT_ID,
    process.env.TELEGRAM_SELENE_CHAT_ID,
  ].filter(v => v && v !== 'xxxx') as string[]

  // Pagos > $1,000 USD requieren aprobación explícita con botones en Telegram
  const APPROVAL_THRESHOLD = 1000

  if (payAmt > APPROVAL_THRESHOLD) {
    await Promise.all(notify.map(id =>
      telegram.paymentApprovalRequest(id, {
        taskId:     task.id,
        taskTitle:  task.title,
        devName:    devTelegram ? `${devName} (${devTelegram})` : devName,
        payUsd:     payAmt,
        clientName: `${client.company_name} · ${client.contact_name}`,
      }).catch(() => {})
    ))
  } else {
    const msg = [
      `💳 <b>AUTORIZACIÓN CLIENTE — ENVIAR SPEI</b>`,
      ``,
      `🏢 ${client.company_name} (${client.contact_name})`,
      `📌 ${task.title}`,
      devTelegram
        ? `\n👨‍💻 Dev: ${devName} (${devTelegram})`
        : devName !== 'Dev' ? `\n👨‍💻 Dev: ${devName}` : '',
      ``,
      `💰 Monto a pagar al dev: <b>$${payAmt.toFixed(2)} USD</b>`,
      `📊 Precio del proyecto:  $${projAmt.toFixed(2)} USD`,
      ``,
      `⚡ El cliente autorizó ahora mismo.`,
      `Envía el SPEI y confirma en la app.`,
    ].filter(Boolean).join('\n')

    await Promise.all(notify.map(id => sendDM(Number(id), msg).catch(() => {})))
  }

  return NextResponse.json({ success: true })
}
