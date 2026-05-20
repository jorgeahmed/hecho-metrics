-- ============================================================
-- HECHO METRICS — Payment Tracking
-- Migración 004: columnas para el flujo pagado / devengado
-- ============================================================

-- tasks: referencia al dev externo + flujo de pagos
alter table public.tasks
  add column if not exists dev_app_id          uuid,              -- developer_applications.id
  add column if not exists project_price_usd   numeric(10,2),     -- lo que pagó el cliente
  add column if not exists client_authorized_at timestamptz,      -- cliente autorizó entrega
  add column if not exists paid_at             timestamptz;       -- SPEI enviado al dev

-- developer_applications: tier y métricas del mes
alter table public.developer_applications
  add column if not exists tier                text default 'starter',
  add column if not exists completed_this_month int  default 0;

-- Índices de consulta frecuente
create index if not exists idx_tasks_dev_app      on public.tasks(dev_app_id);
create index if not exists idx_tasks_payment_flow on public.tasks(status, client_authorized_at, paid_at);
create index if not exists idx_tasks_paid_at      on public.tasks(paid_at);
