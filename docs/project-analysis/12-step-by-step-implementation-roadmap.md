# 12 — Step-by-Step Implementation Roadmap

Ordered by dependency. Aligns with PRD MVP Phases 1–3, expanded into engineering phases.

**Legend:** `[P]` = can run in parallel with sibling tasks after prerequisites.

---

## Phase 1 — Requirement Finalization

**Objective:** Lock Critical business rules before build.  
**Modules:** None (process).  
**Prerequisites:** PRD + this analysis pack.  

### Tasks
- 1.1 Answer Q-01 to Q-06 in decision log  
- 1.2 Confirm MVP P1 scope vs P2/P3 cut line  
- 1.3 Confirm tax (Q-05) and commission (Q-06) formulas  
- 1.4 Sign acceptance interpretation for §14  

**Deliverables:** Decision log; updated docs 02/05/06 if needed.  
**Completion:** All Critical questions answered.

---

## Phase 2 — Architecture & Database Design

**Objective:** Freeze contracts.  
**Prerequisites:** Phase 1.  

### Tasks
- 2.1 Finalize ER + Prisma schema draft  
- 2.2 Publish OpenAPI draft for P1 endpoints  
- 2.3 Document tenant + branch security model  
- 2.4 `[P]` Wireframe P1 screens (dashboard, appointments, CRM, POS)  
- 2.5 Environment & secret strategy  

**Deliverables:** Schema, OpenAPI, architecture ADR.  
**Completion:** Schema review approved; no Critical open questions remaining.

---

## Phase 3 — Project Setup & Infrastructure

**Objective:** Runnable monorepo skeleton.  
**Prerequisites:** Phase 2.  
**Modules:** Tooling.  

### Tasks
- 3.1 Create `apps/api` (NestJS or Express) + `apps/web` (Next.js + Tailwind)  
- 3.2 PostgreSQL + Prisma setup; migration tooling  
- 3.3 CI lint/test/build  
- 3.4 `[P]` S3 bucket stub; email provider stub  
- 3.5 Logging, config, healthcheck `/health`  
- 3.6 Seed script structure  

**DB:** Empty migrations pipeline ready.  
**APIs:** Health only.  
**Frontend:** App shells + routing placeholders.  
**Testing:** CI green.  
**Completion:** Local `api` + `web` boot against Postgres.

---

## Phase 4 — Authentication & Authorization

**Objective:** Secure role login (REQ-AC-001/011).  
**Prerequisites:** Phase 3.  
**Modules:** M01.  

### Tasks
- 4.1 Tables: users, roles, permissions, joins; seed 6 roles  
- 4.2 Register/login/password hash  
- 4.3 JWT access + refresh  
- 4.4 OTP request/verify  
- 4.5 RBAC guards + permission decorator/middleware  
- 4.6 `[P]` Login/OTP UI + role redirect  
- 4.7 Permission seed matrix from doc 02  

**Permissions:** Auth permissions + role bootstrap.  
**Testing:** Login per role; invalid OTP; suspended flag hook ready.  
**Completion:** Each role can authenticate and hit a gated hello endpoint.

---

## Phase 5 — Organization & Branch Management

**Objective:** Tenant + branches (REQ-AC-002/012 foundation).  
**Prerequisites:** Phase 4.  
**Modules:** M02 (salon profile), M03 (basic), M18 settings core.  

### Tasks
- 5.1 Salons + salon_settings tables/APIs  
- 5.2 Owner salon profile UI  
- 5.3 Branches CRUD + default branch on salon create  
- 5.4 Tenant middleware (force salon_id)  
- 5.5 `[P]` Super Admin minimal salon list/suspend/activate  
- 5.6 Currency/tax settings fields (even if tax engine later)  

**Note:** Full subscription plans → Phase 19.  
**Completion:** Owner configures profile; data tagged by salon; cross-tenant test fails closed.

---

## Phase 6 — Employee & Permission Management

**Objective:** Staff master data + branch assignment.  
**Prerequisites:** Phase 5.  
**Modules:** M08 (profiles), RBAC binding.  

### Tasks
- 6.1 Employees CRUD + link optional user  
- 6.2 Assign role + branches + services (services may stub until Phase 8)  
- 6.3 Shifts model/API  
- 6.4 Attendance check-in/out  
- 6.5 Leave requests + approval (per Q-10)  
- 6.6 `[P]` Staff & Attendance UI; Staff profile page  

