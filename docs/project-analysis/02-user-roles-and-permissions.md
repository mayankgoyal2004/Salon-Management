# 02 — User Roles and Permissions

**Source:** PRD §3, §7  
**Explicit roles:** 6  
**Access model:** Role-Based Access Control (RBAC) with salon and branch scope

---

## 1. Access Scope Levels

| Level | Description | Typical roles |
|---|---|---|
| **Platform** | All salons, subscription plans, platform revenue, global user admin | Super Admin |
| **Organization (Salon)** | All data under one salon tenant, including all branches | Salon Owner |
| **Branch** | Data for one (or assigned) branch only | Salon Manager (assumed), Receptionist |
| **Personal (Employee)** | Own appointments, attendance, commissions, performance | Staff / Stylist |
| **Self-service (Customer)** | Own profile, bookings, membership, loyalty | Customer |

Cross-organization access is forbidden except for Super Admin.  
Cross-branch access for non-Owner roles requires explicit assignment (see open questions Q-01, Q-02).

---

## 2. Role Catalog

### 2.1 Super Admin

| Attribute | Definition |
|---|---|
| Description | Platform-level operator of the SaaS product |
| Business responsibilities | Onboard/suspend salons; manage plans & subscriptions; monitor platform revenue; manage platform users/permissions |
| Login method | Email + password; OTP recommended (T) |
| Dashboard | Platform KPIs: salon count, MRR, active subscriptions, system health |
| Accessible modules | Salon Management, Subscriptions, Plans, Payment Management, User Management, Platform Reports, Settings |
| Restricted modules | Day-to-day salon POS/appointments (unless support impersonation — R/M) |
| CRUD | Full manage on platform entities; Read-all on salon metadata |
| Approval permissions | Activate / suspend / deactivate salon accounts |
| Data visibility | All tenants (platform scope) |
| Branch access | N/A (above branch) |
| Reports | Platform-wide reports |
| Settings | Platform settings |
| Can | Manage salons & billing plans; view platform revenue |
| Cannot | Be treated as a salon employee by default |

### 2.2 Salon Owner

| Attribute | Definition |
|---|---|
| Description | Full control of one salon business (tenant) |
| Business responsibilities | Configure salon; hire staff; set services/prices; oversee appointments, billing, inventory, suppliers, performance |
| Login method | Email/phone + password; OTP (T) |
| Dashboard | Revenue, appointments, people, insights (salon-wide / all branches) |
| Accessible modules | Entire Salon Admin Panel (PRD §7.2) |
| Restricted modules | Platform subscription plan definitions; other salons |
| CRUD | Manage across salon modules |
| Approval permissions | Leave (if enabled), refunds (recommended), role changes |
| Data visibility | All branches under own salon |
| Reports | All salon reports + consolidated + export |
| Settings | Full salon settings, roles/permissions, branches |
| Can | Everything within tenant except platform admin |
| Cannot | Access other tenants; define global SaaS plans |

### 2.3 Salon Manager

| Attribute | Definition |
|---|---|
| Description | Daily operations lead |
| Business responsibilities | Staff schedules; appointments; customers; track sales/expenses; operational reports |
| Login method | Same as staff users |
| Dashboard | Operational KPIs for assigned scope |
| Accessible modules (E) | Appointments, customers, schedules, sales, expenses, operational reports |
| Restricted modules (inferred T/R) | Subscription, role-matrix edit, salon delete, platform admin |
| Unclear (M) | Full inventory? Refunds? Settings? Single vs multi-branch? |
| Recommended decision | Branch-scoped Manager: appointments, POS, expenses, attendance approval, ops reports; no role permission editor |
| Data visibility | Assigned branch(es) only (recommended) |
| Reports | Operational reports with branch filter locked to assignment |
| Settings | Limited or none |

### 2.4 Receptionist

| Attribute | Definition |
|---|---|
| Description | Front desk |
| Business responsibilities | Register customers; create appointments; walk-ins/check-ins; invoices; accept payments; view customer info |
| Login method | Email/phone + password |
| Dashboard | Today’s appointments, check-in queue, quick POS |
| Accessible modules | Customers, Appointments, Calendar, POS/Billing, Transactions (read), limited customer history |
| Restricted modules | Staff salary, commission config, inventory procurement, salon settings, branches create, reports beyond daily ops (unless granted) |
| CRUD | Customers CRU; Appointments CRUD (status); Invoices/Payments Create+Read |
| Approval permissions | None by default (refunds require Manager/Owner — R) |
| Data visibility | Assigned branch |
| Reports | Optional daily sales / cash closing for own branch (R) |
| Settings | None |
| Can | Run front desk booking and checkout |
| Cannot | Change service catalogue prices; manage suppliers; edit roles |

### 2.5 Staff / Stylist

| Attribute | Definition |
|---|---|
| Description | Service delivery employee |
| Business responsibilities | Deliver services; update appointment status; mark attendance; view own commissions/performance |
| Login method | Email/phone + password |
| Dashboard | Today’s assigned appointments, earnings snapshot |
| Accessible modules | Staff Panel only (PRD §7.3) |
| Restricted modules | POS create, inventory, expenses, settings, other staff data, full CRM write |
| CRUD | Appointments: Read assigned + Update status; Attendance: Create own; Profile: Update limited fields |
| Approval permissions | None |
| Data visibility | Own records; customer details for assigned appointments only |
| Branch access | Assigned branch(es) |
| Reports | My commissions, my performance only |
| Settings | Own profile only |
| Can | Update service progress; check in/out attendance |
| Cannot | Create invoices; edit prices; view salon P&L |

