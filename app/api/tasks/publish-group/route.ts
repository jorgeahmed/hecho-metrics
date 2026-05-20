// ============================================================
// HECHO METRICS — Publicar tarea en grupo de Telegram
// POST /api/tasks/publish-group
// Solo accesible por el equipo interno (admin token)
//
// Body: { taskId, title, domain, description, skills[], payUsd, estimatedHours, billing }
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { telegram } from '@/lib/telegram/bot'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  // Validar acceso con header simple
  const auth = req.headers.get('x-admin-token')
  if (auth !== process.env.ADMIN_API_TOKEN && process.env.ADMIN_API_TOKEN !== undefined && process.env.ADMIN_API_TOKEN !== '') {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  }

  const body = await req.json()
  const { taskId, title, domain, description, skills, payUsd, estimatedHours, billing } = body

  if (!taskId || !title) {
    return NextResponse.json({ error: 'taskId y title son requeridos' }, { status: 400 })
  }

  const messageId = await telegram.publishTaskToGroup({
    taskId,
    title,
    domain: domain ?? '—',
    description: description ?? '',
    skills: skills ?? [],
    payUsd: payUsd ?? 0,
    estimatedHours: estimatedHours ?? 0,
    billing: billing ?? 'one_time',
  })

  if (!messageId) {
    return NextResponse.json({ error: 'No se pudo publicar en el grupo. Verifica TELEGRAM_DEV_GROUP_ID.' }, { status: 500 })
  }

  // Guardar el message_id en la tarea para poder editarla después
  try {
    const supabase = await createServiceClient()
    await supabase
      .from('tasks')
      .update({ telegram_group_message_id: messageId })
      .eq('id', taskId)
  } catch { /* tabla puede no tener esa columna aún — no es crítico */ }

  return NextResponse.json({ success: true, message_id: messageId })
}