**Completion:** Owner creates stylist; stylist logs into Staff panel shell.

---

## Phase 7 — Customer Management

**Objective:** CRM (REQ-AC-005).  
**Prerequisites:** Phase 5. **Parallel OK with Phase 6 after 5.**  
**Modules:** M06.  

### Tasks
- 7.1 Customers + addresses  
- 7.2 Unique mobile per salon  
- 7.3 Deactivate flow  
- 7.4 `[P]` Customers list/detail UI  
- 7.5 History endpoints stub (fill after appointments/POS)  

**Completion:** Create/search/edit/deactivate customers.

---

## Phase 8 — Services & Scheduling Foundations

**Objective:** Catalogue + skill mapping (REQ-AC-006).  
**Prerequisites:** Phase 6 (for staff mapping).  
**Modules:** M07.  

### Tasks
- 8.1 Categories + services CRUD  
- 8.2 Duration/price; image upload to S3  
- 8.3 Employee–service mapping  
- 8.4 Soft deactivate  
- 8.5 `[P]` Services/Categories UI  
- 8.6 Optional: basic packages  
- 8.7 Branch price overrides if multi-branch enabled early  

**Completion:** Owner configures bookable services with staff eligibility.

---

## Phase 9 — Appointment Management

**Objective:** Core booking + conflict prevention (REQ-AC-003/004/009).  
**Prerequisites:** Phases 6–8.  
**Modules:** M05, M04 widgets start.  

### Tasks
- 9.1 Availability engine (shifts − appointments − leave)  
- 9.2 Create appointment + lines; transactional conflict check  
- 9.3 Status transitions API  
- 9.4 Reschedule / cancel  
- 9.5 Walk-in path  
- 9.6 Calendar APIs day/week/month  
- 9.7 `[P]` Appointments list, create, calendar, detail UI  
- 9.8 Staff “My Appointments” status actions  
- 9.9 Dashboard appointment counters  

**Testing:** Overlap 409; concurrent booking; staff sees only assigned.  
**Completion:** Desk + staff flows work; conflicts blocked.

---

## Phase 10 — POS & Billing

**Objective:** Invoicing (REQ-AC-007).  
**Prerequisites:** Phase 7 + 8; Phase 9 for appointment link.  
**Modules:** M09.  

### Tasks
- 10.1 Invoices + items; number sequences per salon  
- 10.2 Discounts; tax engine per Q-05  
- 10.3 Link appointment on complete → draft/open invoice  
- 10.4 PDF generation  
- 10.5 `[P]` POS UI multi-line checkout  
- 10.6 Price snapshots  

**Completion:** Receptionist generates invoice from services/products (products may be stub until Phase 12).

---

## Phase 11 — Payments & Refunds

**Objective:** Collect & reconcile (REQ-AC-008).  
**Prerequisites:** Phase 10.  
**Modules:** M10.  

### Tasks
- 11.1 Payments multi-method; partial/advance  
- 11.2 Invoice status partial/paid  
- 11.3 Refunds per Q-09  
- 11.4 Payment history / transactions UI  
- 11.5 `[P]` Razorpay order + webhook (stub OK if online booking later)  
- 11.6 Receipt share hook (WhatsApp later)  

**Completion:** Full and partial pay; refund; reconciliation report basic.

---

## Phase 12 — Inventory & Products (MVP P2)

**Objective:** Stock control.  
**Prerequisites:** Phase 10 for sale decrement.  
**Modules:** M11.  

### Tasks
- 12.1 Products, categories, inventory per branch  
- 12.2 Suppliers + purchase orders + receive  
- 12.3 Decrement on product sale  
- 12.4 Min stock + low-stock event  
- 12.5 `[P]` Inventory/Suppliers UI  
- 12.6 Stock transfer if Q-03 approved  

**Completion:** Stock moves correctly; alerts fire.

---

## Phase 13 — Commissions, Expenses, Staff Finance (P2)

**Objective:** REQ-OBJ-04 automation.  
**Prerequisites:** Phase 11; staff commission %.  
**Modules:** M12/M13.  

### Tasks
- 13.1 Commission calculator job per Q-06  
- 13.2 Staff commissions API + Staff UI  
- 13.3 Expenses CRUD  
- 13.4 Cash closing report  
- 13.5 Commission report  

**Completion:** Completed paid services produce commission rows.

---

