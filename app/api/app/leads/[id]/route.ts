// PATCH /api/app/leads/[id] — actualizar estado del lead
import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id } = await params
  const { status } = await req.json()

  const validStatuses = ['new', 'contacted', 'qualified', 'disqualified']
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: 'Estado inválido' }, { status: 400 })
  }

  const supabase = await createServiceClient()
  await supabase.from('leads').update({ status }).eq('id', id)

  return NextResponse.json({ success: true })
}
