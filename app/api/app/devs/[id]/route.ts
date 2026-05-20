// PATCH /api/app/devs/[id]  — aprobar o rechazar desarrollador
import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { telegram, sendDM } from '@/lib/telegram/bot'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const { action } = await req.json() // 'approve' | 'reject'

  const supabase = await createServiceClient()

  const { data: dev } = await supabase
    .from('developer_applications')
    .select('name, email, telegram_chat_id')
    .eq('id', id)
    .single()

  if (!dev) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })

  const newStatus = action === 'approve' ? 'approved' : 'rejected'
  await supabase
    .from('developer_applications')
    .update({ status: newStatus, approved_by: appUser.full_name, approved_at: new Date().toISOString() })
    .eq('id', id)

  // Notificar al dev por Telegram si tiene chat_id
  if (dev.telegram_chat_id) {
    if (action === 'approve') {
      const baseUrl = process.env.NEXT_PUBLIC_URL ?? 'http://localhost:3000'

      // 1ª notificación: bienvenida + lista completa de comandos
      await telegram.devCommandList(String(dev.telegram_chat_id), {
        name:    dev.name,
        type:    'welcome',
        baseUrl,
      }).catch(() => {})

      // Marcar como enviado
      await supabase.from('developer_applications')
        .update({ cmd_list_sent_count: 1, cmd_list_last_sent_at: new Date().toISOString() })
        .eq('id', id)
    } else {
      await sendDM(dev.telegram_chat_id,
        `❌ <b>Solicitud no aprobada</b>\n\n` +
        `Hola <b>${dev.name}</b>, en este momento no tenemos disponibilidad para tu perfil.\n` +
        `Te contactaremos si surge algo que encaje con tus habilidades.`
      )
    }
  }

  return NextResponse.json({ success: true, status: newStatus })
}
