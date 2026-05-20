import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('deals')
    .select(`
      id, title, value_usd, stage, created_at, won_at, lost_at, notes, stripe_payment_link,
      client:client_id ( id, company_name, website_url, portal_token ),
      services:deal_services (
        price_usd, quantity,
        service:service_id ( name_es, billing )
      )
    `)
    .order('created_at', { ascending: false })
    .limit(100)

  return NextResponse.json({ deals: data ?? [] })
}

export async function PATCH(req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const { id, stage, notes } = await req.json()
  if (!id) return NextResponse.json({ error: 'id requerido' }, { status: 400 })

  const supabase = await createServiceClient()
  const update: Record<string, unknown> = {}
  if (stage) update.stage = stage
  if (notes !== undefined) update.notes = notes
  if (stage === 'lost') update.lost_at = new Date().toISOString()

  await supabase.from('deals').update(update).eq('id', id)
  return NextResponse.json({ success: true })
}
