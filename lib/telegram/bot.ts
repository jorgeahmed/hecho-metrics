// ============================================================
// HECHO METRICS — Telegram Notifications
// ============================================================

import type { AuditScores, AuditIssue, RecommendedService } from '@/types'

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!
const API = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`

async function send(chat_id: string, text: string, parse_mode = 'HTML') {
  if (!TELEGRAM_BOT_TOKEN || !chat_id) return
  await fetch(`${API}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id, text, parse_mode }),
  })
}

type InlineButton = { text: string; callback_data: string } | { text: string; url: string }

async function sendWithButtons(
  chat_id: string,
  text: string,
  rows: InlineButton[][],
) {
  if (!TELEGRAM_BOT_TOKEN || !chat_id) return
  await fetch(`${API}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id,
      text,
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: rows },
    }),
  })
}

export async function answerCallbackQuery(callback_query_id: string, text?: string) {
  if (!TELEGRAM_BOT_TOKEN) return
  await fetch(`${API}/answerCallbackQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ callback_query_id, text, show_alert: false }),
  })
}

export const PLANS = {
  starter: {
    name: 'Starter',
    emoji: '📦',
    price: 850,
    hours: 50,
    features: [
      'Landing Page profesional',
      'SEO on-page básico',
      'Google Business Profile configurado',
      'Schema Markup implementado',
      'Mantenimiento y actualizaciones mensuales',
      'Soporte por WhatsApp',
      'Reporte mensual de métricas',
    ],
    usBenchmark: 3200,
    savings: 73,
  },
  premium: {
    name: 'Premium',
    emoji: '⭐',
    price: 1500,
    hours: 90,
    features: [
      'Todo del Starter',
      'Sitio web completo (hasta 5 páginas)',
      'SEO on-page + off-page',
      'Google Ads básico incluido',
      '3 artículos de blog por mes',
      'Soporte prioritario (respuesta < 4 h)',
      'Reportes quincenales',
    ],
    usBenchmark: 5200,
    savings: 71,
  },
  vip: {
    name: 'VIP',
    emoji: '🏆',
    price: 2400,
    hours: 140,
    features: [
      'Todo del Premium',
      'Cola de trabajo prioritaria',
      'Gestor de cuenta dedicado',
      'Integración POS / reservaciones',
      '6 artículos de blog por mes',
      'Video call estratégica mensual',
      'Reportes semanales',
    ],
    usBenchmark: 8000,
    savings: 70,
  },
} as const

export type PlanKey = keyof typeof PLANS

// Edita un mensaje ya enviado (para quitar el botón cuando la tarea se toma)
// Pasa clearButtons:true para eliminar el inline keyboard
export async function editMessage(
  chat_id: string,
  message_id: number,
  text: string,
  clearButtons = false,
) {
  if (!TELEGRAM_BOT_TOKEN || !chat_id) return
  await fetch(`${API}/editMessageText`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id,
      message_id,
      text,
      parse_mode: 'HTML',
      ...(clearButtons ? { reply_markup: { inline_keyboard: [] } } : {}),
    }),
  })
}