### 2.6 Customer

| Attribute | Definition |
|---|---|
| Description | End client / guest |
| Business responsibilities | Self-book; manage own appointments; view membership/loyalty; submit reviews |
| Login method | Register/login; **guest booking allowed** (E) |
| Dashboard | Customer Home / offers |
| Accessible modules | Customer Panel (PRD §7.4) + public booking |
| Restricted modules | All admin/staff modules |
| CRUD | Own profile RU; Appointments create/cancel/reschedule own; Reviews create |
| Approval permissions | None |
| Data visibility | Own data only |
| Branch access | Can select any public branch of the salon when booking |
| Reports | None |
| Settings | Own profile / notification prefs (R) |
| Can | Book online; pay online/advance (E) |
| Cannot | See other customers; access POS backend |

---

## 3. Role Combination Guidance

| Decision | Recommendation | Rationale |
|---|---|---|
| Keep 6 PRD roles | **Yes** | Explicitly specified |
| Merge Owner + Manager | **No** | Different responsibility levels |
| Split Staff vs Stylist | **No for MVP** | PRD treats as one role |
| Add Accountant / Inventory Manager | **Optional later (R)** | Implement as permission packs under Owner, not new mandatory roles |
| Receptionist = Manager | **No** | Front desk vs ops leadership |

---

## 4. Permission Vocabulary

| Code | Meaning |
|---|---|
| C | Create |
| R | Read |
| U | Update |
| D | Delete / Deactivate |
| A | Approve |
| E | Export |
| M | Manage (full config + CRUD) |
| — | No access |
| ? | Unclear — see document 11 |

---

## 5. Role–Module Permission Matrix

| Module / Capability | Super Admin | Owner | Manager | Receptionist | Staff | Customer |
|---|---|---|---|---|---|---|
| Platform salons | M | — | — | — | — | — |
| Subscriptions / plans | M | R (own) | — | — | — | — |
| Platform reports | M/E | — | — | — | — | — |
| Salon profile | R (all) | M | R | — | — | R (public) |
| Salon settings | Platform | M | ? / limited | — | — | — |
| Branches | R | M | R (own) | R (own) | R (assigned) | R (select) |
| Roles & permissions | M (platform) | M (salon) | — | — | — | — |
| Employees | — | M | R/U schedule | R | R self | — |
| Attendance | — | M | M | — | C/R self | — |
| Leave | — | A/M | A/? | — | C self | — |
| Customers | — | M | CRUD | CRU | R assigned | R/U self |
| Services / categories | — | M | R (?U) | R | R | R |
| Packages | — | M | R | R | R | R |
| Appointments | — | M | CRUD | CRUD | RU status | CRU own |
| Calendar | — | R | R | R | R own | — |
| POS / invoices | — | M | CRU | CRU | — | R own |
| Payments | — | M | CRU | C/R | — | Online pay |
| Refunds | — | M/A | A/? | — / ? | — | — |
| Transactions | — | R/E | R/E | R | — | — |
| Inventory | — | M | ? | — | — | — |
| Suppliers / PO | — | M | ? | — | — | — |
| Expenses | — | M | CRU | — | — | — |
| Commissions | — | M | R | — | R self | — |
| Memberships | — | M | R/U | R / redeem? | — | R self |
| Loyalty | — | M | R/U | redeem? | — | R self |
| Notifications config | Platform | M | — | — | — | prefs R |
| Reports | Platform | All + E | Ops + E | Limited? | Personal | — |
| Reviews | — | R | R | R | R | C |
| Audit logs | M | R | — | — | — | — |
| Backups | M | Settings view | — | — | — | — |

---

## 6. Restricted Actions (Hard Rules)

1. No role except Super Admin may read another salon’s data.  
2. Staff cannot create invoices or alter prices.  
3. Customer cannot access admin APIs even if guessing IDs (IDOR protection).  
4. Receptionist cannot edit salary or commission %.  
5. Deactivated/suspended salon users cannot login (except Super Admin).  
6. Guest customers only access booking token-scoped resources.

---

## 7. Login & Session Rules (E + T)

| Rule | Detail | Source |
|---|---|---|
| Auth mechanism | JWT + OTP verification | E |
| Password storage | Strong one-way hash (bcrypt/argon2) | T |
| Session | Access token short-lived; refresh token rotated | T |
| Role in token | `role`, `salonId`, `branchIds[]`, `permissions[]` | T |
| Post-login routing | Role → panel home (Admin / Staff / Customer / Super Admin) | E screens |

---

## 8. Dashboard Access by Role

| Role | Dashboard content |
|---|---|
| Super Admin | Platform revenue, salon statuses, subscriptions |
| Owner | Revenue, appointments, people, insights (multi-branch) |
| Manager | Today’s ops, sales, staff availability (branch) |
| Receptionist | Today’s bookings, walk-in quick actions, checkout queue |
| Staff | My appointments today, commission snapshot |
| Customer | Upcoming booking, offers, loyalty balance |

---

## 9. Open Permission Decisions

See `11-missing-requirements-and-questions.md`:

- **Q-01** Owner vs Manager boundaries  
- **Q-02** Multi-branch employees  
- **Q-09** Refund approval authority  

Until answered, implement Owner full; Manager branch ops without settings/role editor; Receptionist front desk; Staff personal; Customer self-service.
