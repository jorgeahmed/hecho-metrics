// ============================================================
// HECHO METRICS — Telegram Webhook
// POST /api/webhooks/telegram
//
// Registrar webhook (hacer cuando tengas dominio público):
//   curl -X POST "https://api.telegram.org/bot<TOKEN>/setWebhook" \
//        -d "url=https://TU_DOMINIO/api/webhooks/telegram"
//
// Flujos:
//   CLIENTE  → /start <reportId> → resumen + botones de planes
//   DEV      → /registrar        → vincula su Telegram al perfil
//   DEV      → callback claim_*  → tomar tarea del grupo
//   CLIENTE  → callback plan_*   → ver detalle de plan
//   CLIENTE  → callback confirm_*→ confirmar interés en plan
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import {
  telegram,
  answerCallbackQuery,
  editMessage,
  sendDM,
  PLANS,
  type PlanKey,
} from '@/lib/telegram/bot'
import {
  getMaxConcurrent,
  getCurrentTier,
  getSubscriptionPrice,
  getNextUnlock,
  TIERS,
} from '@/lib/developer/subscriptions'
import { createServiceClient } from '@/lib/supabase/server'
import { AuditScores, AuditIssue, RecommendedService } from '@/types'

interface TgUser        { id: number; first_name?: string; username?: string }
interface TgMessage     { message_id: number; from?: TgUser; chat: { id: number; type: string }; text?: string }
interface TgCallbackQuery {
  id: string
  from: TgUser
  message?: TgMessage
  chat_instance?: string
  data?: string
}
interface TgUpdate {
  update_id: number
  message?: TgMessage
  callback_query?: TgCallbackQuery
}

const BOT_TOKEN    = process.env.TELEGRAM_BOT_TOKEN!
const ADMIN_ID     = process.env.TELEGRAM_ADMIN_CHAT_ID ?? ''
const JORGE_ID     = process.env.TELEGRAM_JORGE_CHAT_ID ?? ''
const MARCO_ID     = process.env.TELEGRAM_MARCO_CHAT_ID ?? ''
const ELI_ID       = process.env.TELEGRAM_ELI_CHAT_ID   ?? ''
const DEV_GROUP_ID = process.env.TELEGRAM_DEV_GROUP_ID  ?? ''

export async function POST(req: NextRequest) {
  let update: TgUpdate
  try { update = await req.json() }
  catch { return NextResponse.json({ ok: false }, { status: 400 }) }

  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query)
    return NextResponse.json({ ok: true })
  }

  if (update.message?.text) {
    await handleMessage(update.message)
  }

  return NextResponse.json({ ok: true })
}

// ── Mensajes de texto ──────────────────────────────────────────
async function handleMessage(msg: TgMessage) {
  const chatId = String(msg.chat.id)
  const text   = msg.text?.trim() ?? ''
  const isPrivate = msg.chat.type === 'private'

  // Solo procesar mensajes privados (DMs) — ignorar mensajes del grupo
  // excepto comandos dirigidos al bot
  if (!isPrivate && !text.startsWith('/')) return

  if (text.startsWith('/start')) {
    const param = text.split(' ')[1]?.trim()
    if (param?.startsWith('c_')) {
      // Onboarding de cliente: /start c_PORTAL_TOKEN
      await handleClientOnboarding(chatId, param.slice(2), msg.from)
    } else if (param && !param.startsWith('demo-')) {
      await handleStartWithReport(chatId, param)
    } else {
      // Puede ser cliente ya vinculado o usuario nuevo
      await handleSmartStart(chatId, msg.from)
    }
    return
  }

  if (text === '/estado' || text === '/status') {
    await handleClientStatus(chatId, msg.from)
    return
  }

  if (text === '/registrar' || text === '/register') {
    await handleDevRegister(chatId, msg.from)
    return
  }

  if (text === '/acceder' || text === '/portal') {
    await handleDevAcceder(chatId, msg.from)
    return
  }

  if (text === '/planes') {
    await sendPlansMenu(chatId)
    return
  }

  if (text === '/ayuda' || text === '/help' || text === '/comandos') {
    await sendHelp(chatId, msg.from)
    return
  }

  // ── Comandos exclusivos del dev ──────────────────────────────
  const devOnlyCommands = ['/satanas', '/SATanas', '/tareas', '/ganancias', '/factura', '/perfil', '/soporte']
  if (devOnlyCommands.some(c => text.toLowerCase() === c.toLowerCase())) {
    await handleDevCommand(chatId, text.toLowerCase().replace('/', ''), msg.from)
    return
  }

  if (isPrivate) await sendHelp(chatId, msg.from)
}

// ── /start <reportId> — flujo cliente ─────────────────────────
async function handleStartWithReport(chatId: string, reportId: string) {
  try {
    const supabase = await createServiceClient()
    const { data: report } = await supabase
      .from('audit_reports')
      .select('domain, scores, issues, recommended_services, total_fix_price')
      .eq('id', reportId)
      .single()

    if (!report) { await sendWelcome(chatId); return }

    const scores     = report.scores as AuditScores
    const issues     = (report.issues as AuditIssue[]) ?? []
    const recommended = (report.recommended_services as RecommendedService[]) ?? []
    const avg = Math.round(
      (scores.performance + scores.seo + scores.accessibility + scores.best_practices) / 4
    )

    await telegram.auditClientGuide(chatId, {
      domain:       report.domain,
      avg,
      criticalCount: issues.filter(i => i.severity === 'critical').length,
      total:        report.total_fix_price ?? recommended.reduce((s, r) => s + r.service.price_usd, 0),
      reportId,
    })
  } catch { await sendWelcome(chatId) }
}

