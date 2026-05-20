-- ============================================================
-- OAUTH CONNECTIONS
-- Tokens de plataformas externas, cifrados en la app
-- ============================================================

create table if not exists oauth_connections (
  id                uuid primary key default gen_random_uuid(),
  developer_id      uuid not null references developer_applications(id) on delete cascade,
  platform          text not null,               -- 'github' | 'gitlab' | 'linkedin'
  access_token_enc  text not null,               -- AES-256-GCM encrypted
  refresh_token_enc text,
  token_type        text not null default 'bearer',
  scope             text,
  expires_at        timestamptz,
  platform_user_id  text,
  platform_username text,
  platform_name     text,
  avatar_url        text,
  connected_at      timestamptz not null default now(),
  last_sync_at      timestamptz,

  unique (developer_id, platform)
);

-- Índice para lookup por dev
create index if not exists oauth_connections_developer_id
  on oauth_connections (developer_id);

-- RLS: solo service role puede leer/escribir (tokens son sensibles)
alter table oauth_connections enable row level security;

create policy "service role full access oauth"
  on oauth_connections for all
  using (auth.role() = 'service_role');
