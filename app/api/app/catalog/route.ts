import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('service_catalog')
    .select('id, name_es, slug, category, price_usd, billing, hours_monthly')
    .eq('is_active', true)
    .order('sort_order')

  return NextResponse.json({ services: data ?? [] })
}
