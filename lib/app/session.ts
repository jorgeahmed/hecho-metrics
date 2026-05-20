// Obtiene el usuario y perfil del equipo interno desde Supabase Auth
import { createClient } from '@/lib/supabase/server'

export interface AppUser {
  id: string
  email: string
  full_name: string
  role: 'admin' | 'sales' | 'ops' | 'accountant' | 'freelancer'
}

export async function getAppUser(): Promise<AppUser | null> {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, full_name, role, email')
      .eq('id', user.id)
      .single()

    if (!profile) return null
    return profile as AppUser
  } catch {
    return null
  }
}