// ── /acceder — genera magic link para el portal ───────────────
async function handleDevAcceder(chatId: string, from?: TgUser) {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
    const res = await fetch(`${baseUrl}/api/dev/auth/request`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ telegram_chat_id: from?.id }),
    })
    const json = await res.json()

    if (!res.ok || json.error === 'not_registered') {
      await sendTG(chatId, [
        `🔒 Tu cuenta aún no está aprobada para acceder al portal.`,
        ``,
        `Si ya te registraste, el equipo te confirmará en 1–2 días hábiles.`,
        `Si no lo has hecho: https://echometrics.com/#desarrolladores`,
      ].join('\n'))
      return
    }

    await telegram.sendMagicLink(chatId, {
      name: json.name,
      url:  json.magic_url,
    })
  } catch {
    await sendTG(chatId, `Error al generar el link. Intenta de nuevo en un momento.`)
  }
}

// ── /registrar — vincula Telegram de un dev ───────────────────
async function handleDevRegister(chatId: string, from?: TgUser) {
  const tgUsername = from?.username ?? ''
  const tgId       = from?.id

  try {
    const supabase = await createServiceClient()

    // Busca si ya existe en developer_applications por username o chat_id
    const { data: existing } = await supabase
      .from('developer_applications')
      .select('id, name, status, telegram_chat_id')
      .or(`telegram.eq.@${tgUsername},telegram_chat_id.eq.${tgId}`)
      .maybeSingle()

    if (!existing) {
      // No registrado — enviar link de registro
      await sendTG(chatId, [
        `👋 Hola${from?.first_name ? ` <b>${from.first_name}</b>` : ''}!`,
        ``,
        `No encontramos tu perfil en Echo Metrics.`,
        ``,
        `Para poder tomar tareas del grupo, regístrate primero:`,
        `👉 <b>https://echometrics.com/#desarrolladores</b>`,
        ``,
        `Una vez que tu solicitud sea aprobada, podrás tomar tareas directamente desde el grupo.`,
      ].join('\n'))
      return
    }

    if (existing.status === 'pending') {
      await sendTG(chatId, [
        `⏳ <b>Tu solicitud está en revisión</b>`,
        ``,
        `Recibimos tu registro. El equipo lo revisa y te avisamos aquí en cuanto sea aprobado (normalmente 1–2 días hábiles).`,
      ].join('\n'))
      return
    }

    // Vincular el chat_id si no está guardado
    if (!existing.telegram_chat_id) {
      await supabase
        .from('developer_applications')
        .update({ telegram_chat_id: tgId })
        .eq('id', existing.id)
    }

    await sendTG(chatId, [
      `✅ <b>Cuenta vinculada</b>`,
      ``,
      `Hola <b>${existing.name}</b>! Tu cuenta está activa.`,
      ``,
      `Entra al grupo <b>Echo Metrics · Tareas Dev</b> para ver las tareas disponibles.`,
      `Cuando aparezca una que puedas hacer, da clic en "✅ Aceptar tarea".`,
    ].join('\n'))

  } catch {
    await sendTG(chatId, `Ocurrió un error. Escríbele a @EchoMx_Bot directamente o contacta al equipo.`)
  }
}

// ── Callback queries ───────────────────────────────────────────
async function handleCallbackQuery(cbq: TgCallbackQuery) {
  const fromId  = cbq.from.id
  const chatId  = String(cbq.message?.chat.id ?? fromId)
  const data    = cbq.data ?? ''

  await answerCallbackQuery(cbq.id)

  // ── Aprobar pago al dev (Jorge, >$1,000) ────────────────────
  if (data.startsWith('pay_approve_')) {
    const taskId = data.replace('pay_approve_', '')
    await handlePayApprove(cbq, taskId)
    return
  }

  if (data.startsWith('pay_reject_')) {
    const taskId = data.replace('pay_reject_', '')
    await handlePayReject(cbq, taskId)
    return
  }

  // ── Aprobar entregable (cliente) ─────────────────────────────
  if (data.startsWith('client_approve_')) {
    const taskId = data.replace('client_approve_', '')
    await handleClientApprove(cbq, taskId, false)
    return
  }

  // ── Observaciones del cliente ─────────────────────────────────
  if (data.startsWith('client_obs_')) {
    const taskId = data.replace('client_obs_', '')
    await handleClientApprove(cbq, taskId, true)
    return
  }

  // ── Tomar tarea del grupo ────────────────────────────────────
  if (data.startsWith('claim_')) {
    const taskId = data.replace('claim_', '')
    await handleClaimTask(cbq, taskId)
    return
  }

  // ── Ver planes ───────────────────────────────────────────────
  if (data === 'show_plans') { await sendPlansMenu(String(fromId)); return }
  if (data === 'contact_advisor') {
    await telegram.planConfirmed(String(fromId), 'premium')
    const name = cbq.from.first_name ?? 'Cliente'
    if (ADMIN_ID) await telegram.newLead(ADMIN_ID, { name, email: '—', website: `tg_id:${fromId}` })
    return
  }
  if (data.startsWith('plan_')) {
    const plan = data.replace('plan_', '') as PlanKey
    if (plan in PLANS) await telegram.planDetail(String(fromId), plan)
    return
  }
  if (data.startsWith('confirm_')) {
    const plan = data.replace('confirm_', '') as PlanKey
    if (plan in PLANS) {
      await telegram.planConfirmed(String(fromId), plan)
      if (ADMIN_ID) await telegram.clientSelectedPlan(ADMIN_ID, { fromChatId: fromId, plan })
    }
    return
  }
}

