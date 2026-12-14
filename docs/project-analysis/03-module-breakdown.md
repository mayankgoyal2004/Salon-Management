# 03 — Module Breakdown

Modules included are those required by the PRD. Items labeled **R** are recommendations, not mandatory.

---

## Module Index

| Code | Module | MVP phase |
|---|---|---|
| M01 | Authentication & Authorization | P1 |
| M02 | Salon (Tenant) & Subscriptions | P1 profile / P3 full SaaS |
| M03 | Branch Management | P2 (basic branch entity earlier if needed) |
| M04 | Dashboard | P1 |
| M05 | Appointment Management | P1 |
| M06 | Customer Management (CRM) | P1 |
| M07 | Service Management | P1 |
| M08 | Staff Management | P1 |
| M09 | POS & Billing | P1 |
| M10 | Payments & Refunds | P1 |
| M11 | Inventory & Purchasing | P2 |
| M12 | Financial Management (Expenses, Cash Closing, P&L) | P1 basic / P2 full |
| M13 | Commission Management | P2 |
| M14 | Membership & Loyalty | P2 |
| M15 | Notifications | P1 email stub / P2 WhatsApp |
| M16 | Reports & Analytics | P1 basic / P2–P3 advanced |
| M17 | Online Booking (Customer) | P3 |
| M18 | System Settings | P1 |
| M19 | Audit Logs | P1 (security) |
| M20 | Reviews & Feedback | P2/P3 with customer app |

---

## M01 — Authentication & Authorization

1. **Overview:** Login, OTP, JWT sessions, RBAC.  
2. **Business objective:** Secure, role-correct access.  
3. **Roles:** All.  
4. **Permissions:** `auth.login`, role-specific gates.  
5. **Features:** Login, register (customer), OTP, refresh, logout, password reset, permission checks.  
6. **Submodules:** Identity, OTP, RBAC, session.  
7. **Functional reqs:** REQ-ROLE-*, REQ-NFR-005/006/007, REQ-AC-001/011.  
8. **UI:** `/login`, `/otp`, `/register`, `/forgot-password`.  
9. **Forms:** email/phone, password, OTP code.  
10. **Validations:** required fields; OTP expiry; lockout (T).  
11. **Logic:** Issue JWT with salon/branch claims; map user→role→permissions.  
12. **APIs:** `/api/v1/auth/*`.  
13. **Entities:** Users, Roles, Permissions, user_roles, role_permissions.  
14. **Notifications:** OTP SMS/email.  
15. **Dependencies:** None (foundation).  
16. **Errors:** 401 invalid; 403 disabled salon/user.  
17. **Edge cases:** Suspended salon; concurrent sessions (R).  
18. **Security:** Hash passwords; secure cookies/headers; rate-limit OTP.  
19. **AC:** Role-correct login; permissions enforced.  
20. **Tests:** Login matrix per role; cross-tenant token rejection.

---

## M02 — Salon & Subscriptions

1. **Overview:** Tenant salon + SaaS subscription lifecycle.  
2. **Objective:** Isolate businesses; monetize platform.  
3. **Roles:** Super Admin (manage), Owner (consume).  
4. **Permissions:** `salon.manage`, `subscription.manage`.  
5. **Features:** Create/suspend salons; plans; subscriptions; platform payments.  
6. **Submodules:** Salon profile, Subscription plans, Salon subscriptions.  
7. **Reqs:** REQ-ROLE-001, Super Admin screens, MVP P3 for full subscription.  
8. **UI:** Super Admin salon/subscription screens; Owner salon profile.  
9. **Forms:** Salon name, contact, address, plan selection.  
10. **Validations:** Unique slug/code (T); status transitions.  
11. **Logic:** Suspend blocks salon user login.  
12. **APIs:** `/admin/salons`, `/admin/subscription-plans`, `/admin/subscriptions`.  
13. **Entities:** Salons, Subscriptions, Salon Settings.  
14. **Events:** Salon activated/suspended.  
15. **Deps:** Auth.  
16–20. Standard error/security/AC/tests for tenant lifecycle.

**Note:** P1 needs Salon entity + profile; full billing plans can wait for P3.

---

## M03 — Branch Management

1. **Overview:** Multiple locations under one salon.  
2. **Objective:** Branch ops + consolidated insight.  
3. **Roles:** Owner manage; Manager/Receptionist/Staff scoped; Customer select.  
4. **Permissions:** `branch.manage`, `branch.read`.  
5. **Features:** CRUD branches; assign managers/employees; branch services/prices; branch inventory/appointments.  
6. **Submodules:** Branch profile, staff assignment, price overrides.  
7. **Reqs:** REQ-BR-001…008.  
8. **UI:** `/branches`, `/branches/:id`.  
9. **Forms:** name, address, contact, hours, manager.  
10. **Validations:** Belong to salon; at least one branch recommended (T).  
11. **Logic:** All ops tagged with `branch_id` where applicable.  
12. **APIs:** `/branches`, employee-branch assignment endpoints.  
13. **Entities:** Branches, employee_branches, branch_service_prices (T).  
14. **Deps:** Salon, Employees, Services, Inventory, Appointments.  
15–20. Isolation tests critical.

