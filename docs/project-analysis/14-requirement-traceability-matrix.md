# 14 — Requirement Traceability Matrix

Maps PRD requirements → modules → APIs → database → tests → acceptance.

**How to use:** When implementing a feature, locate its REQ-ID here and ensure module, API, schema, and tests exist before marking done.

---

## 1. Objectives

| REQ ID | Module | Primary APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-OBJ-01 | M05 | `/appointments*`, `/availability` | appointments, appointment_services | Conflict + lifecycle | AC-003, AC-004 |
| REQ-OBJ-02 | M06 | `/customers*` | customers, addresses | CRM CRUD | AC-005 |
| REQ-OBJ-03 | M09/M10 | `/invoices*`, `/payments*` | invoices, payments | POS + pay | AC-007, AC-008 |
| REQ-OBJ-04 | M08/M13 | `/attendance`, `/commissions` | attendance, staff_commissions | Commission calc | — |
| REQ-OBJ-05 | M11 | `/products`, `/inventory` | products, inventory | Stock consistency | — |
| REQ-OBJ-06 | M16 | `/reports/*` | (views/queries) | Report export | AC-010 |
| REQ-OBJ-07 | M14 | `/membership*`, `/loyalty*` | memberships, loyalty_transactions | Earn/redeem | — |
| REQ-OBJ-08 | M03 | `/branches*` | branches, employee_branches | Branch isolation | — |
| REQ-OBJ-09 | M17 | `/public/.../bookings` | appointments | Public booking E2E | — |
| REQ-OBJ-10 | M04 | `/dashboard/summary` | aggregates | Dashboard load | — |

---

## 2. Roles & Access

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-ROLE-001 | M01/M02 | `/admin/*` | salons, subscriptions, users | Platform authZ | AC-001, AC-011 |
| REQ-ROLE-002 | M01+salon | `/salons/me`, salon modules | salons, settings | Owner matrix | AC-001, AC-011 |
| REQ-ROLE-003 | M01 | scoped salon APIs | user_roles | Manager matrix | AC-011 |
| REQ-ROLE-004 | M01 | appointments, invoices | — | Receptionist matrix | AC-007, AC-011 |
| REQ-ROLE-005 | M01/M05/M08 | `/staff/*` APIs | employees | Staff scope | AC-009, AC-011 |
| REQ-ROLE-006 | M17 | `/public/*`, `/account/*` | customers, users | Customer/guest | AC-001 |

---

## 3. Dashboard

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-DASH-001 | M04 | `/dashboard/summary` | payments/invoices agg | Revenue widget | — |
| REQ-DASH-002 | M04 | same | appointments agg | Counts | — |
| REQ-DASH-003 | M04 | same | customers, employees | People widget | — |
| REQ-DASH-004 | M04 | same | services sales, inventory | Insights/low stock | — |

---

## 4. Appointments

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-APT-001 | M05 | `POST /appointments` | appointments | Create existing customer | AC-003 |
| REQ-APT-002 | M05/M06 | create + customer | customers, appointments | Inline register | AC-003, AC-005 |
| REQ-APT-003 | M05 | create `source=walkin` | appointments | Walk-in path | AC-003 |
| REQ-APT-004 | M05 | create body services[] | appointment_services | Multi-service | AC-003 |
| REQ-APT-005 | M05 | availability + create | shifts, appointments | Conflict 409 | AC-004 |
| REQ-APT-006 | M05 | `.../reschedule` | appointments | Reschedule | AC-003 |
| REQ-APT-007 | M05 | `.../cancel` | appointments | Cancel | AC-003 |
| REQ-APT-008 | M05 | `/appointments/calendar` | appointments | Calendar views | — |
| REQ-APT-009 | M05 | status action endpoints | appointments | Transition matrix | AC-003 |
| REQ-APT-010 | M15 | notify worker | notifications | Confirm/remind sent | — |
| REQ-APT-011 | M05 | `GET /appointments` history | appointments | History filters | — |
| REQ-APT-012 | M05 | status enum | appointments.status | Enum conformance | AC-003 |

