// POST /api/app/credentials/[id]/approve
// Jorge aprueba (o rechaza) una solicitud de acceso de un dev
// Efectos: notifica al dev por Telegram, setea expires_at a 30 min

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

const ACCESS_MINUTES = 30

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id: requestId } = await params
  const { action } = await req.json() // 'approve' | 'reject'

  const supabase = await createServiceClient()

  const { data: request } = await supabase
    .from('credential_access_requests')
    .select(`
      id, developer_id, status,
      credential:credential_id ( label, platform, client:client_id ( company_name ) )
    `)
    .eq('id', requestId)
    .single()

  if (!request) return NextResponse.json({ error: 'Solicitud no encontrada' }, { status: 404 })
  if (request.status !== 'pending') return NextResponse.json({ error: 'Ya fue procesada' }, { status: 400 })

  const now       = new Date()
  const expiresAt = new Date(now.getTime() + ACCESS_MINUTES * 60 * 1000).toISOString()
  const newStatus = action === 'approve' ? 'approved' : 'rejected'

  await supabase.from('credential_access_requests').update({
    status:      newStatus,
    approved_by: appUser.email,
    approved_at: now.toISOString(),
    expires_at:  action === 'approve' ? expiresAt : null,
  }).eq('id', requestId)

  // Notificar al dev
  const { data: dev } = await supabase
    .from('developer_applications')
    .select('telegram_chat_id, name')
    .eq('id', request.developer_id)
    .single()

  const cred    = request.credential as { label?: string; platform?: string; client?: { company_name?: string } } | null
  const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

  if (dev?.telegram_chat_id) {
    if (action === 'approve') {
      await sendDM(dev.telegram_chat_id,
        [
          `🔓 <b>Acceso aprobado</b>`,
          ``,
          `📌 ${cred?.label ?? 'Credencial'} — ${cred?.client?.company_name ?? ''}`,
          `⏱ Válido por <b>${ACCESS_MINUTES} minutos</b>`,
          ``,
          `Entra al portal y ve a tu tarea para ver la credencial:`,
          `${baseUrl}/dev/dashboard`,
        ].join('\n')
      ).catch(() => {})
    } else {
      await sendDM(dev.telegram_chat_id,
        `❌ <b>Acceso denegado</b>\n\nTu solicitud para "${cred?.label}" fue rechazada.\nContacta al equipo para más información.`
      ).catch(() => {})
    }
  }

  return NextResponse.json({ success: true, status: newStatus, expires_at: expiresAt })
}