---

## M04 — Dashboard Management

1. **Overview:** At-a-glance ops.  
2. **Objective:** Real-time monitoring (REQ-OBJ-10).  
3. **Roles:** Owner, Manager, Receptionist (lite), Staff (lite), Super Admin (platform).  
4. **Features:** Revenue, appointments, people, insights widgets.  
5. **Reqs:** REQ-DASH-001…004.  
6. **UI:** Role home dashboards.  
7. **APIs:** `/dashboard/summary?branchId&from&to`.  
8. **Deps:** Billing, Appointments, CRM, Staff, Inventory.  
9. **AC:** Loads efficiently (NFR).  
10. **Edge:** Empty salon (zero states).

---

## M05 — Appointment Management

1. **Overview:** Schedule and lifecycle of bookings.  
2. **Objective:** REQ-OBJ-01.  
3. **Roles:** Owner, Manager, Receptionist, Staff, Customer.  
4. **Permissions:** `appointment.create|read|update|cancel|reschedule|status`.  
5. **Features:** Create (existing/new/walk-in); availability; calendar D/W/M; reschedule/cancel; status machine; history; notifications.  
6. **Submodules:** Booking, Calendar, Status lifecycle, Online booking bridge.  
7. **Statuses (E):** Pending, Confirmed, Checked In, In Progress, Completed, Cancelled, No Show.  
8. **UI:** `/appointments`, `/appointments/calendar`, `/appointments/create`, `/appointments/:id`.  
9. **Forms:** customer, branch, services[], staff per service, start time, notes.  
10. **Validations:** Staff free; staff can perform service; within hours; duration fit.  
11. **Logic:** Conflict detection; status guards; duration sum.  
12. **APIs:** `/appointments`, `/appointments/:id/*` actions, `/appointments/availability`.  
13. **Entities:** Appointments, Appointment Services.  
14. **Notifications:** confirm, remind, cancel, reschedule.  
15. **Deps:** CRM, Services, Staff, Shifts, Branches, Settings.  
16. **Errors:** 409 conflict.  
17. **Edge:** Concurrent booking race; multi-service multi-staff; no-show.  
18. **Security:** Branch scope.  
19. **AC:** Create/manage; prevent conflicts (REQ-AC-003/004).  
20. **Tests:** Overlap, transition matrix, walk-in path.

---

## M06 — Customer Management (CRM)

1. **Overview:** Customer master + history.  
2. **Objective:** REQ-OBJ-02.  
3. **Roles:** Owner, Manager, Receptionist; Customer self; Staff read assigned.  
4. **Features:** Profile; history; spend/visits; notes/preferences; loyalty/membership link; birthday/promo; deactivate.  
5. **UI:** `/customers`, `/customers/:id`.  
6. **Fields:** name, mobile, email, DOB, address, gender (optional).  
7. **Validations:** Mobile required; unique mobile per salon (T).  
8. **Entities:** Customers, Customer Addresses.  
9. **Deps:** Appointments, Invoices, Loyalty, Membership.  
10. **AC:** REQ-AC-005.  
11. **Open:** Shared salon CRM vs branch-owned (Q-04).

---

## M07 — Service Management

1. **Overview:** Service catalogue, categories, packages.  
2. **Objective:** Sellable/bookable catalogue.  
3. **Roles:** Owner manage; others read.  
4. **Features:** CRUD/deactivate; categories; images; price/duration; discounts; packages; staff mapping; availability; branch prices.  
5. **UI:** `/services`, `/categories`, package screens.  
6. **Entities:** Services, Service Categories, Service Packages, employee_services.  
7. **AC:** REQ-AC-006.  
8. **Example categories (E):** Hair, Skin Care, Facial, Makeup, Nail, Grooming, Spa, Bridal.

---

## M08 — Staff Management

1. **Overview:** Employees, shifts, attendance, leave, pay config, performance.  
2. **Objective:** REQ-OBJ-04 (partial in P1).  
3. **Roles:** Owner/Manager manage; Staff self.  
4. **Features:** Profiles; roles; services; hours/shifts; attendance; leave; salary; commission %; reports.  
5. **UI:** `/staff`, `/attendance`; Staff panel schedule/attendance.  
6. **Entities:** Employees, Employee Shifts, Employee Attendance (+ leave table T).  
7. **Employee fields (E):** listed in PRD §4.5.  
8. **Deps:** Auth, Branches, Services, Commissions.

---

## M09 — POS & Billing

1. **Overview:** Checkout invoices with services/products.  
2. **Objective:** REQ-OBJ-03.  
3. **Roles:** Receptionist, Manager, Owner.  
4. **Features:** Invoice generation; multi-lines; discounts/coupons; GST; PDF; WhatsApp share.  
5. **UI:** `/pos`, `/transactions`, invoice detail.  
6. **Entities:** Invoices, Invoice Items.  
7. **Logic:** Price snapshot; tax from settings; link optional appointment.  
8. **AC:** REQ-AC-007.  
9. **Deps:** CRM, Services, Products, Settings, Payments.

---

## M10 — Payments & Refunds

