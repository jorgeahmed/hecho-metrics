// POST /api/app/finanzas/[taskId]/unlock
// Desbloquea un pago que fue bloqueado por intento no autorizado en Telegram

import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { taskId } = await params
  const supabase = await createServiceClient()

  await supabase
    .from('tasks')
    .update({ payment_locked: false, payment_lock_reason: null, payment_lock_at: null })
    .eq('id', taskId)

  await supabase.from('payment_audit_log').insert({
    task_id:  taskId,
    actor:    appUser.full_name ?? 'admin',
    action:   'payment_unlocked',
    metadata: { unlocked_by: appUser.full_name },
  })

  return NextResponse.json({ success: true })
}