// ── Lógica de "tomar tarea" ────────────────────────────────────
async function handleClaimTask(cbq: TgCallbackQuery, taskId: string) {
  const fromId    = cbq.from.id
  const username  = cbq.from.username ?? ''
  const firstName = cbq.from.first_name ?? 'Dev'
  const msgId     = cbq.message?.message_id

  try {
    const supabase = await createServiceClient()

    // 1. Verificar si el dev está registrado y aprobado
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('id, name, status, telegram_chat_id')
      .or(`telegram_chat_id.eq.${fromId},telegram.eq.@${username}`)
      .maybeSingle()

    // No registrado
    if (!dev) {
      const dmOk = await sendDM(
        fromId,
        [
          `🔒 Para tomar tareas necesitas estar registrado.`,
          ``,
          `Regístrate en: <b>https://echometrics.com/#desarrolladores</b>`,
          `Luego escríbeme /registrar para vincular tu cuenta.`,
        ].join('\n'),
      )
      if (!dmOk) {
        // No pudo mandarle DM (nunca le escribió al bot) — solo responde en el callback
        await answerCallbackQuery(cbq.id, 'Escríbele al bot @EchoMx_Bot para registrarte')
      }
      return
    }

    // Registro pendiente
    if (dev.status !== 'approved' && dev.status !== 'active') {
      await sendDM(fromId, `⏳ Tu registro aún está en revisión. Te avisamos cuando sea aprobado.`)
      return
    }

    // 2. Revisar límite de proyectos y suscripción del dev
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()

    // Proyectos completados este mes
    const { count: completedThisMonth } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('assigned_to', dev.id)
      .eq('status', 'approved')
      .gte('updated_at', monthStart)

    // Proyectos activos actualmente
    const { count: activeNow } = await supabase
      .from('tasks')
      .select('id', { count: 'exact', head: true })
      .eq('assigned_to', dev.id)
      .in('status', ['in_progress', 'review'])

    const completed    = completedThisMonth ?? 0
    const active       = activeNow ?? 0
    const maxAllowed   = getMaxConcurrent(completed)
    const currentTier  = getCurrentTier(completed)
    const tierInfo     = TIERS[currentTier]
    const subPrice     = getSubscriptionPrice(currentTier)
    const nextUnlock   = getNextUnlock(completed)

    if (active >= maxAllowed) {
      const nextMsg = nextUnlock
        ? `\n\nCompleta ${nextUnlock.completedNeeded - completed} proyecto(s) más este mes para desbloquear ${nextUnlock.reward}.`
        : ''
      await sendDM(fromId,
        `🚫 <b>Límite de proyectos alcanzado</b>\n\n` +
        `Tienes <b>${active} proyecto(s) activo(s)</b> y tu plan ${tierInfo.emoji} <b>${tierInfo.name}</b> permite máximo <b>${maxAllowed}</b>.` +
        nextMsg +
        `\n\nPara ver tus proyectos: https://dev.echometrics.com`
      )
      return
    }

    // 3. Verificar suscripción del mes (si ya la pagó o si es su primer proyecto)
    const { data: subRecord } = await supabase
      .from('developer_subscriptions')
      .select('id, paid_at, tier, amount_usd')
      .eq('developer_id', dev.id)
      .gte('paid_at', monthStart)
      .maybeSingle()

    if (!subRecord) {
      // Primera tarea del mes — cobrar suscripción
      // Por ahora registramos como pendiente y notificamos a admin para cobro manual
      // (cuando Stripe esté integrado, aquí va el cargo automático)
      try {
        await supabase.from('developer_subscriptions').insert({
          developer_id: dev.id,
          tier: currentTier,
          amount_usd: subPrice,
          status: 'pending',
          paid_at: now.toISOString(),
        })
      } catch { /* tabla puede no existir aún */ }

      if (JORGE_ID) {
        await sendDM(Number(JORGE_ID),
          `💳 <b>Cobrar suscripción dev</b>\n\n` +
          `👤 ${dev.name}\n` +
          `📋 Plan ${tierInfo.name} — <b>$${subPrice} USD</b>\n` +
          `📅 ${now.toLocaleDateString('es-MX')}\n\n` +
          `Enviar link de pago y confirmar antes de que tome la tarea.`
        )
      }

      await sendDM(fromId,
        `💳 <b>Suscripción del mes</b>\n\n` +
        `Para activar tu primer proyecto de ${now.toLocaleDateString('es-MX', { month: 'long' })}, ` +
        `se descuenta tu suscripción <b>${tierInfo.name} — $${subPrice} USD</b>.\n\n` +
        `Un asesor te enviará el link de pago en los próximos minutos. ` +
        `Una vez confirmado, la tarea quedará asignada automáticamente.\n\n` +
        `La tarea sigue disponible mientras tanto.`
      )
      return  // Esperar confirmación de pago antes de asignar
    }

    // 4. Verificar que la tarea no esté ya tomada
    const { data: task } = await supabase
      .from('tasks')
      .select('id, title, status, assigned_to, project_id')
      .eq('id', taskId)
      .single()

    if (!task) {
      await sendDM(fromId, `La tarea ya no está disponible.`)
      return
    }

    if (task.assigned_to) {
      await sendDM(fromId, `⚡ Esta tarea ya fue tomada por otro desarrollador.`)
      return
    }

    // 5. Asignar la tarea
    await supabase
      .from('tasks')
      .update({ assigned_to: dev.id, status: 'in_progress' })
      .eq('id', taskId)

    // 4. Editar el mensaje del grupo para quitar el botón
    if (msgId && DEV_GROUP_ID) {
      await editMessage(
        DEV_GROUP_ID,
        msgId,
        [
          `✅ <b>TAREA ASIGNADA</b>`,
          `━━━━━━━━━━━━━━━━━━━━━━`,
          `📌 ${task.title}`,
          `👤 Asignada a: @${username || firstName}`,
          ``,
          `<i>Esta tarea ya no está disponible.</i>`,
        ].join('\n'),
      )
    }

    // 5. Notificar al dev en DM
    await sendDM(fromId, [
      `🎉 <b>¡Tarea asignada!</b>`,
      ``,
      `📌 ${task.title}`,
      ``,
      `Entra al portal para ver los detalles y subir tu entregable cuando termines:`,
      `👉 https://dev.echometrics.com`,
      ``,
      `Si tienes preguntas, escríbele directamente a @EchoMx_Marco o @EchoMx_Eli.`,
    ].join('\n'))

    // 6. Notificar al equipo
    const teamMsg = { devName: dev.name, devTelegram: username || firstName, taskTitle: task.title, domain: '' }
    for (const id of [JORGE_ID, MARCO_ID, ELI_ID].filter(Boolean)) {
      await telegram.taskClaimed(id, teamMsg).catch(() => {})
    }

  } catch {
    await sendDM(fromId, `Ocurrió un error al procesar tu solicitud. Intenta de nuevo.`)
  }
}