1. **Overview:** Collect and reverse money.  
2. **Features:** Methods (Cash, UPI, Debit, Credit, Online, Bank Transfer); partial; advance; refunds; receipts; history; Razorpay.  
3. **Entities:** Payments, Refunds.  
4. **AC:** REQ-AC-008.  
5. **Open:** Refund approval (Q-09); advance forfeiture (Q-08).

---

## M11 — Inventory & Purchasing

1. **Overview:** Products and stock per branch.  
2. **MVP:** Phase 2.  
3. **Features:** Catalogue; SKU/barcode; prices; qty; min alerts; expiry; suppliers; purchase records; reports.  
4. **Entities:** Products, Product Categories, Inventory, Suppliers, Purchase Orders (+ items T).  
5. **Workflow:** Purchase → stock+ → sale/use → stock− → low-stock notify.  
6. **Open:** Stock transfer (Q-03); service BOM (Q-16).

---

## M12 — Financial Management

1. **Overview:** Income, expenses, receivables, financial reports.  
2. **Features:** Revenue views; expenses; supplier payments; salaries/commissions view; refunds/outstanding; P&L; tax; daily cash closing.  
3. **Entities:** Expenses (+ report queries on payments/invoices).  
4. **UI:** `/expenses`, report pages, cash closing.  
5. **Deps:** POS, Inventory, Staff, Commissions.

---

## M13 — Commission Management

1. **Overview:** Calculate staff commissions from completed paid work.  
2. **Workflow (E):** Service completed → invoice → commission calc → staff account → report.  
3. **Entities:** Staff Commissions.  
4. **MVP:** Phase 2.  
5. **Open:** Base & timing (Q-06).

---

## M14 — Membership & Loyalty

1. **Overview:** Plans, customer memberships, points earn/redeem, renewals.  
2. **MVP:** Phase 2.  
3. **Entities:** Membership Plans, Customer Memberships, Loyalty Transactions.  
4. **Open:** Earn rates, package session rules (Q-13, Q-14).

---

## M15 — Notification Management

1. **Overview:** Multi-channel automated messages.  
2. **Channels (E):** WhatsApp, SMS, Email, In-App.  
3. **Events:** See document 09.  
4. **Entities:** Notifications (+ outbox T).  
5. **Deps:** Appointments, Payments, Inventory, Membership.

---

## M16 — Reports & Analytics

1. **Overview:** 15 report types + filters + PDF/Excel.  
2. **UI:** `/reports`, report detail/export.  
3. **AC:** REQ-AC-010 for sales reports.  
4. **Perf:** Large dataset strategy (async export T).

---

## M17 — Online Booking System

1. **Overview:** Public booking without calling salon.  
2. **MVP:** Phase 3.  
3. **Flow:** 11 steps (PRD §5).  
4. **Extras:** Online/advance pay, cancel/reschedule, history, login, guest, reminders.  
5. **UI:** Public site + Customer Panel.  
6. **Deps:** Appointments, Services, Staff, Branches, Payments, Notifications.

---

## M18 — System Settings

1. **Overview:** Configurable salon behavior (PRD §9).  
2. **Areas:** Business info/logo/contact/address/hours; currency; tax; invoice; appointment; cancellation; payment; notification; roles; branch; backup.  
3. **Entity:** Salon Settings (JSON columns acceptable T).  
4. **AC:** REQ-AC-002 (salon profile).

---

## M19 — Audit Logs

1. **Overview:** Security and compliance trail.  
2. **Source:** NFR + DB module list.  
3. **Logged:** Auth events, money movements, permission changes, inventory adjustments, deletes.  
4. **Entity:** Audit Logs.  
5. **Access:** Super Admin; Owner read (recommended).

---

## M20 — Reviews & Feedback

1. **Overview:** Customer reviews linked to appointments.  
2. **Entity:** Reviews.  
3. **UI:** Customer submit; admin read.  
4. **Open:** Moderation (Q-19).

---

## Screen Map Summary (E)

### Super Admin (8)
Dashboard, Salon Management, Subscription Management, Subscription Plans, Payment Management, User Management, Platform Reports, Settings

### Salon Admin (19)
Dashboard, Appointments, Calendar, Customers, Services, Categories, Staff Management, Attendance, POS and Billing, Transactions, Inventory, Suppliers, Expenses, Memberships, Loyalty Programs, Reports and Analytics, Branch Management, Notifications, Settings

### Staff (8)
Dashboard, My Appointments, My Schedule, Customer Details, Attendance, My Commissions, My Performance, Profile

### Customer (10)
Home, Browse Services, Select Salon, Book Appointment, My Appointments, Booking History, Memberships, Loyalty Points, Offers, My Profile

---

## Recommended Modules Not Explicitly Specified (R)

| Module | Why consider | Priority |
|---|---|---|
| Stock Transfer | Multi-branch inventory reality | High if multi-branch inventory ships |
| Coupons entity | PRD mentions coupons but no structure | Medium |
| Payroll run | Beyond salary fields | Low–Medium |
| Marketing campaigns | Listed under future/P3 | P3 |

Do **not** build these until confirmed.
