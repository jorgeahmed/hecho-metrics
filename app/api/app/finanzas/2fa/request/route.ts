// POST /api/app/finanzas/2fa/request
// Genera OTP de 6 dígitos y lo envía al Telegram de Jorge.
// Solo el usuario autenticado puede solicitar su propio OTP.

import { NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'
import { sendDM } from '@/lib/telegram/bot'

const OTP_TTL_MS   = 10 * 60 * 1000  // 10 minutos
const JORGE_TG_ID  = process.env.TELEGRAM_JORGE_CHAT_ID!

export async function POST() {
  const user = await getAppUser()
  if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()

  // Invalidar OTPs previos del usuario
  await supabase
    .from('finanzas_2fa_sessions')
    .delete()
    .eq('user_id', user.id)
    .is('verified_at', null)

  // Generar OTP
  const otp       = String(Math.floor(100000 + Math.random() * 900000))
  const expiresAt = new Date(Date.now() + OTP_TTL_MS).toISOString()

  await supabase.from('finanzas_2fa_sessions').insert({
    user_id:    user.id,
    otp_code:   otp,
    expires_at: expiresAt,
  })

  // Enviar por Telegram solo a Jorge
  if (!JORGE_TG_ID || JORGE_TG_ID === 'xxxx') {
    return NextResponse.json({ error: 'Telegram no configurado' }, { status: 500 })
  }

  const sent = await sendDM(
    JORGE_TG_ID,
    [
      `🔐 <b>Código de acceso — Finanzas</b>`,
      ``,
      `Tu código de verificación es:`,
      ``,
      `<code>${otp}</code>`,
      ``,
      `⏱ Válido por 10 minutos.`,
      `Si no solicitaste este código, cambia tu contraseña inmediatamente.`,
    ].join('\n')
  )

  if (!sent) {
    // Eliminar el OTP recién creado para que no quede huérfano
    await supabase.from('finanzas_2fa_sessions').delete().eq('user_id', user.id).is('verified_at', null)
    return NextResponse.json(
      { error: 'No se pudo enviar el código por Telegram. Asegúrate de haber iniciado conversación con @EchoMx_Bot.' },
      { status: 503 }
    )
  }

  return NextResponse.json({ success: true, expires_in: OTP_TTL_MS / 1000 })
}