// ── /start inteligente: detecta si es cliente, dev o nuevo ────
async function handleSmartStart(chatId: string, from?: TgUser) {
  const supabase = await createServiceClient()
  const tgId = from?.id

  // ¿Es cliente vinculado?
  const { data: client } = await supabase
    .from('clients')
    .select('id, company_name, contact_name')
    .eq('telegram_chat_id', tgId)
    .maybeSingle()

  if (client) {
    await handleClientStatus(chatId, from)
    return
  }

  // ¿Es dev registrado?
  const { data: dev } = await supabase
    .from('developer_applications')
    .select('id, name, status')
    .eq('telegram_chat_id', tgId)
    .maybeSingle()

  if (dev) {
    await handleDevRegister(chatId, from)
    return
  }

  await sendWelcome(chatId)
}

// ── Onboarding del cliente: /start c_PORTAL_TOKEN ─────────────
async function handleClientOnboarding(chatId: string, portalToken: string, from?: TgUser) {
  const supabase = await createServiceClient()

  const { data: client } = await supabase
    .from('clients')
    .select('id, company_name, contact_name, portal_token')
    .eq('portal_token', portalToken)
    .maybeSingle()

  if (!client) {
    await sendTG(chatId, `🔒 El enlace no es válido o ya fue usado. Pide uno nuevo al equipo de Echo Metrics.`)
    return
  }

  // Vincular chat_id al cliente
  await supabase.from('clients')
    .update({ telegram_chat_id: from?.id })
    .eq('id', client.id)

  // Cargar proyecto y tareas
  const { data: projects } = await supabase
    .from('projects')
    .select(`id, name, tasks ( id, title, status, client_authorized_at, paid_at )`)
    .eq('client_id', client.id)
    .eq('status', 'active')
    .limit(1)

  const project   = projects?.[0]
  const tasks     = (project?.tasks as { id: string; title: string; status: string; client_authorized_at: string | null; paid_at: string | null }[]) ?? []
  const totalTasks = tasks.length
  const doneTasks  = tasks.filter(t => t.status === 'approved').length
  const baseUrl    = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

  await telegram.clientWelcome(chatId, {
    contactName:  client.contact_name,
    companyName:  client.company_name,
    projectName:  project?.name ?? 'Tu proyecto',
    totalTasks,
    doneTasks,
    portalUrl:    `${baseUrl}/portal?token=${portalToken}`,
  })
}

// ── /estado — muestra estado del proyecto al cliente ──────────
async function handleClientStatus(chatId: string, from?: TgUser) {
  const supabase = await createServiceClient()

  const { data: client } = await supabase
    .from('clients')
    .select('id, company_name, contact_name')
    .eq('telegram_chat_id', from?.id)
    .maybeSingle()

  if (!client) {
    await sendTG(chatId,
      `Hola! Para ver el estado de tu proyecto, primero debes vincularte con el enlace que te envió el equipo de Echo Metrics.\n\nSi no lo tienes, escríbenos y te lo enviamos.`
    )
    return
  }

  const { data: projects } = await supabase
    .from('projects')
    .select(`id, name, tasks ( id, title, status, client_authorized_at, paid_at, pay_usd )`)
    .eq('client_id', client.id)
    .eq('status', 'active')
    .limit(1)

  const project = projects?.[0]
  if (!project) {
    await sendTG(chatId, `Hola ${client.contact_name}! Aún no tienes proyectos activos. El equipo te avisará cuando empiecen.`)
    return
  }

  const tasks = (project.tasks as { id: string; title: string; status: string; client_authorized_at: string | null; paid_at: string | null; pay_usd: number | null }[]) ?? []
  const paidUsd    = tasks.filter(t => t.paid_at).reduce((s, t) => s + (t.pay_usd ?? 0), 0)
  const pendingUsd = tasks.filter(t => !t.paid_at && t.status === 'approved').reduce((s, t) => s + (t.pay_usd ?? 0), 0)

  await telegram.clientProjectStatus(chatId, {
    contactName:  client.contact_name,
    projectName:  project.name,
    tasks:        tasks.map(t => ({ title: t.title, status: t.status, client_authorized_at: t.client_authorized_at, paid_at: t.paid_at })),
    paidUsd,
    pendingUsd,
  })
}

