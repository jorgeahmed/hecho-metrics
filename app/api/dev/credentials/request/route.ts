// POST /api/dev/credentials/request
// Dev solicita acceso temporal a una credencial del cliente
// Notifica automáticamente a Jorge por Telegram con botón de aprobar

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { credential_id, task_id, reason } = await req.json()
  if (!credential_id) return NextResponse.json({ error: 'credential_id requerido' }, { status: 400 })

  const supabase = await createServiceClient()

  // Verificar que la credencial existe
  const { data: cred } = await supabase
    .from('client_credentials')
    .select(`id, label, platform, url,
      client:client_id ( id, company_name )`)
    .eq('id', credential_id)
    .single()

  if (!cred) return NextResponse.json({ error: 'Credencial no encontrada' }, { status: 404 })

  // Verificar que no hay solicitud pendiente activa
  const { data: existing } = await supabase
    .from('credential_access_requests')
    .select('id, status, expires_at')
    .eq('credential_id', credential_id)
    .eq('developer_id', session.developer_id)
    .in('status', ['pending', 'approved'])
    .maybeSingle()

  if (existing) {
    if (existing.status === 'approved' && existing.expires_at && new Date(existing.expires_at) > new Date()) {
      return NextResponse.json({ already_approved: true, request_id: existing.id })
    }
    if (existing.status === 'pending') {
      return NextResponse.json({ already_pending: true, request_id: existing.id })
    }
  }

  // Crear solicitud
  const { data: request } = await supabase
    .from('credential_access_requests')
    .insert({
      credential_id,
      developer_id: session.developer_id,
      task_id:      task_id || null,
      reason:       reason || null,
      status:       'pending',
    })
    .select('id')
    .single()

  if (!request) return NextResponse.json({ error: 'Error creando solicitud' }, { status: 500 })

  // Notificar a Jorge con botón de aprobar en el webhook del bot
  const client = cred.client as { company_name?: string } | null
  const notify = [
    process.env.TELEGRAM_JORGE_CHAT_ID,
    process.env.TELEGRAM_ADMIN_CHAT_ID,
  ].filter((v, i, a) => v && v !== 'xxxx' && a.indexOf(v) === i) as string[]

  const baseUrl  = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'
  const approveUrl = `${baseUrl}/api/app/credentials/${request.id}/approve`

  for (const chatId of notify) {
    await sendDM(Number(chatId),
      [
        `🔐 <b>Solicitud de acceso a credencial</b>`,
        ``,
        `👨‍💻 Dev: <b>${session.name}</b>`,
        `🏢 Cliente: ${client?.company_name ?? '—'}`,
        `🔑 Credencial: ${cred.label} (${cred.platform})`,
        cred.url ? `🌐 ${cred.url}` : '',
        reason ? `💬 Motivo: ${reason}` : '',
        ``,
        `⏱ Acceso válido por 30 min si apruebas.`,
        ``,
        `Aprueba en la app:`,
        `${baseUrl}/app/projects`,
      ].filter(Boolean).join('\n')
    ).catch(() => {})
  }

  return NextResponse.json({ success: true, request_id: request.id })
}
