-- ============================================================
-- HECHO METRICS — Developer Portal Tables
-- Migración 003: Tablas del portal de desarrolladores externos
-- ============================================================

-- ── 1. Developer Applications (formulario de la landing) ─────
create table if not exists public.developer_applications (
  id                 uuid primary key default uuid_generate_v4(),
  name               text not null,
  email              text not null unique,
  telegram           text,                          -- @username (texto)
  telegram_chat_id   bigint unique,                 -- ID numérico del chat en Telegram
  phone              text,
  skills             text[] not null default '{}',
  hours_week         text not null,                 -- '5-10' | '10-20' | '20-30' | '30+'
  portfolio_url      text,
  message            text,
  status             text not null default 'pending', -- pending | approved | rejected | active
  approved_by        text,                           -- nombre o email del admin que aprobó
  approved_at        timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create trigger trg_developer_apps_updated
  before update on public.developer_applications
  for each row execute function public.set_updated_at();

-- ── 2. Developer Subscriptions (cobro mensual) ───────────────
create table if not exists public.developer_subscriptions (
  id             uuid primary key default uuid_generate_v4(),
  developer_id   uuid not null references public.developer_applications(id) on delete cascade,
  tier           text not null,                     -- starter | pro | agency
  amount_usd     numeric(8,2) not null,
  status         text not null default 'pending',   -- pending | paid | failed
  stripe_payment_id text,
  paid_at        timestamptz not null default now(),
  created_at     timestamptz not null default now()
);

-- ── 3. Dev Auth Tokens (magic links, un solo uso, 15 min) ────
create table if not exists public.dev_auth_tokens (
  id             uuid primary key default uuid_generate_v4(),
  developer_id   uuid not null references public.developer_applications(id) on delete cascade,
  token          text not null unique,
  expires_at     timestamptz not null,
  used_at        timestamptz,
  created_at     timestamptz not null default now()
);

-- Auto-limpiar tokens expirados después de 24 horas
-- (opcional, se puede hacer manualmente)

-- ── 4. Dev Sessions (sesiones activas del portal) ────────────
create table if not exists public.dev_sessions (
  id             uuid primary key default uuid_generate_v4(),
  developer_id   uuid not null references public.developer_applications(id) on delete cascade,
  session_token  text not null unique,
  expires_at     timestamptz not null,
  created_at     timestamptz not null default now()
);

-- ── 5. Columna extra en tasks para mensaje del grupo TG ──────
alter table public.tasks
  add column if not exists telegram_group_message_id bigint,
  add column if not exists pay_usd numeric(10,2);    -- pago real al dev (post-aprobación)

-- ── 6. Índices ────────────────────────────────────────────────
create index if not exists idx_dev_apps_telegram_chat
  on public.developer_applications(telegram_chat_id);

create index if not exists idx_dev_apps_status
  on public.developer_applications(status);

create index if not exists idx_dev_sessions_token
  on public.dev_sessions(session_token);

create index if not exists idx_dev_tokens_token
  on public.dev_auth_tokens(token);

create index if not exists idx_dev_subs_developer
  on public.developer_subscriptions(developer_id, paid_at);

-- ── 7. RLS — Las tablas de devs las maneja el service_role ───
-- El service_role (usado en las APIs del servidor) bypasea RLS.
-- Habilitamos RLS pero dejamos acceso al service_role intacto.
alter table public.developer_applications  enable row level security;
alter table public.developer_subscriptions enable row level security;
alter table public.dev_auth_tokens         enable row level security;
alter table public.dev_sessions            enable row level security;

-- Nadie desde el cliente anónimo puede leer estas tablas directamente.
-- Todo el acceso es vía API routes del servidor (service_role).
-- Si en el futuro necesitas políticas específicas, agrégalas aquí.