// ── Aprobar o poner observaciones a un entregable (cliente) ────
async function handleClientApprove(cbq: TgCallbackQuery, taskId: string, hasObservations: boolean) {
  const fromId = cbq.from.id
  const supabase = await createServiceClient()

  // Verificar que el cliente es dueño de la tarea
  const { data: task } = await supabase
    .from('tasks')
    .select(`id, title, pay_usd, dev_app_id,
      project:project_id ( id, name,
        client:client_id ( id, company_name, telegram_chat_id )
      )`)
    .eq('id', taskId)
    .single()

  const proj   = task?.project as { name?: string; client?: { telegram_chat_id?: number; company_name?: string } } | null
  const client = proj?.client

  if (!task || client?.telegram_chat_id !== fromId) {
    await answerCallbackQuery(cbq.id, 'No tienes permiso para esta acción')
    return
  }

  await answerCallbackQuery(cbq.id)

  if (hasObservations) {
    // Registrar observaciones
    await supabase.from('tasks').update({ status: 'in_progress' }).eq('id', taskId)
    await telegram.clientObservationsReceived(String(fromId), task.title)

    // Notificar al equipo
    const teamMsg = `⚠️ <b>Observaciones del cliente</b>\n\n🏢 ${client?.company_name}\n📌 ${task.title}\n\nEl cliente indicó que tiene observaciones. Contactar ASAP.`
    for (const id of [JORGE_ID, MARCO_ID, ELI_ID].filter(Boolean)) {
      await sendTG(id, teamMsg)
    }
    return
  }

  // Aprobar — mismo flujo que el portal web
  await supabase.from('tasks')
    .update({ client_authorized_at: new Date().toISOString() })
    .eq('id', taskId)

  await telegram.clientApprovalConfirmed(String(fromId), task.title)

  const payAmt = task.pay_usd ?? 0
  const notify = [JORGE_ID, process.env.TELEGRAM_SELENE_CHAT_ID]
    .filter(v => v && v !== 'xxxx') as string[]

  // Pagos > $1,000 USD requieren aprobación explícita con botones
  const APPROVAL_THRESHOLD = 1000

  if (payAmt > APPROVAL_THRESHOLD) {
    // Obtener nombre del dev para el mensaje
    let devName = 'Dev'
    if (task.dev_app_id) {
      const { data: dev } = await (await createServiceClient())
        .from('developer_applications')
        .select('name, telegram')
        .eq('id', task.dev_app_id)
        .single()
      if (dev) devName = dev.telegram ? `${dev.name} (${dev.telegram})` : dev.name
    }

    for (const id of notify) {
      await telegram.paymentApprovalRequest(id, {
        taskId:     task.id,
        taskTitle:  task.title,
        devName,
        payUsd:     payAmt,
        clientName: client?.company_name ?? '—',
      }).catch(() => {})
    }
  } else {
    const payMsg = [
      `💳 <b>AUTORIZACIÓN CLIENTE — ENVIAR SPEI</b>`,
      ``,
      `🏢 ${client?.company_name}`,
      `📌 ${task.title}`,
      `💰 Pagar al dev: <b>$${payAmt.toFixed(2)} USD</b>`,
      ``,
      `⚡ El cliente autorizó ahora mismo desde Telegram.`,
    ].join('\n')

    for (const id of notify) await sendTG(id, payMsg)
  }
}