---

## 5. CRM

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-CRM-001 | M06 | `/customers` | customers | Profile fields | AC-005 |
| REQ-CRM-002 | M06 | `/customers/:id/history` | appts, invoices | History | AC-005 |
| REQ-CRM-003 | M06 | detail aggregates | invoices | Spend/visits | — |
| REQ-CRM-004 | M06 | PATCH notes | customers | Notes | — |
| REQ-CRM-005 | M14 | membership/loyalty links | memberships, loyalty | Link display | — |
| REQ-CRM-006 | M15 | birthday/promo jobs | notifications | Job enqueue | — |
| REQ-CRM-007 | M06 | POST/PATCH | customers | Add/edit | AC-005 |
| REQ-CRM-008 | M06 | deactivate | customers | Soft deactivate | AC-005 |

---

## 6. Services

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-SVC-001 | M07 | `/services` | services | CRUD/deactivate | AC-006 |
| REQ-SVC-002 | M07 | `/service-categories` | service_categories | Categories | AC-006 |
| REQ-SVC-003 | M07 | image upload | services | Image | — |
| REQ-SVC-004 | M07 | price/duration | services | Validation | AC-006 |
| REQ-SVC-005 | M07 | discount_config | services | Discount apply POS | — |
| REQ-SVC-006 | M07 | `/service-packages` | packages | Package create | — |
| REQ-SVC-007 | M07 | employee services | employee_services | Skill check booking | AC-004 |
| REQ-SVC-008 | M07/M03 | branch prices | branch_service_prices | Override | — |

---

## 7. Staff

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-STF-001 | M08 | `/employees` | employees | Profile fields | — |
| REQ-STF-002 | M08 | roles + services assign | user_roles, employee_services | Assign | AC-011 |
| REQ-STF-003 | M08 | `/shifts` | employee_shifts | Shifts | AC-004 dep |
| REQ-STF-004 | M08 | attendance check-in/out | employee_attendance | Attendance | — |
| REQ-STF-005 | M08 | leave-requests | leave_requests | Approve/reject | — |
| REQ-STF-006 | M08 | salary_structure | employees | Owner-only read | AC-011 |
| REQ-STF-007 | M08/M13 | commission % | employees | Used in calc | — |
| REQ-STF-008 | M08/M16 | performance report | aggregates | Staff report | — |

---

## 8. POS, Payments, Finance

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-POS-001 | M09 | `POST /invoices` | invoices | Create invoice | AC-007 |
| REQ-POS-002 | M09 | invoice items | invoice_items | Multi lines | AC-007 |
| REQ-POS-003 | M09 | discount/coupon | invoices | Discount | — |
| REQ-POS-004 | M09 | tax calc | invoices | GST | AC-007 |
| REQ-POS-005 | M10 | `.../payments` | payments | Partial/advance | AC-008 |
| REQ-POS-006 | M10 | `.../refunds` | refunds | Refund rules | AC-008 |
| REQ-POS-007 | M10 | receipt | payments | Receipt | — |
| REQ-POS-008 | M10 | `GET /payments` | payments | History | AC-008 |
| REQ-POS-009 | M09 | `.../pdf` | — | PDF | AC-007 |
| REQ-POS-010 | M15 | `.../share` | notifications | WhatsApp share | — |
| REQ-FIN-001…008 | M12/M16 | `/finance/*`, `/reports/*` | expenses, payments | P&L, cash closing, tax | AC-010 |

---

## 9. Inventory

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-INV-001…004 | M11 | `/products*` | products, categories | Catalogue | — |
| REQ-INV-005 | M11 | inventory update | inventory | Qty movements | — |
| REQ-INV-006 | M11/M15 | low stock | inventory, notifications | Alert | — |
| REQ-INV-007 | M11 | expiry field | inventory/products | Optional expiry | — |
| REQ-INV-008…009 | M11 | suppliers, POs | suppliers, purchase_orders | Receive stock | — |
| REQ-INV-010 | M16 | inventory report | — | Report | — |

