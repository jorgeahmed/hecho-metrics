import { NextRequest, NextResponse } from 'next/server'
import { getAppUser } from '@/lib/app/session'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(_req: NextRequest) {
  const appUser = await getAppUser()
  if (!appUser) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

  const supabase = await createServiceClient()
  const { data } = await supabase
    .from('developer_applications')
    .select('id,name,email,telegram,telegram_chat_id,skills,hours_week,portfolio_url,message,status,created_at')
    .order('created_at', { ascending: false })
    .limit(100)

  return NextResponse.json({ devs: data ?? [] })
}
