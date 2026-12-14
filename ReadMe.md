# Glamora — Salon Management (Phase 1)

Salon Owner dashboard (frontend + backend) for the Glamora product.  
Schema is **branch-ready** (default branch seeded), but multi-branch UI is deferred.

## Stack

| Layer | Tech |
|---|---|
| Web | Next.js 15, Tailwind, Recharts |
| API | Express + TypeScript |
| DB | PostgreSQL + Prisma |
| Cache | Redis (dashboard summary) |
| Auth | JWT (Salon Owner) |

## Project layout

```
apps/api          Backend API
apps/web          Salon Owner panel (Glamora UI)
prisma/schema.prisma
prisma/seeds/     Separate seed modules
docker-compose.yml  Postgres + Redis
docs/project-analysis/  PRD analysis pack
```

## Quick start

### 1) Infra

```bash
docker compose up -d
```

### 2) Install

```bash
npm install
```

### 3) Database

```bash
npm run db:push
npm run db:seed
```

### 4) Run

```bash
# terminal 1
npm run dev:api

# terminal 2
npm run dev:web
```

- Web: http://localhost:3000  
- API: http://localhost:4000/health  

### Demo login

- Email: `salonowner@glamora.com`  
- Password: `Owner@123`

## Seeds (separate files)

| File | Purpose |
|---|---|
| `prisma/seeds/01-roles.ts` | Roles & permissions |
| `prisma/seeds/02-salon.ts` | Salon + **default branch** |
| `prisma/seeds/03-users.ts` | Owner user |
| `prisma/seeds/04-services.ts` | Categories & services |
| `prisma/seeds/05-staff-customers.ts` | Staff + customers |
| `prisma/seeds/06-appointments-payments.ts` | Appointments, invoices, payments, activity |
| `prisma/seeds/index.ts` | Orchestrator |

## Phase 1 Owner API

All mutating/list endpoints use **Zod** validation. HTTP access is logged on `npm run dev`.

| Area | Methods | Base path |
|---|---|---|
| Auth | POST login, GET me | `/api/v1/auth` |
| Dashboard | GET summary | `/api/v1/dashboard` |
| Customers | CRUD + history + deactivate | `/api/v1/customers` |
| Services | CRUD + categories | `/api/v1/services` |
| Staff | CRUD | `/api/v1/staff` |
| Appointments | CRUD lifecycle, calendar, availability | `/api/v1/appointments` |
| Billing | invoices + payments | `/api/v1/billing` |
| Reports | sales, appointments, staff, services, payments | `/api/v1/reports/:type` |
| Settings | salon profile + settings | `/api/v1/salon`, `/api/v1/settings` |

### Cron (node-cron)
- Every 15 min: appointment reminders (~2h ahead) → `notifications` outbox
- Daily 08:00 IST: birthday greetings
- Daily 00:05 IST: dashboard cache bust

### Dev logs
- Structured `[INFO]/` / `[WARN]` / `[ERROR]` lines
- Request log: `METHOD /path → status (ms)`
- Redis down: **one** warning (no reconnect spam)
- Root `npm run dev` uses `concurrently` (api + web) on Windows

Optional query on many routes: `?branchId=` (schema-ready; UI later).

## Branch strategy (now vs later)

- Every salon gets a **Main Branch** row at seed time.
- Appointments / invoices / payments / employee assignments already store `branch_id`.
- Owner dashboard currently aggregates **all branches** (single default branch in Phase 1).
- Branch switcher / multi-location UI comes later.

## Docs

See [`docs/project-analysis/README.md`](./docs/project-analysis/README.md).