// ── Aprobar pago al dev desde Telegram (solo Jorge) ───────────
// Intento no autorizado = BLOQUEO permanente, solo liberable desde /app/finanzas
async function handlePayApprove(cbq: TgCallbackQuery, taskId: string) {
  const fromId = String(cbq.from.id)
  const chatId = String(cbq.message?.chat.id ?? fromId)
  const msgId  = cbq.message?.message_id
  const supabase = await createServiceClient()

  if (fromId !== JORGE_ID) {
    const who = cbq.from.username ? `@${cbq.from.username}` : `id:${fromId}`
    const ts  = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'short', timeStyle: 'short' })
    await supabase.from('tasks').update({
      payment_locked:      true,
      payment_lock_reason: `Intento de aprobación no autorizado por ${who}`,
      payment_lock_at:     new Date().toISOString(),
    }).eq('id', taskId)
    await supabase.from('payment_audit_log').insert({
      task_id: taskId, actor: who, action: 'unauthorized_approve_attempt',
      metadata: { telegram_id: fromId, username: cbq.from.username },
    })
    if (msgId) {
      await editMessage(chatId, msgId,
        `🔒 <b>PAGO BLOQUEADO</b>\n\nIntento no autorizado: ${who} · ${ts}\n\nSolo puede desbloquearse desde <b>/app/finanzas</b>`,
        true,
      )
    }
    if (JORGE_ID) {
      await sendDM(Number(JORGE_ID),
        `🚨 <b>ALERTA DE SEGURIDAD</b>\n\n${who} intentó aprobar un pago sin autorización.\nEl pago fue <b>bloqueado automáticamente</b>.\nDesbloquea en /app/finanzas si fue un error.`
      ).catch(() => {})
    }
    await answerCallbackQuery(cbq.id, '🔒 No autorizado — pago bloqueado')
    return
  }

  const { data: task } = await supabase
    .from('tasks')
    .select('id, title, pay_usd, dev_app_id, paid_at, client_authorized_at, payment_locked')
    .eq('id', taskId).single()

  if (!task)                      { await answerCallbackQuery(cbq.id, 'Tarea no encontrada'); return }
  if (task.paid_at)               { await answerCallbackQuery(cbq.id, 'Este pago ya estaba registrado'); return }
  if (!task.client_authorized_at) { await answerCallbackQuery(cbq.id, 'El cliente aún no autorizó'); return }
  if (task.payment_locked)        { await answerCallbackQuery(cbq.id, '🔒 Pago bloqueado — desbloquea en /app/finanzas'); return }

  // Verificar cumplimiento fiscal
  const [{ data: fiscal }, { data: invoice }] = await Promise.all([
    supabase.from('developer_fiscal_info').select('*').eq('developer_id', task.dev_app_id).maybeSingle(),
    supabase.from('task_invoices').select('*').eq('task_id', taskId).eq('status', 'approved').maybeSingle(),
  ])
  const { evaluateCompliance } = await import('@/lib/finance/compliance')
  const compliance = evaluateCompliance(fiscal as never, invoice as never)

  if (!compliance.ok) {
    if (task.dev_app_id) {
      const { data: dev } = await supabase
        .from('developer_applications').select('telegram_chat_id').eq('id', task.dev_app_id).single()
      if (dev?.telegram_chat_id) {
        await telegram.complianceFailure(String(dev.telegram_chat_id), {
          taskTitle: task.title, missing: compliance.missing,
        }).catch(() => {})
      }
    }
    const short = compliance.missing.slice(0, 3).join(', ')
    if (msgId) {
      await editMessage(chatId, msgId,
        `⚠️ <b>DOCUMENTOS INCOMPLETOS</b>\n\n📌 ${task.title}\nFalta: ${short}\n\nDev notificado. Aprueba desde <b>/app/finanzas</b> cuando completen.`,
        true,
      )
    }
    await answerCallbackQuery(cbq.id, '⚠️ Docs incompletos — dev notificado')
    return
  }

  const now = new Date().toISOString()
  await supabase.from('tasks').update({ paid_at: now }).eq('id', taskId)

  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications').select('telegram_chat_id, name').eq('id', task.dev_app_id).single()
    if (dev?.telegram_chat_id) {
      await sendDM(dev.telegram_chat_id,
        `✅ <b>¡Pago enviado!</b>\n\n📌 ${task.title}\n💰 $${(task.pay_usd ?? 0).toFixed(2)} USD\n\nEl SPEI fue depositado. ¡Gracias!`
      ).catch(() => {})
    }
  }

  await supabase.from('payment_audit_log').insert({
    task_id: taskId, actor: 'jorge_telegram', action: 'payment_approved',
    metadata: { pay_usd: task.pay_usd, source: 'telegram' },
  })

  if (msgId) {
    const ts = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'short', timeStyle: 'short' })
    await editMessage(chatId, msgId,
      `✅ <b>PAGO APROBADO</b>\n\n📌 ${task.title}\n💰 $${(task.pay_usd ?? 0).toFixed(2)} USD\n\n✔ SPEI confirmado por Jorge · ${ts}`,
      true,
    )
  }
  await answerCallbackQuery(cbq.id, '✅ Pago registrado')
}

// ── Rechazar pago al dev desde Telegram (solo Jorge) ──────────
async function handlePayReject(cbq: TgCallbackQuery, taskId: string) {
  const fromId = String(cbq.from.id)
  const chatId = String(cbq.message?.chat.id ?? fromId)
  const msgId  = cbq.message?.message_id
  const supabase = await createServiceClient()

  if (fromId !== JORGE_ID) {
    const who = cbq.from.username ? `@${cbq.from.username}` : `id:${fromId}`
    const ts  = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'short', timeStyle: 'short' })
    await supabase.from('tasks').update({
      payment_locked: true,
      payment_lock_reason: `Intento de rechazo no autorizado por ${who}`,
      payment_lock_at: new Date().toISOString(),
    }).eq('id', taskId)
    if (msgId) {
      await editMessage(chatId, msgId,
        `🔒 <b>PAGO BLOQUEADO</b>\n\nIntento no autorizado: ${who} · ${ts}\n\nDesbloquea en <b>/app/finanzas</b>`, true)
    }
    if (JORGE_ID) {
      await sendDM(Number(JORGE_ID),
        `🚨 <b>ALERTA</b>: ${who} intentó rechazar un pago. Bloqueado automáticamente.`
      ).catch(() => {})
    }
    await answerCallbackQuery(cbq.id, '🔒 No autorizado — pago bloqueado')
    return
  }

  const { data: task } = await supabase
    .from('tasks').select('id, title, pay_usd, dev_app_id').eq('id', taskId).single()
  if (!task) { await answerCallbackQuery(cbq.id, 'Tarea no encontrada'); return }

  await supabase.from('tasks').update({ status: 'blocked' }).eq('id', taskId)

  if (task.dev_app_id) {
    const { data: dev } = await supabase
      .from('developer_applications').select('telegram_chat_id').eq('id', task.dev_app_id).single()
    if (dev?.telegram_chat_id) {
      await sendDM(dev.telegram_chat_id,
        `⚠️ <b>Pago rechazado</b>\n\n📌 ${task.title}\n\nEl equipo te contactará para resolverlo.`
      ).catch(() => {})
    }
  }

  await supabase.from('payment_audit_log').insert({
    task_id: taskId, actor: 'jorge_telegram', action: 'payment_rejected',
    metadata: { source: 'telegram' },
  })

  if (msgId) {
    const ts = new Date().toLocaleString('es-MX', { timeZone: 'America/Mexico_City', dateStyle: 'short', timeStyle: 'short' })
    await editMessage(chatId, msgId,
      `❌ <b>PAGO RECHAZADO</b>\n\n📌 ${task.title}\n💰 $${(task.pay_usd ?? 0).toFixed(2)} USD\n\nRechazado por Jorge · ${ts}`,
      true,
    )
  }
  await answerCallbackQuery(cbq.id, '❌ Pago rechazado')
}

