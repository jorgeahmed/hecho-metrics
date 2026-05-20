-- ============================================================
-- HECHO METRICS — Schema completo v1.0
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pg_trgm";
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================
create type user_role as enum ('admin','sales','ops','accountant','freelancer');
create type lead_status as enum ('new','contacted','qualified','disqualified');
create type deal_stage as enum ('new_lead','contacted','audit_sent','negotiation','won','lost');
create type project_status as enum ('pending_payment','active','paused','completed','cancelled');
create type task_status as enum ('backlog','in_progress','review','approved','blocked');
create type billing_type as enum ('one_time','monthly_retainer');
create type service_category as enum ('web_dev','technical_seo','local_seo','toast_pos','crm_erp');
create type payment_order_status as enum ('pending','approved','paid');
create type notification_channel as enum ('telegram','email','in_app');
create type audit_issue_severity as enum ('critical','warning','info');

-- ============================================================
-- USERS (extends Supabase auth.users)
-- ============================================================
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  email       text not null unique,
  role        user_role not null default 'ops',
  telegram_id text,
  hourly_rate numeric(10,2),
  skills      text[] default '{}',
  is_active   boolean not null default true,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ============================================================
-- SERVICE CATALOG
-- ============================================================
create table public.service_catalog (
  id            uuid primary key default uuid_generate_v4(),
  category      service_category not null,
  slug          text not null unique,
  name_es       text not null,
  name_en       text not null,
  activities_es text not null,
  activities_en text not null,
  price_usd     numeric(10,2) not null,
  billing       billing_type not null default 'one_time',
  hours_monthly int,             -- para retainer: horas/mes
  hours_weekly  int,             -- para retainer: horas/semana
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- Task templates por servicio
create table public.task_templates (
  id              uuid primary key default uuid_generate_v4(),
  service_id      uuid not null references public.service_catalog(id) on delete cascade,
  title           text not null,
  description     text,
  estimated_hours numeric(6,2) not null default 1,
  sort_order      int not null default 0
);

-- ============================================================
-- CLIENTS & LEADS
-- ============================================================
create table public.clients (
  id               uuid primary key default uuid_generate_v4(),
  company_name     text not null,
  contact_name     text not null,
  email            text not null,
  phone            text,
  website_url      text,
  city             text,
  country          text default 'MX',
  rfc              text,
  stripe_customer  text,
  gdrive_folder_id text,
  gdrive_folder_url text,
  portal_token     text unique default encode(gen_random_bytes(32), 'hex'),
  notes            text,
  created_by       uuid references public.profiles(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.leads (
  id              uuid primary key default uuid_generate_v4(),
  name            text not null,
  email           text not null,
  phone           text,
  website_url     text not null,
  business_type   text,
  source          text default 'landing_audit',
  status          lead_status not null default 'new',
  audit_report_url text,
  converted_to    uuid references public.clients(id),
  created_at      timestamptz not null default now()
);

-- ============================================================
-- CRM — DEALS
-- ============================================================
create table public.deals (
  id                   uuid primary key default uuid_generate_v4(),
  client_id            uuid not null references public.clients(id) on delete restrict,
  assigned_to          uuid references public.profiles(id),
  title                text not null,
  value_usd            numeric(12,2) not null default 0,
  stage                deal_stage not null default 'new_lead',
  stripe_payment_link  text,
  stripe_payment_id    text,
  contract_url         text,
  notes                text,
  lost_reason          text,
  won_at               timestamptz,
  lost_at              timestamptz,
  expected_close       date,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create table public.deal_services (
  id         uuid primary key default uuid_generate_v4(),
  deal_id    uuid not null references public.deals(id) on delete cascade,
  service_id uuid not null references public.service_catalog(id),
  quantity   int not null default 1,
  price_usd  numeric(10,2) not null,
  unique(deal_id, service_id)
);

-- Actividad del CRM (timeline)
create table public.deal_activities (
  id         uuid primary key default uuid_generate_v4(),
  deal_id    uuid not null references public.deals(id) on delete cascade,
  user_id    uuid references public.profiles(id),
  type       text not null, -- 'note','stage_change','email_sent','call'
  body       text,
  metadata   jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================
-- ERP — PROJECTS
-- ============================================================
create table public.projects (
  id               uuid primary key default uuid_generate_v4(),
  deal_id          uuid references public.deals(id),
  client_id        uuid not null references public.clients(id),
  name             text not null,
  status           project_status not null default 'active',
  gdrive_folder_id text,
  gdrive_folder_url text,
  stripe_sub_id    text,
  monthly_value    numeric(12,2),
  one_time_value   numeric(12,2),
  start_date       date not null default current_date,
  end_date         date,
  total_hours_est  numeric(8,2) default 0,
  total_hours_real numeric(8,2) default 0,
  created_by       uuid references public.profiles(id),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table public.project_services (
  id         uuid primary key default uuid_generate_v4(),
  project_id uuid not null references public.projects(id) on delete cascade,
  service_id uuid not null references public.service_catalog(id),
  quantity   int not null default 1,
  price_usd  numeric(10,2) not null
);

-- ============================================================
-- TASKS / TICKETS
-- ============================================================
create table public.tasks (
  id              uuid primary key default uuid_generate_v4(),
  project_id      uuid not null references public.projects(id) on delete cascade,
  title           text not null,
  description     text,
  status          task_status not null default 'backlog',
  tags            text[] default '{}',
  assigned_to     uuid references public.profiles(id),
  estimated_hours numeric(6,2) default 0,
  actual_hours    numeric(6,2) default 0,
  due_date        date,
  subcontract     boolean not null default false,
  sort_order      int not null default 0,
  created_by      uuid references public.profiles(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Registro de horas por sesión de trabajo
create table public.time_logs (
  id          uuid primary key default uuid_generate_v4(),
  task_id     uuid not null references public.tasks(id) on delete cascade,
  user_id     uuid not null references public.profiles(id),
  hours       numeric(5,2) not null,
  note        text,
  logged_at   timestamptz not null default now()
);

create table public.task_comments (
  id         uuid primary key default uuid_generate_v4(),
  task_id    uuid not null references public.tasks(id) on delete cascade,
  user_id    uuid references public.profiles(id),
  body       text not null,
  created_at timestamptz not null default now()
);

create table public.deliverables (
  id          uuid primary key default uuid_generate_v4(),
  task_id     uuid not null references public.tasks(id) on delete cascade,
  uploaded_by uuid references public.profiles(id),
  file_name   text not null,
  file_url    text not null,
  approved    boolean,
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- FREELANCERS & PAYMENT ORDERS
-- ============================================================
create table public.freelancer_profiles (
  id           uuid primary key references public.profiles(id) on delete cascade,
  specialty    text[],
  portfolio_url text,
  bank_info    jsonb, -- { bank, account, clabe }
  available    boolean not null default true
);

create table public.payment_orders (
  id            uuid primary key default uuid_generate_v4(),
  task_id       uuid not null references public.tasks(id),
  freelancer_id uuid not null references public.profiles(id),
  amount_usd    numeric(10,2) not null,
  status        payment_order_status not null default 'pending',
  approved_by   uuid references public.profiles(id),
  paid_at       timestamptz,
  notes         text,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- CONTRACTS
-- ============================================================
create table public.contracts (
  id           uuid primary key default uuid_generate_v4(),
  deal_id      uuid references public.deals(id),
  client_id    uuid not null references public.clients(id),
  pdf_url      text,
  signed_at    timestamptz,
  signed_by    text,
  created_by   uuid references public.profiles(id),
  created_at   timestamptz not null default now()
);

-- ============================================================
-- AUDIT REPORTS (landing page audits)
-- ============================================================
create table public.audit_reports (
  id              uuid primary key default uuid_generate_v4(),
  lead_id         uuid references public.leads(id),
  domain          text not null,
  scores          jsonb not null, -- { performance, seo, accessibility, best_practices }
  issues          jsonb not null, -- array of { type, severity, title, description, fix_service_id }
  recommended_services jsonb,    -- services + prices to fix issues
  total_fix_price numeric(10,2),
  pdf_url         text,
  created_at      timestamptz not null default now()
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table public.notifications (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid not null references public.profiles(id),
  channel    notification_channel not null default 'in_app',
  title      text not null,
  body       text not null,
  link       text,
  read_at    timestamptz,
  sent_at    timestamptz,
  created_at timestamptz not null default now()
);

-- ============================================================
-- TRIGGERS — updated_at automático
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger trg_clients_updated before update on public.clients
  for each row execute function public.set_updated_at();
create trigger trg_deals_updated before update on public.deals
  for each row execute function public.set_updated_at();
create trigger trg_projects_updated before update on public.projects
  for each row execute function public.set_updated_at();
create trigger trg_tasks_updated before update on public.tasks
  for each row execute function public.set_updated_at();

-- ============================================================
-- TRIGGER — Sumar horas reales al actualizar time_logs
-- ============================================================
create or replace function public.update_task_hours()
returns trigger language plpgsql as $$
begin
  update public.tasks
  set actual_hours = (
    select coalesce(sum(hours), 0)
    from public.time_logs
    where task_id = coalesce(new.task_id, old.task_id)
  )
  where id = coalesce(new.task_id, old.task_id);
  return new;
end;
$$;

create trigger trg_update_task_hours
after insert or update or delete on public.time_logs
for each row execute function public.update_task_hours();

-- ============================================================
-- TRIGGER — Actualizar horas del proyecto cuando cambia task
-- ============================================================
create or replace function public.update_project_hours()
returns trigger language plpgsql as $$
begin
  update public.projects
  set
    total_hours_est  = (select coalesce(sum(estimated_hours), 0) from public.tasks where project_id = new.project_id),
    total_hours_real = (select coalesce(sum(actual_hours), 0)    from public.tasks where project_id = new.project_id)
  where id = new.project_id;
  return new;
end;
$$;

create trigger trg_update_project_hours
after insert or update of estimated_hours, actual_hours on public.tasks
for each row execute function public.update_project_hours();

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table public.profiles        enable row level security;
alter table public.clients         enable row level security;
alter table public.leads           enable row level security;
alter table public.deals           enable row level security;
alter table public.deal_services   enable row level security;
alter table public.deal_activities enable row level security;
alter table public.projects        enable row level security;
alter table public.tasks           enable row level security;
alter table public.time_logs       enable row level security;
alter table public.deliverables    enable row level security;
alter table public.payment_orders  enable row level security;
alter table public.contracts       enable row level security;
alter table public.notifications   enable row level security;
alter table public.audit_reports   enable row level security;
alter table public.service_catalog enable row level security;
alter table public.task_templates  enable row level security;

-- Helper: obtener rol del usuario actual
create or replace function public.current_user_role()
returns user_role language sql security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

-- service_catalog: lectura pública
create policy "catalog_public_read" on public.service_catalog for select using (true);

-- profiles: cada uno ve el suyo; admin ve todos
create policy "profiles_own" on public.profiles for select
  using (id = auth.uid() or public.current_user_role() = 'admin');

-- clients: admin, sales, ops ven todos; accountant solo para contabilidad
create policy "clients_internal" on public.clients for select
  using (public.current_user_role() in ('admin','sales','ops','accountant'));

-- leads: admin y sales
create policy "leads_sales" on public.leads for select
  using (public.current_user_role() in ('admin','sales'));

-- deals: admin y sales
create policy "deals_sales" on public.deals for select
  using (public.current_user_role() in ('admin','sales'));

-- projects: admin, ops, accountant
create policy "projects_ops" on public.projects for select
  using (public.current_user_role() in ('admin','ops','accountant'));

-- tasks: admin, ops; freelancer solo los asignados a él
create policy "tasks_ops" on public.tasks for select
  using (
    public.current_user_role() in ('admin','ops')
    or (public.current_user_role() = 'freelancer' and assigned_to = auth.uid())
  );

-- payment_orders: admin, accountant, el freelancer dueño
create policy "payment_orders_finance" on public.payment_orders for select
  using (
    public.current_user_role() in ('admin','accountant')
    or freelancer_id = auth.uid()
  );

-- notifications: solo las propias
create policy "notifications_own" on public.notifications for select
  using (user_id = auth.uid());

-- task_templates: lectura pública (admins y ops las crean)
create policy "task_templates_read" on public.task_templates for select using (true);
create policy "task_templates_write" on public.task_templates for all
  using (public.current_user_role() in ('admin','ops'));

-- deal_services: mismos permisos que deals
create policy "deal_services_read" on public.deal_services for select
  using (public.current_user_role() in ('admin','sales'));
create policy "deal_services_write" on public.deal_services for all
  using (public.current_user_role() in ('admin','sales'));

-- deal_activities: admin y sales
create policy "deal_activities_read" on public.deal_activities for select
  using (public.current_user_role() in ('admin','sales'));
create policy "deal_activities_write" on public.deal_activities for insert
  with check (public.current_user_role() in ('admin','sales'));

-- freelancer_profiles: admin ve todo, freelancer ve el suyo
alter table public.freelancer_profiles enable row level security;
create policy "freelancer_profiles_read" on public.freelancer_profiles for select
  using (public.current_user_role() in ('admin','ops') or id = auth.uid());

-- contracts: admin y sales
create policy "contracts_read" on public.contracts for select
  using (public.current_user_role() in ('admin','sales'));

-- audit_reports: admin y sales
create policy "audit_reports_internal" on public.audit_reports for select
  using (public.current_user_role() in ('admin','sales'));
-- Inserción pública (landing anónima crea reportes via service_role)
create policy "audit_reports_insert" on public.audit_reports for insert
  with check (true);

-- service_catalog: solo admin puede modificar
create policy "catalog_admin_write" on public.service_catalog for all
  using (public.current_user_role() = 'admin');

-- time_logs: quien la creó, o admin/ops
create policy "time_logs_read" on public.time_logs for select
  using (public.current_user_role() in ('admin','ops') or user_id = auth.uid());
create policy "time_logs_insert" on public.time_logs for insert
  with check (public.current_user_role() in ('admin','ops','freelancer'));

-- deliverables: ops y el freelancer asignado
create policy "deliverables_read" on public.deliverables for select
  using (public.current_user_role() in ('admin','ops') or uploaded_by = auth.uid());
create policy "deliverables_insert" on public.deliverables for insert
  with check (public.current_user_role() in ('admin','ops','freelancer'));

-- ============================================================
-- INDEXES
-- ============================================================
create index idx_leads_status        on public.leads(status);
create index idx_deals_stage         on public.deals(stage);
create index idx_deals_client        on public.deals(client_id);
create index idx_projects_client     on public.projects(client_id);
create index idx_projects_status     on public.projects(status);
create index idx_tasks_project       on public.tasks(project_id);
create index idx_tasks_assigned      on public.tasks(assigned_to);
create index idx_tasks_status        on public.tasks(status);
create index idx_time_logs_task      on public.time_logs(task_id);
create index idx_notifications_user  on public.notifications(user_id, read_at);
create index idx_audit_domain        on public.audit_reports(domain);