---

## 10. Membership, Loyalty, Notifications, Reports

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-MEM-001…002 | M14 | membership APIs | plans, customer_memberships | Renew/remind | — |
| REQ-LOY-001…002 | M14 | loyalty APIs | loyalty_transactions | Earn/redeem | — |
| REQ-NOT-001…011 | M15 | notify worker + settings | notifications | Channel send/retry | — |
| REQ-RPT-001…016 | M16 | `/reports/:type` | — | Filters + export | AC-010 |

---

## 11. Online Booking & Multi-Branch

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-OB-001…019 | M17 | `/public/salons/:slug/*` | appointments, customers | 11-step + guest | — |
| REQ-BR-001…008 | M03 | `/branches*`, reports | branches, inventory, appointments | Isolation + consolidated | AC-012 |

---

## 12. Settings & NFR & AC

| REQ ID | Module | APIs | Entities | Tests | AC |
|---|---|---|---|---|---|
| REQ-SET-001…015 | M18 | `/settings`, `/salons/me` | salon_settings | Settings persist | AC-002 |
| REQ-NFR-005…009 | M01/M19 | auth, audit | users, audit_logs | Security suite | AC-001, AC-011, AC-014 |
| REQ-NFR-010…012 | infra | — | tenancy keys | Scale smoke | AC-012 |
| REQ-NFR-013…014 | frontend | — | — | Responsive E2E | AC-013 |
| REQ-AC-001…014 | all P1 | see E2E-01…14 in doc 13 | — | Release gate | themselves |

---

## 13. Database Module Coverage (PRD §12)

| PRD table | Designed | REQ coverage |
|---|---|---|
| Users, Roles, Permissions, Audit Logs | Yes | Roles, NFR |
| Salons, Branches, Subscriptions, Salon Settings | Yes | Tenancy, BR, SET |
| Employees, Attendance, Shifts, Customers, Addresses | Yes | STF, CRM |
| Services, Categories, Packages | Yes | SVC |
| Appointments, Appointment Services, Reviews | Yes | APT, OB |
| Invoices, Items, Payments, Refunds | Yes | POS |
| Products, Categories, Inventory, Suppliers, Purchase Orders | Yes | INV |
| Expenses, Staff Commissions | Yes | FIN, commission |
| Membership Plans, Customer Memberships, Loyalty Transactions | Yes | MEM/LOY |
| Notifications | Yes | NOT |

---

## 14. Implementation Phase Mapping

| Roadmap phase | Primary REQ groups |
|---|---|
| 4 Auth | ROLE, NFR auth, AC-001/011 |
| 5 Salon/Branch | SET profile, BR basics, AC-002/012 |
| 6 Employees | STF |
| 7 Customers | CRM, AC-005 |
| 8 Services | SVC, AC-006 |
| 9 Appointments | APT, OBJ-01, AC-003/004/009 |
| 10–11 POS/Pay | POS, AC-007/008 |
| 12 Inventory | INV, OBJ-05 |
| 13 Commissions/Expenses | STF-007, FIN, OBJ-04 |
| 14 Reports | RPT, DASH, AC-010 |
| 15 Notifications | NOT, APT-010 |
| 16 Membership/Loyalty | MEM, LOY, OBJ-07 |
| 17 Multi-branch harden | BR, OBJ-08 |
| 19 Online + SaaS | OB, subscriptions, OBJ-09 |
| 20 Release | All AC-001…014 |

---

## 15. Coverage Gaps / Watch Items

| Item | Status |
|---|---|
| Coupons entity detail | Mentioned in POS; schema TBD (Q-15) |
| Stock transfer | Not in PRD tables; Q-03 |
| Full payroll run | Not in PRD; salary fields only |
| AI / marketplace / franchise | Future — out of RTM for MVP |
| Mobile app | P3 — same API RTM applies |

When a Critical question (doc 11) is answered, update the affected rows’ business rules and re-verify tests.