// ── Comandos del dev (/satanas, /tareas, /ganancias, etc.) ────
async function handleDevCommand(chatId: string, cmd: string, from?: TgUser) {
  const supabase = await createServiceClient()
  const tgId = from?.id

  const { data: dev } = await supabase
    .from('developer_applications')
    .select('id, name, status, approved_at, cmd_list_sent_count, cmd_list_last_sent_at')
    .eq('telegram_chat_id', tgId)
    .maybeSingle()

  if (!dev || dev.status !== 'approved') {
    await sendTG(chatId, `🔒 Este comando es solo para desarrolladores aprobados.\n\nEscribe /registrar para unirte.`)
    return
  }

  const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

  // Verificar si toca enviar mensaje de onboarding
  await checkAndSendOnboarding(dev, chatId, baseUrl, supabase)

  if (cmd === 'satanas') {
    const [{ data: fiscal }, { data: docs }] = await Promise.all([
      supabase.from('developer_fiscal_info').select('rfc, razon_social, clabe').eq('developer_id', dev.id).maybeSingle(),
      supabase.from('developer_documents').select('doc_type').eq('developer_id', dev.id),
    ])
    const docMap = Object.fromEntries((docs ?? []).map(d => [d.doc_type, true]))
    await telegram.devSATanas(chatId, {
      name:    dev.name,
      fiscal:  fiscal ?? null,
      docs:    docMap,
      baseUrl,
    })
    return
  }

  if (cmd === 'tareas') {
    const { data: tasks } = await supabase
      .from('tasks')
      .select('id, title, status, pay_usd')
      .eq('dev_app_id', dev.id)
      .in('status', ['backlog', 'in_progress', 'review'])
      .order('created_at', { ascending: false })
      .limit(5)

    if (!tasks?.length) {
      await sendTG(chatId, `📋 No tienes tareas activas ahora mismo.\n\nVigila el grupo de Telegram para cuando salgan nuevas tareas.`)
      return
    }
    const STATUS = { backlog: 'En cola', in_progress: '🔵 En progreso', review: '⏳ En revisión' } as Record<string, string>
    const lines = tasks.map(t => `• ${t.title}\n  ${STATUS[t.status] ?? t.status} · $${Number(t.pay_usd ?? 0).toFixed(0)} USD`).join('\n\n')
    await sendTG(chatId, `📋 <b>Tus tareas activas (${tasks.length})</b>\n\n${lines}\n\nEntra al portal con /acceder para ver detalles.`)
    return
  }

  if (cmd === 'ganancias') {
    const monthStart = new Date(); monthStart.setDate(1); monthStart.setHours(0,0,0,0)
    const { data: paid } = await supabase
      .from('tasks')
      .select('title, pay_usd, paid_at')
      .eq('dev_app_id', dev.id)
      .not('paid_at', 'is', null)
      .gte('paid_at', monthStart.toISOString())
    const total = (paid ?? []).reduce((s, t) => s + Number(t.pay_usd ?? 0), 0)
    const lines = (paid ?? []).map(t => `• ${t.title}: $${Number(t.pay_usd).toFixed(0)} USD`).join('\n')
    await sendTG(chatId,
      `💰 <b>Ganancias de ${new Date().toLocaleString('es-MX', { month: 'long' })}</b>\n\n${lines || 'Sin pagos este mes aún.'}\n\n<b>Total: $${total.toFixed(2)} USD</b>`
    )
    return
  }

  if (cmd === 'factura') {
    await sendTG(chatId,
      [
        `📄 <b>Cómo enviar tu factura</b>`,
        ``,
        `1. Entra al portal con /acceder`,
        `2. Ve a la tarea correspondiente`,
        `3. Usa el botón "Subir factura"`,
        ``,
        `<b>Requisitos de la factura:</b>`,
        `• RFC emisor = tu RFC registrado`,
        `• Monto = exactamente lo que aparece en la tarea`,
        `• Régimen: el que está en tu Constancia SAT`,
        `• Concepto: Desarrollo de software / Servicios de TI`,
        ``,
        `Si no tienes tus datos fiscales registrados, usa /SATanas para verificar primero.`,
      ].join('\n')
    )
    return
  }

  if (cmd === 'perfil') {
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const [{ count: completed }, { count: active }] = await Promise.all([
      supabase.from('tasks').select('id', { count: 'exact', head: true })
        .eq('dev_app_id', dev.id).eq('status', 'approved').gte('updated_at', monthStart),
      supabase.from('tasks').select('id', { count: 'exact', head: true })
        .eq('dev_app_id', dev.id).in('status', ['in_progress', 'review']),
    ])
    const c     = completed ?? 0
    const tier  = c >= 5 ? '🏆 Agency' : c >= 3 ? '⭐ Pro' : '🚀 Starter'
    const price = c >= 5 ? 99 : c >= 3 ? 59 : 29
    await sendTG(chatId,
      [
        `👤 <b>Tu perfil</b>`,
        ``,
        `👨‍💻 ${dev.name}`,
        `📋 Plan: <b>${tier} — $${price}/mes</b>`,
        ``,
        `Este mes:`,
        `  ✅ Completados: ${c}`,
        `  🔵 Activos: ${active ?? 0}`,
        ``,
        `Miembro desde: ${dev.approved_at ? new Date(dev.approved_at).toLocaleDateString('es-MX') : '—'}`,
      ].join('\n')
    )
    return
  }

  if (cmd === 'soporte') {
    await sendTG(chatId,
      `🆘 <b>Contactar al equipo</b>\n\nEscribe tu mensaje aquí y te respondemos a la brevedad:\n\n• Dudas sobre una tarea\n• Problema técnico\n• Cambio en datos fiscales\n• Cualquier otra cosa\n\nResponde directamente a este mensaje con tu consulta.`
    )
    // Notificar a Jorge que un dev pidió soporte
    if (JORGE_ID) {
      await sendTG(JORGE_ID, `🆘 <b>Soporte solicitado</b>\n\n👨‍💻 ${dev.name}\n💬 Chat ID: ${tgId}\n\nEl dev solicitó soporte. Respóndele en Telegram.`)
    }
    return
  }
}

