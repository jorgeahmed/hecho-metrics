import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('projects')
    .select(`
      id, name, status, start_date, one_time_value, monthly_value,
      client:client_id ( company_name, website_url, portal_token ),
      tasks:tasks ( id, status, pay_usd, paid_at, client_authorized_at )
    `)
    .in('status', ['active', 'paused'])
    .order('start_date', { ascending: false })
    .limit(50)

  return NextResponse.json({ projects: data ?? [] })
}