## Phase 14 — Reports & Analytics

**Objective:** Owner sales reports (REQ-AC-010) + broader set.  
**Prerequisites:** Phases 9–11 minimum; 12–13 for full set.  
**Modules:** M16, M04 insights.  

### Tasks
- 14.1 P1: daily/monthly sales, appointments, payments  
- 14.2 Export PDF/Excel  
- 14.3 Branch filters + consolidated (Owner)  
- 14.4 `[P]` Remaining PRD reports as data allows  
- 14.5 Dashboard revenue/insights widgets  

**Completion:** Owner exports sales report; Manager sees branch-scoped ops reports.

---

## Phase 15 — Notifications & Automation (P2 WhatsApp)

**Objective:** Confirmations/reminders/low stock.  
**Prerequisites:** Appointments + payments; settings.  
**Modules:** M15.  

### Tasks
- 15.1 Notification outbox + worker  
- 15.2 Email + In-App templates  
- 15.3 Reminder cron  
- 15.4 WhatsApp Business API integration  
- 15.5 SMS gateway for OTP/fallback  
- 15.6 `[P]` Notification settings UI  

**Completion:** Booking creates confirmation message; reminder job runs.

---

## Phase 16 — Membership & Loyalty (P2)

**Prerequisites:** Customers + payments.  
**Modules:** M14.  

### Tasks
- 16.1 Membership plans + customer memberships  
- 16.2 Loyalty earn on payment / redeem at POS  
- 16.3 Renewal reminders  
- 16.4 `[P]` Admin + customer views  

**Completion:** Points balance updates; membership expiry reminder enqueued.

---

## Phase 17 — Multi-Branch Hardening (P2)

**Prerequisites:** Branches exist; modules branch-aware.  
**Modules:** M03 advanced.  

### Tasks
- 17.1 Branch switcher + scoped queries audit  
- 17.2 Branch service prices  
- 17.3 Compare + consolidated reports  
- 17.4 Assign managers; Manager scope tests  
- 17.5 Isolation regression suite  

**Completion:** Two-branch salon demo passes compare reports without leakage.

---

## Phase 18 — Settings & Configuration Polish

**Prerequisites:** Core modules.  
**Modules:** M18.  

### Tasks
- 18.1 All PRD settings sections wired  
- 18.2 Cancellation policy enforcement  
- 18.3 Invoice template config  
- 18.4 Role permission settings UI (Owner)  
- 18.5 Backup settings display / export  

---

## Phase 19 — Online Booking, Customer App, Subscriptions (P3)

**Modules:** M17, M02 subscriptions, mobile.  

### Tasks
- 19.1 Public booking site (11-step flow)  
- 19.2 Guest + login booking; online/advance pay  
- 19.3 Customer panel pages  
- 19.4 `[P]` Flutter/RN app against same APIs  
- 19.5 Subscription plans, limits, platform billing  
- 19.6 Advanced analytics / marketing (as prioritized)  

---

## Phase 20 — Testing, Security Audit, Deployment

**Objective:** Production readiness (all REQ-AC-*).  
**Prerequisites:** P1 features complete at minimum.  

### Tasks
- 20.1 Execute testing strategy (doc 13)  
- 20.2 Tenant/branch isolation audit  
- 20.3 Payment reconciliation drill  
- 20.4 Backup + restore drill (REQ-AC-014)  
- 20.5 Performance pass on calendar/reports  
- 20.6 Deploy to staging → production  
- 20.7 Monitoring & alerts live  

**Completion criteria:** All §14 checkboxes signed; Critical bugs zero; backups verified.

---

## Parallelization Map

| After | Parallel tracks |
|---|---|
| Phase 5 | Phase 6 (employees) ∥ Phase 7 (customers) |
| Phase 8 | Frontend services UI ∥ availability spike |
| Phase 9 | Staff appointment UI ∥ desk calendar UI |
| Phase 10–11 | PDF work ∥ Razorpay spike |
| Phase 12 | Inventory UI ∥ commission design |
| Phase 15 | WhatsApp ∥ email independently |
| Phase 19 | Public web booking ∥ mobile app |

---

## Definition of Project Completion (Initial Production)

Matches PRD §14: secure role login; salon profile; appointments + conflict prevention; CRM; services/prices; invoices; payment reconcile; staff assigned view; sales reports; permissions enforced; salon isolation; responsive UI; backup/recovery implemented.
