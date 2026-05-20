// ============================================================
// HECHO METRICS — Global TypeScript Types
// ============================================================

export type UserRole = 'admin' | 'sales' | 'ops' | 'accountant' | 'freelancer'
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'disqualified'
export type DealStage = 'new_lead' | 'contacted' | 'audit_sent' | 'negotiation' | 'won' | 'lost'
export type ProjectStatus = 'pending_payment' | 'active' | 'paused' | 'completed' | 'cancelled'
export type TaskStatus = 'backlog' | 'in_progress' | 'review' | 'approved' | 'blocked'
export type BillingType = 'one_time' | 'monthly_retainer'
export type ServiceCategory = 'web_dev' | 'technical_seo' | 'local_seo' | 'toast_pos' | 'crm_erp'
export type PaymentOrderStatus = 'pending' | 'approved' | 'paid'
export type AuditIssueSeverity = 'critical' | 'warning' | 'info'

// ─── Database Models ────────────────────────────────────────

export interface Profile {
  id: string
  full_name: string
  email: string
  role: UserRole
  telegram_id: string | null
  hourly_rate: number | null
  skills: string[]
  is_active: boolean
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface ServiceCatalogItem {
  id: string
  category: ServiceCategory
  slug: string
  name_es: string
  name_en: string
  activities_es: string
  activities_en: string
  price_usd: number
  billing: BillingType
  hours_monthly: number | null
  hours_weekly: number | null
  sort_order: number
  is_active: boolean
}

export interface TaskTemplate {
  id: string
  service_id: string
  title: string
  description: string | null
  estimated_hours: number
  sort_order: number
}

export interface Client {
  id: string
  company_name: string
  contact_name: string
  email: string
  phone: string | null
  website_url: string | null
  city: string | null
  country: string
  rfc: string | null
  stripe_customer: string | null
  gdrive_folder_id: string | null
  gdrive_folder_url: string | null
  portal_token: string
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface Lead {
  id: string
  name: string
  email: string
  phone: string | null
  website_url: string
  business_type: string | null
  source: string
  status: LeadStatus
  audit_report_url: string | null
  converted_to: string | null
  created_at: string
}

export interface Deal {
  id: string
  client_id: string
  assigned_to: string | null
  title: string
  value_usd: number
  stage: DealStage
  stripe_payment_link: string | null
  stripe_payment_id: string | null
  contract_url: string | null
  notes: string | null
  lost_reason: string | null
  won_at: string | null
  lost_at: string | null
  expected_close: string | null
  created_at: string
  updated_at: string
  // joined
  client?: Client
  assigned_profile?: Profile
  services?: DealService[]
}

export interface DealService {
  id: string
  deal_id: string
  service_id: string
  quantity: number
  price_usd: number
  service?: ServiceCatalogItem
}

export interface Project {
  id: string
  deal_id: string | null
  client_id: string
  name: string
  status: ProjectStatus
  gdrive_folder_id: string | null
  gdrive_folder_url: string | null
  stripe_sub_id: string | null
  monthly_value: number | null
  one_time_value: number | null
  start_date: string
  end_date: string | null
  total_hours_est: number
  total_hours_real: number
  created_by: string | null
  created_at: string
  updated_at: string
  // joined
  client?: Client
  tasks?: Task[]
}

export interface Task {
  id: string
  project_id: string
  title: string
  description: string | null
  status: TaskStatus
  tags: string[]
  assigned_to: string | null
  estimated_hours: number
  actual_hours: number
  due_date: string | null
  subcontract: boolean
  sort_order: number
  created_by: string | null
  created_at: string
  updated_at: string
  // joined
  assigned_profile?: Profile
  time_logs?: TimeLog[]
  deliverables?: Deliverable[]
}

export interface TimeLog {
  id: string
  task_id: string
  user_id: string
  hours: number
  note: string | null
  logged_at: string
  profile?: Profile
}

export interface PaymentOrder {
  id: string
  task_id: string
  freelancer_id: string
  amount_usd: number
  status: PaymentOrderStatus
  approved_by: string | null
  paid_at: string | null
  notes: string | null
  created_at: string
  task?: Task
  freelancer?: Profile
}

export interface Deliverable {
  id: string
  task_id: string
  uploaded_by: string | null
  file_name: string
  file_url: string
  approved: boolean | null
  approved_by: string | null
  approved_at: string | null
  created_at: string
}

// ─── Audit System ────────────────────────────────────────────

export interface AuditIssue {
  type: string          // 'performance' | 'seo' | 'accessibility' | 'missing_schema' | ...
  severity: AuditIssueSeverity
  title: string
  description: string
  fix_service_slug: string | null
  fix_price_usd: number | null
}

export interface AuditScores {
  performance: number
  seo: number
  accessibility: number
  best_practices: number
}

export interface AuditReport {
  id: string
  lead_id: string | null
  domain: string
  scores: AuditScores
  issues: AuditIssue[]
  recommended_services: RecommendedService[] | null
  total_fix_price: number | null
  pdf_url: string | null
  created_at: string
}

export interface RecommendedService {
  service: ServiceCatalogItem
  reason: string
  issues_fixed: string[]
  market_price_usd: number   // precio típico agencia americana
  savings_usd: number
  savings_pct: number
}

// ─── Contract ───────────────────────────────────────────────

export interface ContractData {
  client: Client
  services: DealService[]
  deal: Deal
  total_usd: number
  payment_terms: string
  start_date: string
  issued_by: string
  issued_date: string
}

// ─── API Payloads ────────────────────────────────────────────

export interface LeadFormPayload {
  name: string
  email: string
  phone?: string
  website_url: string
  business_type?: string
}

export interface AuditRequestPayload {
  domain: string
  email: string
}

export interface CreateDealPayload {
  client_id: string
  title: string
  service_ids: { id: string; quantity: number }[]
  expected_close?: string
  notes?: string
}

export interface LogHoursPayload {
  task_id: string
  hours: number
  note?: string
}
