// ============================================================
// HECHO METRICS — Developer Applications API
// GET  /api/developers  → lista de requisiciones abiertas
// POST /api/developers  → registrar solicitud de desarrollador
//
// Tabla Supabase requerida (ejecutar en SQL Editor):
//   create table developer_applications (
//     id           uuid primary key default gen_random_uuid(),
//     name         text not null,
//     email        text not null,
//     telegram     text,
//     phone        text,
//     skills       text[] not null default '{}',
//     hours_week   text not null,
//     portfolio_url text,
//     message      text,
//     status       text not null default 'pending',
//     created_at   timestamptz not null default now()
//   );
// ============================================================

import { NextRequest, NextResponse } from 'next/server'
import { telegram } from '@/lib/telegram/bot'
import { createServiceClient } from '@/lib/supabase/server'

export interface Requisition {
  id: string
  title: string
  description: string
  skills: string[]
  pay_type: 'hourly' | 'fixed'
  pay_min: number
  pay_max: number
  currency: string
  hours_min: number
  hours_max: number
  hours_label: string
  engagement: 'part_time' | 'project_based'
  status: 'open' | 'filled'
}

const OPEN_REQUISITIONS: Requisition[] = [
  {
    id: 'dev-nextjs',
    title: 'Desarrollador Next.js / React',
    description:
      'Construimos sitios web para restaurantes y negocios locales. Buscamos alguien para proyectos recurrentes de 1–3 semanas, con posibilidad de trabajo continuo.',
    skills: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS'],
    pay_type: 'hourly',
    pay_min: 20,
    pay_max: 30,
    currency: 'USD',
    hours_min: 10,
    hours_max: 20,
    hours_label: '10–20 hrs / semana',
    engagement: 'part_time',
    status: 'open',
  },
  {
    id: 'dev-wordpress',
    title: 'Desarrollador WordPress / PHP',
    description:
      'Clientes con sitios WordPress que necesitan temas personalizados, plugins a medida y optimizaciones de rendimiento. Proyectos cortos y bien definidos.',
    skills: ['WordPress', 'PHP', 'WooCommerce', 'Elementor', 'CSS'],
    pay_type: 'hourly',
    pay_min: 15,
    pay_max: 22,
    currency: 'USD',
    hours_min: 5,
    hours_max: 15,
    hours_label: '5–15 hrs / semana',
    engagement: 'project_based',
    status: 'open',
  },
  {
    id: 'dev-seo',
    title: 'Especialista SEO Técnico',
    description:
      'Auditorías técnicas, implementación de Schema Markup, optimización de Core Web Vitals y estrategias de link building para clientes locales.',
    skills: ['SEO On-Page', 'Google Search Console', 'Schema Markup', 'PageSpeed', 'Analytics'],
    pay_type: 'hourly',
    pay_min: 18,
    pay_max: 28,
    currency: 'USD',
    hours_min: 10,
    hours_max: 20,
    hours_label: '10–20 hrs / semana',
    engagement: 'part_time',
    status: 'open',
  },
  {
    id: 'dev-fullstack',
    title: 'Desarrollador Full-Stack (Node.js + React)',
    description:
      'Desarrollo de features para nuestra plataforma interna (ERP / CRM) y automatizaciones de marketing. Stack: Next.js, Supabase, PostgreSQL, Stripe, Telegram API.',
    skills: ['Node.js', 'React', 'Supabase', 'PostgreSQL', 'APIs REST'],
    pay_type: 'hourly',
    pay_min: 25,
    pay_max: 38,
    currency: 'USD',
    hours_min: 15,
    hours_max: 25,
    hours_label: '15–25 hrs / semana',
    engagement: 'part_time',
    status: 'open',
  },
]

export async function GET() {
  return NextResponse.json({ requisitions: OPEN_REQUISITIONS })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, email, telegram: tgHandle, phone, skills, hours_week, portfolio_url, message } = body

  if (!name || !email || !Array.isArray(skills) || skills.length === 0 || !hours_week) {
    return NextResponse.json({ error: 'Faltan campos requeridos' }, { status: 400 })
  }

  // Guardar en DB (no bloqueante si falla)
  try {
    const supabase = await createServiceClient()
    await supabase.from('developer_applications').insert({
      name,
      email,
      telegram: tgHandle || null,
      phone: phone || null,
      skills,
      hours_week,
      portfolio_url: portfolio_url || null,
      message: message || null,
      status: 'pending',
    })
  } catch {
    // No bloqueamos si la tabla aún no existe
  }

  // Notificar al admin
  const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID
  if (adminChatId) {
    telegram.developerApplied(adminChatId, {
      name,
      email,
      skills,
      hours: hours_week,
      telegram: tgHandle,
      portfolio: portfolio_url,
    }).catch(() => {})
  }

  return NextResponse.json({ success: true })
}