// Envía DM a un usuario (puede fallar si el usuario nunca le escribió al bot)
export async function sendDM(user_id: number | string, text: string): Promise<boolean> {
  if (!TELEGRAM_BOT_TOKEN) return false
  const res = await fetch(`${API}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: String(user_id), text, parse_mode: 'HTML' }),
  })
  if (!res.ok) {
    const body = await res.text().catch(() => '')
    console.error(`[telegram] sendDM failed chat_id=${user_id} status=${res.status}`, body)
  }
  return res.ok
}

export const telegram = {
  // Nuevo lead desde la landing
  newLead: (chatId: string, lead: { name: string; email: string; website: string }) =>
    send(chatId, `🎯 <b>Nuevo Lead</b>\n\n👤 ${lead.name}\n📧 ${lead.email}\n🌐 ${lead.website}`),

  // Cuando Stripe confirma el pago
  paymentConfirmed: (chatId: string, data: { client: string; amount: number; deal: string }) =>
    send(chatId, `✅ <b>Pago Confirmado</b>\n\n🏢 ${data.client}\n💵 $${data.amount} USD\n📋 ${data.deal}\n\nSe ha creado el proyecto automáticamente.`),

  // Notificar a freelancer de nueva tarea
  taskAssigned: (chatId: string, task: { title: string; project: string; due: string }) =>
    send(chatId, `📋 <b>Nueva Tarea Asignada</b>\n\n📌 ${task.title}\n🗂️ Proyecto: ${task.project}\n📅 Entrega: ${task.due}`),

  // Alerta de carga de trabajo alta
  workloadAlert: (chatId: string, data: { user: string; hours: number; limit: number }) =>
    send(chatId, `⚠️ <b>Alerta de Carga</b>\n\n👤 ${data.user} tiene ${data.hours}h registradas esta semana (límite: ${data.limit}h)\n\nConsidera subcontratar.`),

  // Entregable listo para revisar
  deliverableReady: (chatId: string, data: { task: string; freelancer: string }) =>
    send(chatId, `📤 <b>Entregable Listo</b>\n\n📌 ${data.task}\n👤 Enviado por: ${data.freelancer}\n\nRevisa en el ERP.`),

  // Orden de pago pendiente para Selene
  paymentOrderPending: (chatId: string, data: { freelancer: string; amount: number; task: string }) =>
    send(chatId, `💳 <b>Orden de Pago Pendiente</b>\n\n👤 Freelancer: ${data.freelancer}\n💵 Monto: $${data.amount} USD\n📌 Tarea: ${data.task}`),

  // Deal cerrado en CRM
  dealWon: (chatId: string, data: { client: string; value: number; services: string[] }) =>
    send(chatId, `🏆 <b>Deal Cerrado - Ganado!</b>\n\n🏢 ${data.client}\n💵 $${data.value} USD\n📦 Servicios:\n${data.services.map(s => `  • ${s}`).join('\n')}`),

  // Dominio sin página web — lead para venta de construcción
  noWebsite: (chatId: string, data: { domain: string; email: string }) =>
    send(chatId, `🚫 <b>Sin Página Web</b>\n\n🌐 ${data.domain}\n📧 ${data.email}\n\nEl dominio existe pero no tiene sitio web activo. Oportunidad de venta: construcción de web.`),

  // ── Flujo técnico: notificación rica para el admin ────────────
  auditTechnicalDetail: (chatId: string, data: {
    domain: string
    email: string
    scores: AuditScores
    issues: AuditIssue[]
    recommended: RecommendedService[]
    total: number
    pdfUrl: string | null
  }) => {
    const se = (s: number) => s >= 90 ? '🟢' : s >= 50 ? '🟡' : '🔴'
    const criticals = data.issues.filter(i => i.severity === 'critical')
    const warnings  = data.issues.filter(i => i.severity === 'warning')
    const svcLines  = data.recommended.map(r =>
      `  • ${r.service.name_es}: <b>$${r.service.price_usd} USD</b>`
    ).join('\n')

    const text = [
      `🔬 <b>AUDITORÍA TÉCNICA</b> — <code>${data.domain}</code>`,
      `━━━━━━━━━━━━━━━━━━━━`,
      `📧 ${data.email}`,
      ``,
      `<b>Scores Google PSI (móvil):</b>`,
      `${se(data.scores.performance)} Performance:    ${data.scores.performance}/100`,
      `${se(data.scores.seo)} SEO:            ${data.scores.seo}/100`,
      `${se(data.scores.accessibility)} Accesibilidad:  ${data.scores.accessibility}/100`,
      `${se(data.scores.best_practices)} Best Practices: ${data.scores.best_practices}/100`,
      ``,
      `🚨 <b>Críticos (${criticals.length}):</b>`,
      criticals.length > 0
        ? criticals.map(i => `  • ${i.title}`).join('\n')
        : '  Ninguno',
      ``,
      `⚠️ <b>Advertencias (${warnings.length}):</b>`,
      warnings.length > 0
        ? warnings.map(i => `  • ${i.title}`).join('\n')
        : '  Ninguna',
      ``,
      `💰 <b>Oportunidad de venta: $${data.total} USD</b>`,
      svcLines || '  Sin servicios recomendados',
      data.pdfUrl ? `\n📄 <a href="${data.pdfUrl}">Ver Reporte PDF</a>` : '',
      `🌐 <a href="https://${data.domain}">Abrir sitio</a>`,
    ].filter(l => l !== undefined).join('\n')

    return send(chatId, text)
  },

  // ── Flujo cliente: resumen coloquial + guía a plan suscripción ──
  auditClientGuide: (chatId: string, data: {
    domain: string
    avg: number
    criticalCount: number
    total: number
    reportId: string
  }) => {
    const grade = data.avg >= 85
      ? '🌟 Excelente'
      : data.avg >= 65
      ? '⚠️ Regular'
      : '🚨 Crítico'

    const issueMsg = data.criticalCount > 0
      ? `Encontramos <b>${data.criticalCount} problema(s) crítico(s)</b> que Google ya está viendo.`
      : 'Tu sitio está en buen estado — podemos llevarlo al siguiente nivel.'

    const fixMsg = data.total > 0
      ? `\nPara corregirlo todo: <b>$${data.total} USD</b> (pago único)\n`
      : ''

    const text = [
      `👋 <b>Tu auditoría de <code>${data.domain}</code> está lista.</b>`,
      ``,
      `${grade} — <b>${data.avg}/100 puntos</b>`,
      ``,
      issueMsg,
      fixMsg,
      `También tenemos <b>planes mensuales</b> donde nos encargamos de todo:`,
    ].join('\n')

    return sendWithButtons(chatId, text, [
      [{ text: '📦 Starter — $850/mes', callback_data: 'plan_starter' }],
      [{ text: '⭐ Premium — $1,500/mes  ← Más popular', callback_data: 'plan_premium' }],
      [{ text: '🏆 VIP — $2,400/mes', callback_data: 'plan_vip' }],
      [{ text: '📞 Hablar con un asesor', callback_data: 'contact_advisor' }],
    ])
  },

  // ── Detalle de un plan al cliente ───────────────────────────
  planDetail: (chatId: string, plan: PlanKey) => {
    const p = PLANS[plan]
    const featureList = p.features.map(f => `  ✅ ${f}`).join('\n')
    const text = [
      `${p.emoji} <b>Plan ${p.name} — $${p.price} USD/mes</b>`,
      `<i>${p.hours} horas de trabajo mensual dedicadas a tu negocio</i>`,
      ``,
      featureList,
      ``,
      `Agencia típica en EE.UU.: <s>$${p.usBenchmark}/mes</s>`,
      `Con Echo Metrics ahorras el <b>${p.savings}%</b>`,
    ].join('\n')

    return sendWithButtons(chatId, text, [
      [{ text: `✅ Quiero el Plan ${p.name}`, callback_data: `confirm_${plan}` }],
      [{ text: '← Ver todos los planes', callback_data: 'show_plans' }],
    ])
  },

  // ── Confirma al cliente que un asesor lo contactará ──────────
  planConfirmed: (chatId: string, plan: PlanKey) => {
    const p = PLANS[plan]
    return send(
      chatId,
      `✅ <b>¡Excelente decisión!</b>\n\nHas seleccionado el <b>Plan ${p.name} ($${p.price}/mes)</b>.\n\nUn asesor de Echo Metrics te contactará en las próximas <b>2 horas</b> en horario laboral para darte acceso y arrancar.\n\nSi tienes prisa, escríbenos directamente: @echoMetrics`,
    )
  },

  // ── Notifica al admin que un cliente seleccionó un plan ──────
  clientSelectedPlan: (chatId: string, data: { fromChatId: number; plan: PlanKey }) => {
    const p = PLANS[data.plan]
    return send(
      chatId,
      `🔔 <b>Cliente interesado en Plan ${p.name}</b>\n\n💵 $${p.price}/mes\n👤 Chat ID del cliente: <code>${data.fromChatId}</code>\n\n⚡ Contactar ASAP`,
    )
  },

  // ══════════════════════════════════════════════════════════
  // FLUJO DEL CLIENTE
  // ══════════════════════════════════════════════════════════

  // Bienvenida cuando el cliente vincula su Telegram
  clientWelcome: (chatId: string, data: {
    contactName: string
    companyName: string
    projectName: string
    totalTasks: number
    doneTasks: number
    portalUrl: string
  }) => {
    const pct  = data.totalTasks > 0 ? Math.round((data.doneTasks / data.totalTasks) * 100) : 0
    const bar  = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10))
    return sendWithButtons(chatId,
      [
        `👋 <b>Hola ${data.contactName}!</b>`,
        ``,
        `Bienvenido al seguimiento de tu proyecto con Echo Metrics.`,
        ``,
        `🏢 <b>${data.companyName}</b>`,
        `📌 ${data.projectName}`,
        ``,
        `Progreso: ${bar}  ${pct}%`,
        `${data.doneTasks} de ${data.totalTasks} tareas completadas`,
        ``,
        `Desde aquí podrás:`,
        `• Ver el estado de cada entregable`,
        `• Aprobar trabajos completados`,
        `• Contactar al equipo directamente`,
        ``,
        `Escribe /estado en cualquier momento para ver el avance.`,
      ].join('\n'),
      [[{ text: '🌐 Ver portal completo', url: data.portalUrl }]],
    )
  },

  // Notifica al cliente que un entregable está listo para revisar
  clientDeliverableReady: (chatId: string, data: {
    taskId: string
    taskTitle: string
    deliverableUrl: string
    projectName: string
  }) =>
    sendWithButtons(chatId,
      [
        `📋 <b>Entregable listo para tu revisión</b>`,
        ``,
        `📌 ${data.taskTitle}`,
        `🗂️ ${data.projectName}`,
        ``,
        `El equipo completó este trabajo y necesita tu aprobación para proceder con el pago al desarrollador.`,
        ``,
        `👇 Revisa el trabajo y decide:`,
      ].join('\n'),
      [
        [{ text: '🔗 Ver trabajo', url: data.deliverableUrl }],
        [{ text: '✅ Aprobar y autorizar pago', callback_data: `client_approve_${data.taskId}` }],
        [{ text: '⚠️ Tengo observaciones', callback_data: `client_obs_${data.taskId}` }],
      ],
    ),

  // Estado del proyecto (respuesta a /estado)
  clientProjectStatus: (chatId: string, data: {
    contactName: string
    projectName: string
    tasks: { title: string; status: string; client_authorized_at: string | null; paid_at: string | null }[]
    paidUsd: number
    pendingUsd: number
  }) => {
    const statusIcon: Record<string, string> = {
      backlog:     '📋',
      in_progress: '🔵',
      review:      '⏳',
      approved:    '✅',
      blocked:     '🚫',
    }
    const statusLabel: Record<string, string> = {
      backlog:     'En cola',
      in_progress: 'En progreso',
      review:      'En revisión por el equipo',
      approved:    'Completado ✓',
      blocked:     'Bloqueado',
    }
    const done  = data.tasks.filter(t => t.status === 'approved').length
    const total = data.tasks.length
    const pct   = total > 0 ? Math.round((done / total) * 100) : 0
    const bar   = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10))

    const taskLines = data.tasks.map(t => {
      const icon  = statusIcon[t.status] ?? '❓'
      const label = t.paid_at
        ? '✅ Completado y pagado'
        : t.client_authorized_at
        ? '🔄 Autorizado — en proceso de pago'
        : statusLabel[t.status] ?? t.status
      return `${icon} ${t.title}\n   <i>${label}</i>`
    }).join('\n\n')

    return send(chatId,
      [
        `📊 <b>Estado de tu proyecto</b>`,
        ``,
        `🏢 ${data.contactName}`,
        `📌 ${data.projectName}`,
        ``,
        `Progreso: ${bar}  ${pct}%`,
        `${done}/${total} tareas completadas`,
        ``,
        taskLines,
        ``,
        `💰 Pagado: <b>$${data.paidUsd.toFixed(0)} USD</b>`,
        data.pendingUsd > 0 ? `⏳ En proceso: $${data.pendingUsd.toFixed(0)} USD` : '',
        ``,
        `¿Tienes preguntas? Escríbenos aquí mismo.`,
      ].filter(l => l !== '').join('\n'),
    )
  },

  // Confirmación al cliente de que su aprobación fue registrada
  clientApprovalConfirmed: (chatId: string, taskTitle: string) =>
    send(chatId,
      [
        `✅ <b>Aprobación registrada</b>`,
        ``,
        `Gracias por aprobar: <i>${taskTitle}</i>`,
        ``,
        `El equipo procesará el pago al desarrollador. Te avisaremos cuando el proyecto avance.`,
      ].join('\n'),
    ),

  // Confirma al cliente cuando observaciones fueron registradas
  clientObservationsReceived: (chatId: string, taskTitle: string) =>
    send(chatId,
      [
        `⚠️ <b>Observaciones recibidas</b>`,
        ``,
        `Anotamos tus comentarios sobre: <i>${taskTitle}</i>`,
        ``,
        `El equipo revisará y te contactará en las próximas horas.`,
      ].join('\n'),
    ),

  // Notifica al cliente cuando el SPEI fue enviado al dev (trabajo cerrado)
  clientWorkClosed: (chatId: string, data: { taskTitle: string; projectName: string; totalDone: number; totalTasks: number }) => {
    const pct = Math.round((data.totalDone / data.totalTasks) * 100)
    const bar = '█'.repeat(Math.floor(pct / 10)) + '░'.repeat(10 - Math.floor(pct / 10))
    return send(chatId,
      [
        `🎉 <b>Trabajo completado y pagado</b>`,
        ``,
        `📌 ${data.taskTitle} — ¡Listo!`,
        ``,
        `Progreso del proyecto:`,
        `${bar}  ${pct}% (${data.totalDone}/${data.totalTasks} tareas)`,
        data.totalDone === data.totalTasks
          ? `\n🏆 <b>¡Proyecto completado al 100%!</b> Gracias por confiar en Echo Metrics.`
          : '',
      ].filter(l => l !== '').join('\n'),
    )
  },

  // ── Lista de comandos del bot (3 versiones según momento) ───────
  devCommandList: (chatId: string, data: {
    name:    string
    type:    'welcome' | 'monthly' | 'thanks'
    baseUrl: string
  }) => {
    const commands = [
      `/acceder     — 🔐 Entrar al portal (magic link)`,
      `/tareas      — 📋 Ver tus tareas activas`,
      `/ganancias   — 💰 Resumen de ganancias del mes`,
      `/SATanas     — 🧾 Estado de documentos fiscales`,
      `/factura     — 📄 Cómo enviar una factura`,
      `/perfil      — 👤 Tu plan y estadísticas`,
      `/soporte     — 🆘 Contactar al equipo`,
      `/comandos    — 📋 Esta lista`,
    ].join('\n')

    if (data.type === 'welcome') {
      return sendWithButtons(chatId,
        [
          `👋 <b>Bienvenido a Echo Metrics, ${data.name}!</b>`,
          ``,
          `Tu cuenta fue aprobada. Aquí tienes todo lo que puedes hacer directamente desde este bot:`,
          ``,
          `<b>Comandos disponibles:</b>`,
          commands,
          ``,
          `Empieza escribiendo <b>/acceder</b> para entrar al portal y ver tus tareas. 🚀`,
        ].join('\n'),
        [[{ text: '🚀 Entrar al portal', callback_data: 'dev_quick_access' }]],
      )
    }

    if (data.type === 'monthly') {
      return send(chatId,
        [
          `📋 <b>Recordatorio mensual — Echo Metrics</b>`,
          ``,
          `Hola <b>${data.name}</b>! Estos son tus comandos disponibles:`,
          ``,
          commands,
          ``,
          `Escribe <b>/SATanas</b> para revisar el estado de tus documentos fiscales.`,
        ].join('\n'),
      )
    }

    // thanks — 3 meses
    return sendWithButtons(chatId,
      [
        `🏆 <b>3 meses con Echo Metrics — ¡Gracias, ${data.name}!</b>`,
        ``,
        `Ha sido un placer trabajar contigo. Seguimos creciendo juntos.`,
        ``,
        `Recuerda que tienes estos comandos disponibles en cualquier momento:`,
        ``,
        commands,
        ``,
        `Si tienes ideas para mejorar nuestro flujo de trabajo, escríbenos en <b>/soporte</b>. Tu opinión importa mucho.`,
      ].join('\n'),
      [[{ text: '💬 Dar feedback', callback_data: 'dev_feedback' }]],
    )
  },

  // ── Respuesta a /SATanas — estado fiscal del dev ──────────────
  devSATanas: (chatId: string, data: {
    name:        string
    fiscal:      { rfc: string | null; razon_social: string | null; clabe: string | null } | null
    docs:        Record<string, boolean>  // doc_type → uploaded
    baseUrl:     string
  }) => {
    const fiscalLines = data.fiscal
      ? [
          data.fiscal.rfc         ? `✅ RFC: <code>${data.fiscal.rfc}</code>` : `❌ RFC — no registrado`,
          data.fiscal.razon_social ? `✅ Razón Social: ${data.fiscal.razon_social}` : `❌ Razón Social — no registrada`,
          data.fiscal.clabe        ? `✅ CLABE registrada` : `❌ CLABE — no registrada`,
        ]
      : [`❌ Sin datos fiscales registrados`]

    const docLines = [
      data.docs['rfc_constancia']       ? `✅ Constancia SAT`         : `❌ Constancia SAT`,
      data.docs['ine']                  ? `✅ INE / Pasaporte`        : `❌ INE / Pasaporte`,
      data.docs['estado_cuenta']        ? `✅ Estado de Cuenta`       : `❌ Estado de Cuenta`,
      data.docs['contrato']             ? `✅ Contrato firmado`       : `❌ Contrato firmado`,
      data.docs['comprobante_domicilio'] ? `✅ Comprobante domicilio`  : `⚪ Comprobante domicilio (opcional)`,
    ]

    const allRequired = ['rfc_constancia','ine','estado_cuenta','contrato']
    const done = allRequired.filter(k => data.docs[k]).length

    return sendWithButtons(chatId,
      [
        `🧾 <b>SATanas — Estado Fiscal</b>`,
        ``,
        `👤 ${data.name}`,
        ``,
        `<b>Datos fiscales:</b>`,
        ...fiscalLines,
        ``,
        `<b>Documentos (${done}/4 obligatorios):</b>`,
        ...docLines,
        ``,
        done < 4
          ? `⚠️ Faltan documentos — los pagos están en espera hasta que estén completos.`
          : `✅ Todo en orden. Listo para recibir pagos.`,
      ].join('\n'),
      [[{ text: '📂 Subir / actualizar documentos', url: `${data.baseUrl}/dev/documentos` }]],
    )
  },

  // ── Notifica al dev qué documentos faltan para recibir su pago ──
  complianceFailure: (chatId: string, data: { taskTitle: string; missing: string[] }) => {
    const list = data.missing.map(m => `  ❌ ${m}`).join('\n')
    return send(chatId,
      [
        `⚠️ <b>Documentos pendientes para liberar tu pago</b>`,
        ``,
        `📌 ${data.taskTitle}`,
        ``,
        `Para procesar tu pago necesitamos que completes lo siguiente:`,
        ``,
        list,
        ``,
        `Sube tu información fiscal y factura en el portal:`,
        `👉 Escribe /acceder para entrar`,
      ].join('\n'),
    )
  },

  // ── Nuevo desarrollador registrado ──────────────────────────
  developerApplied: (chatId: string, data: {
    name: string
    email: string
    skills: string[]
    hours: string
    telegram?: string
    portfolio?: string
  }) =>
    send(
      chatId,
      [
        `👨‍💻 <b>Nuevo Desarrollador Registrado</b>`,
        ``,
        `👤 ${data.name}`,
        `📧 ${data.email}`,
        data.telegram ? `💬 Telegram: ${data.telegram}` : '',
        `🛠️ Skills: ${data.skills.join(', ')}`,
        `⏱️ Disponibilidad: ${data.hours} hrs/semana`,
        data.portfolio ? `🔗 Portfolio: ${data.portfolio}` : '',
      ].filter(Boolean).join('\n'),
    ),

  // ── Enviar magic link de acceso al portal dev ────────────────
  sendMagicLink: (chatId: string, data: { name: string; url: string }) =>
    sendWithButtons(chatId,
      [
        `🔐 <b>Acceso al Portal Dev</b>`,
        ``,
        `Hola <b>${data.name}</b>! Tu link de acceso está listo.`,
        `Es de un solo uso y expira en <b>15 minutos</b>.`,
      ].join('\n'),
      [[{ text: '🚀 Entrar al portal', url: data.url }]],
    ),

  // ── Solicitud de aprobación de pago alto (>$1,000 USD) ───────
  // Envía botones de Aprobar / Rechazar a Jorge.
  // Retorna el message_id para poder editar el mensaje después.
  paymentApprovalRequest: async (chatId: string, data: {
    taskId:     string
    taskTitle:  string
    devName:    string
    payUsd:     number
    clientName: string
  }): Promise<number | null> => {
    if (!TELEGRAM_BOT_TOKEN || !chatId) return null
    const res = await fetch(`${API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        parse_mode: 'HTML',
        text: [
          `💰 <b>APROBACIÓN DE PAGO REQUERIDA</b>`,
          ``,
          `🏢 ${data.clientName}`,
          `📌 ${data.taskTitle}`,
          `👨‍💻 Dev: ${data.devName}`,
          `💵 <b>$${data.payUsd.toFixed(2)} USD</b>`,
          ``,
          `⚠️ Pago mayor a $1,000 — requiere tu autorización.`,
          `El cliente ya aprobó el entregable. ¿Envías el SPEI?`,
        ].join('\n'),
        reply_markup: {
          inline_keyboard: [[
            { text: '✅ Aprobar SPEI', callback_data: `pay_approve_${data.taskId}` },
            { text: '❌ Rechazar',      callback_data: `pay_reject_${data.taskId}`  },
          ]],
        },
      }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return (json as { result?: { message_id?: number } }).result?.message_id ?? null
  },

  // ── Publicar tarea en el grupo de devs ───────────────────────
  // Devuelve el message_id para poder editarlo después (cuando la tomen)
  publishTaskToGroup: async (data: {
    taskId: string
    title: string
    domain: string
    description: string
    skills: string[]
    payUsd: number
    estimatedHours: number
    billing: 'one_time' | 'monthly_retainer'
  }): Promise<number | null> => {
    const groupId = process.env.TELEGRAM_DEV_GROUP_ID
    if (!TELEGRAM_BOT_TOKEN || !groupId) return null

    const billingLabel = data.billing === 'monthly_retainer' ? 'mensual' : 'pago único'
    const text = [
      `🆕 <b>TAREA DISPONIBLE</b>`,
      `━━━━━━━━━━━━━━━━━━━━━━`,
      `📌 ${data.title}`,
      `🏢 Cliente: <code>${data.domain}</code>`,
      `💰 $${data.payUsd} USD (${billingLabel})`,
      `⏱️ Estimado: ${data.estimatedHours} hrs`,
      `🛠️ Skills: ${data.skills.join(', ')}`,
      ``,
      data.description,
      ``,
      `─────────────────────`,
      `Para tomar esta tarea debes estar registrado.`,
      `Si no lo estás aún: @EchoMx_Bot → /registrar`,
    ].join('\n')

    const res = await fetch(`${API}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: groupId,
        text,
        parse_mode: 'HTML',
        reply_markup: {
          inline_keyboard: [
            [{ text: '✅ Aceptar tarea', callback_data: `claim_${data.taskId}` }],
          ],
        },
      }),
    })
    if (!res.ok) return null
    const json = await res.json()
    return json.result?.message_id ?? null
  },

  // ── Notifica al equipo cuando un dev toma una tarea ──────────
  taskClaimed: (chatId: string, data: {
    devName: string
    devTelegram: string
    taskTitle: string
    domain: string
  }) =>
    send(
      chatId,
      [
        `⚡ <b>Tarea Tomada</b>`,
        ``,
        `📌 ${data.taskTitle}`,
        `🏢 ${data.domain}`,
        `👤 Dev: ${data.devName} (@${data.devTelegram})`,
        ``,
        `Revisar entregable cuando lo suba en el portal.`,
      ].join('\n'),
    ),
}
