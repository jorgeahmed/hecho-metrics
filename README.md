# Hecho Metrics — SEO Agency SaaS Platform

Full-stack multi-tenant SaaS built for SEO agencies. Handles client onboarding, automated audits, CRM, ERP, finance tracking, and a developer portal — all from a single Next.js codebase.

## Tech Stack

- **Frontend**: Next.js 15 (App Router) · TypeScript · Tailwind CSS · shadcn/ui
- **Backend**: Next.js API Routes · Server Actions
- **Database**: Supabase (PostgreSQL + Row Level Security)
- **Auth**: Supabase Auth · 2FA for finance module
- **Integrations**: Google PageSpeed API · Google Drive · GitHub API · Telegram Bot
- **Routing**: Multi-tenant subdomain routing (`app.*` / `dev.*`)

## Architecture

```
app/
├── (public)/         # Landing, Nosotros, Cómo Funciona, Legal
├── portal/           # Client portal (authenticated)
├── app/              # Internal team dashboard
│   ├── crm/          # Client relationship management
│   ├── erp/          # Project & operations tracking
│   └── finanzas/     # Finance module with 2FA
└── dev/              # Developer portal (freelancer access)

lib/
├── audit/            # PageSpeed-powered SEO audit engine
├── google/           # Drive API integration
├── telegram/         # Bot notifications
└── oauth/            # OAuth state management
```

## Key Features

- **SEO Audit Engine** — automated Core Web Vitals analysis via Google PageSpeed API
- **Client Portal** — project status, deliverables, and invoice tracking per client
- **CRM** — lead pipeline, contact management, and activity log
- **ERP** — project phases, task assignments, and team capacity
- **Finance Module** — income/expense tracking with 2FA protection
- **Developer Portal** — scoped access for freelance contributors
- **Telegram Notifications** — real-time alerts for client activity and system events

## Local Development

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY,
#          TELEGRAM_BOT_TOKEN, OAUTH_STATE_SECRET, etc.

# Run Supabase migrations
npx supabase db push

# Start dev server
npm run dev
```

## Database Schema

Migrations live in `supabase/migrations/`. Key tables:

| Table | Purpose |
|---|---|
| `profiles` | User accounts linked to Supabase Auth |
| `clients` | Agency clients with status tracking |
| `projects` | Active projects per client |
| `service_catalog` | Billable service definitions (bilingual EN/ES) |
| `oauth_connections` | Google / GitHub OAuth tokens |
| `dev_sessions` | Developer portal access sessions |

## Environment Variables

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
OAUTH_STATE_SECRET=
```

---

Built by [Jorge G. Lopez Laveaga](https://github.com/jorgeahmed) — Senior Technology & Infrastructure PM