// ── Verificar y enviar mensaje de onboarding según timing ─────
async function checkAndSendOnboarding(
  dev: { id: string; name: string; approved_at: string | null; cmd_list_sent_count: number | null },
  chatId: string,
  baseUrl: string,
  supabase: Awaited<ReturnType<typeof createServiceClient>>,
) {
  const count       = dev.cmd_list_sent_count ?? 0
  const approvedAt  = dev.approved_at ? new Date(dev.approved_at) : null
  if (!approvedAt) return

  const daysSince = (Date.now() - approvedAt.getTime()) / (1000 * 60 * 60 * 24)
  let   newCount  = count

  if (count === 0) {
    await telegram.devCommandList(chatId, { name: dev.name, type: 'welcome', baseUrl })
    newCount = 1
  } else if (count === 1 && daysSince >= 30) {
    await telegram.devCommandList(chatId, { name: dev.name, type: 'monthly', baseUrl })
    newCount = 2
  } else if (count === 2 && daysSince >= 90) {
    await telegram.devCommandList(chatId, { name: dev.name, type: 'thanks', baseUrl })
    newCount = 3
  }

  if (newCount !== count) {
    await supabase.from('developer_applications')
      .update({ cmd_list_sent_count: newCount, cmd_list_last_sent_at: new Date().toISOString() })
      .eq('id', dev.id)
  }
}

// ── Helpers de mensajes ────────────────────────────────────────
function sendTG(chat_id: string, text: string) {
  if (!BOT_TOKEN || !chat_id) return Promise.resolve()
  return fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id, text, parse_mode: 'HTML' }),
  })
}

async function sendPlansMenu(chatId: string) {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      parse_mode: 'HTML',
      text: [
        `📋 <b>Planes Mensuales Echo Metrics</b>`,
        ``,
        `Sin contratos · Cancela cuando quieras`,
        ``,
        `Elige el que más te interese:`,
      ].join('\n'),
      reply_markup: {
        inline_keyboard: [
          [{ text: '📦 Starter — $850/mes (50 hrs)', callback_data: 'plan_starter' }],
          [{ text: '⭐ Premium — $1,500/mes (90 hrs) — Más popular', callback_data: 'plan_premium' }],
          [{ text: '🏆 VIP — $2,400/mes (140 hrs)', callback_data: 'plan_vip' }],
          [{ text: '📞 Hablar con un asesor', callback_data: 'contact_advisor' }],
        ],
      },
    }),
  })
}

async function sendWelcome(chatId: string) {
  await sendTG(chatId, [
    `👋 <b>Bienvenido a Echo Metrics</b>`,
    ``,
    `Somos una agencia de marketing digital para restaurantes y negocios locales.`,
    ``,
    `<b>Si eres desarrollador:</b>`,
    `Escribe /registrar para vincular tu cuenta y poder tomar tareas del grupo.`,
    ``,
    `<b>Si eres cliente:</b>`,
    `Visita echometrics.com para tu auditoría SEO gratuita y usa el botón "Ver en Telegram" en los resultados.`,
    ``,
    `O escribe /planes para ver nuestros planes de suscripción.`,
  ].join('\n'))
}

async function sendHelp(chatId: string, from?: TgUser) {
  // Detectar si es dev aprobado para mostrar comandos extendidos
  if (from?.id) {
    const supabase = await createServiceClient()
    const { data: dev } = await supabase
      .from('developer_applications')
      .select('id, name, status, approved_at, cmd_list_sent_count')
      .eq('telegram_chat_id', from.id)
      .maybeSingle()

    if (dev?.status === 'approved') {
      const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
      await checkAndSendOnboarding(dev, chatId, baseUrl, supabase)
      await sendTG(chatId, [
        `ℹ️ <b>Comandos disponibles</b>`,
        ``,
        `/acceder     — 🔐 Entrar al portal`,
        `/tareas      — 📋 Ver tareas activas`,
        `/ganancias   — 💰 Resumen del mes`,
        `/SATanas     — 🧾 Estado fiscal y documentos`,
        `/factura     — 📄 Cómo enviar factura`,
        `/perfil      — 👤 Mi plan y estadísticas`,
        `/soporte     — 🆘 Contactar al equipo`,
        `/comandos    — 📋 Esta lista`,
      ].join('\n'))
      return
    }
  }

  await sendTG(chatId, [
    `ℹ️ <b>Comandos disponibles</b>`,
    ``,
    `/planes    — Ver planes de suscripción mensual`,
    `/registrar — Vincular tu cuenta de desarrollador`,
    `/estado    — Ver estado de tu proyecto (clientes)`,
    `/ayuda     — Este mensaje`,
  ].join('\n'))
}
