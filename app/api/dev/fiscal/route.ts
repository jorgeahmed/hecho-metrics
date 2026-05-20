// GET  /api/dev/fiscal  — lee perfil fiscal del dev
// POST /api/dev/fiscal  — guarda/actualiza perfil fiscal

import { NextRequest, NextResponse } from 'next/server'
import { getDevSession } from '@/lib/dev/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET() {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('developer_fiscal_info')
    .select('*')
    .eq('developer_id', session.developer_id)
    .maybeSingle()

  return NextResponse.json({ fiscal: data ?? null })
}

export async function POST(req: NextRequest) {
  const session = await getDevSession()
  if (!session) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const body = await req.json()
  const { rfc, razon_social, regimen_fiscal, clabe, banco } = body

  const supabase = await createServiceClient()
  await supabase
    .from('developer_fiscal_info')
    .upsert({
      developer_id:   session.developer_id,
      rfc:            rfc            ?? null,
      razon_social:   razon_social   ?? null,
      regimen_fiscal: regimen_fiscal ?? null,
      clabe:          clabe          ?? null,
      banco:          banco          ?? null,
      updated_at:     new Date().toISOString(),
    }, { onConflict: 'developer_id' })

  return NextResponse.json({ success: true })
}
