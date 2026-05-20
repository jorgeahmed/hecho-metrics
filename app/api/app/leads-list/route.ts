import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('leads')
    .select('id,name,email,phone,website_url,source,status,audit_report_url,created_at')
    .order('created_at', { ascending: false })
    .limit(100)

  return NextResponse.json({ leads: data ?? [] })
}
