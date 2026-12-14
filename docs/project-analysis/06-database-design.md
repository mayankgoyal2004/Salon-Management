# 06 — Database Design

**Engine:** PostgreSQL (PRD)  
**ORM recommendation:** Prisma  
**Isolation:** Every salon-owned row carries `salon_id`; branch-scoped rows also carry `branch_id` where applicable (E)

---

## 1. Design Principles

1. Multi-tenant by `salon_id` (shared database, shared schema).  
2. Soft delete via `deleted_at` / `is_active` for business entities that “deactivate”.  
3. Money stored as integer minor units (paise) **or** `DECIMAL(12,2)` — pick one; recommend `DECIMAL(12,2)` with currency code on salon.  
4. Price snapshots on appointment/invoice lines.  
5. Enums for appointment status, payment method, employment status.  
6. Audit log for sensitive mutations.  
7. Unique constraints scoped per salon (e.g., mobile unique per `salon_id`).

---

## 2. ER Diagram

```mermaid
erDiagram
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : assigns
  ROLES ||--o{ ROLE_PERMISSIONS : grants
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : includes
  USERS ||--o{ AUDIT_LOGS : performs
  USERS ||--o{ NOTIFICATIONS : receives

  SALONS ||--o{ BRANCHES : has
  SALONS ||--o{ SUBSCRIPTIONS : has
  SALONS ||--|| SALON_SETTINGS : configures
  SALONS ||--o{ EMPLOYEES : employs
  SALONS ||--o{ CUSTOMERS : owns
  SALONS ||--o{ SERVICE_CATEGORIES : has
  SALONS ||--o{ PRODUCT_CATEGORIES : has
  SALONS ||--o{ SUPPLIERS : has
  SALONS ||--o{ MEMBERSHIP_PLANS : offers

  BRANCHES ||--o{ EMPLOYEE_BRANCHES : staffed
  EMPLOYEES ||--o{ EMPLOYEE_BRANCHES : assigned
  EMPLOYEES ||--o{ EMPLOYEE_SHIFTS : works
  EMPLOYEES ||--o{ EMPLOYEE_ATTENDANCE : clocks
  EMPLOYEES ||--o{ LEAVE_REQUESTS : requests
  EMPLOYEES ||--o{ STAFF_COMMISSIONS : earns
  EMPLOYEES ||--o{ EMPLOYEE_SERVICES : skills
  SERVICES ||--o{ EMPLOYEE_SERVICES : performed_by

  SERVICE_CATEGORIES ||--o{ SERVICES : contains
  SERVICES ||--o{ SERVICE_PACKAGE_ITEMS : in
  SERVICE_PACKAGES ||--o{ SERVICE_PACKAGE_ITEMS : bundles
  SERVICES ||--o{ BRANCH_SERVICE_PRICES : overrides

  CUSTOMERS ||--o{ CUSTOMER_ADDRESSES : has
  CUSTOMERS ||--o{ APPOINTMENTS : books
  CUSTOMERS ||--o{ INVOICES : billed
  CUSTOMERS ||--o{ CUSTOMER_MEMBERSHIPS : holds
  CUSTOMERS ||--o{ LOYALTY_TRANSACTIONS : points
  CUSTOMERS ||--o{ REVIEWS : writes

  BRANCHES ||--o{ APPOINTMENTS : hosts
  APPOINTMENTS ||--o{ APPOINTMENT_SERVICES : lines
  APPOINTMENTS ||--o{ REVIEWS : about
  APPOINTMENTS ||--o| INVOICES : may_bill

  BRANCHES ||--o{ INVOICES : issues
  INVOICES ||--o{ INVOICE_ITEMS : lines
  INVOICES ||--o{ PAYMENTS : receives
  INVOICES ||--o{ REFUNDS : reverses

  PRODUCT_CATEGORIES ||--o{ PRODUCTS : contains
  PRODUCTS ||--o{ INVENTORY : stocked_as
  BRANCHES ||--o{ INVENTORY : holds
  SUPPLIERS ||--o{ PURCHASE_ORDERS : fulfills
  BRANCHES ||--o{ PURCHASE_ORDERS : receives
  PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : lines
  BRANCHES ||--o{ EXPENSES : records
```

---

## 3. Relationship Summary

| Type | Examples |
|---|---|
| One-to-one | Salon ↔ Salon Settings; Appointment ↔ Review (optional 1:1) |
| One-to-many | Salon → Branches, Customers, Employees; Branch → Appointments, Invoices; Invoice → Payments |
| Many-to-many | Employees ↔ Branches; Employees ↔ Services; Roles ↔ Permissions; Packages ↔ Services |

---

## 4. Table Specifications

> Types are PostgreSQL-oriented. PK = UUID unless noted. Timestamps: `timestamptz`.

### 4.1 Identity & access

#### users
| Column | Type | Null | Default | Notes |
|---|---|---|---|---|
| id | uuid | N | gen_random_uuid() | PK |
| email | citext | Y | | Unique when present |
| phone | varchar(20) | Y | | |
| password_hash | text | Y | | Null for OTP-only (T) |
| full_name | varchar(150) | N | | |
| is_active | boolean | N | true | |
| last_login_at | timestamptz | Y | | |
| created_at / updated_at | timestamptz | N | now() | |

**Indexes:** unique email; index phone.

#### roles
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| code | varchar(50) unique | `SUPER_ADMIN`, `SALON_OWNER`, … |
| name | varchar(100) | |
| scope | varchar(20) | `platform` \| `salon` \| `branch` \| `personal` \| `customer` |

#### permissions
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| code | varchar(100) unique | e.g. `appointment.create` |
| module | varchar(50) | |

#### role_permissions / user_roles
Classic M:N; `user_roles` includes optional `salon_id` for tenant-scoped role binding.

#### audit_logs
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid | Nullable for platform actions |
| actor_user_id | uuid | FK users |
| action | varchar(50) | |
| entity_type | varchar(50) | |
| entity_id | uuid | |
| before_data / after_data | jsonb | |
| ip | inet | |
| created_at | timestamptz | |

---

### 4.2 Tenancy

#### salons
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | N | |
| name | varchar(200) | N | |
| slug | varchar(100) | N | Unique public booking slug |
| status | varchar(20) | N | `active`,`suspended`,`deactivated` |
| owner_user_id | uuid | N | FK users |
| created_at / updated_at | timestamptz | N | |

#### branches
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | N | |
| salon_id | uuid FK | N | Index |
| name | varchar(200) | N | |
| address | text | Y | |
| phone | varchar(20) | Y | |
| timezone | varchar(64) | N | default Asia/Kolkata (T) |
| opening_hours | jsonb | Y | |
| manager_employee_id | uuid | Y | FK employees |
| is_active | boolean | N | true |
| deleted_at | timestamptz | Y | Soft delete |

**Unique:** `(salon_id, name)`

#### subscriptions
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid FK | |
| plan_code | varchar(50) | Or FK to plans table |
| status | varchar(20) | active/past_due/cancelled |
| current_period_start/end | timestamptz | |
| created_at | timestamptz | |

#### salon_settings
| Column | Type | Notes |
|---|---|---|
| salon_id | uuid PK/FK | 1:1 |
| logo_url | text | |
| currency | char(3) | INR default |
| tax_config | jsonb | GST rates |
| invoice_config | jsonb | |
| appointment_config | jsonb | buffers, slot rules |
| cancellation_policy | jsonb | |
| payment_config | jsonb | |
| notification_config | jsonb | |
| updated_at | timestamptz | |

---

### 4.3 People

#### employees
| Column | Type | Null | Notes |
|---|---|---|---|
| id | uuid PK | N | |
| salon_id | uuid FK | N | |
| user_id | uuid FK | Y | Login identity |
| name | varchar(150) | N | |
| mobile | varchar(20) | N | |
| email | varchar(150) | Y | |
| address | text | Y | |
| joining_date | date | Y | |
| designation | varchar(100) | Y | |
| salary_structure | jsonb | Y | Confidential |
| commission_percentage | decimal(5,2) | Y | |
| employment_status | varchar(20) | N | active/inactive |
| deleted_at | timestamptz | Y | |

#### employee_branches
| Column | Type | Notes |
|---|---|---|
| employee_id | uuid | PK composite |
| branch_id | uuid | PK composite |
| is_primary | boolean | default false |

#### employee_shifts
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid | |
| branch_id | uuid | |
| employee_id | uuid | |
| day_of_week | smallint | or specific date |
| start_time / end_time | time | |

#### employee_attendance
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id / branch_id / employee_id | uuid | |
| check_in_at / check_out_at | timestamptz | |
| work_date | date | |

#### leave_requests (T — leave mentioned in PRD)
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| employee_id | uuid | |
| from_date / to_date | date | |
| type | varchar(30) | |
| status | varchar(20) | pending/approved/rejected |
| decided_by | uuid | |

#### customers
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid | |
| user_id | uuid | Optional login |
| name | varchar(150) | |
| mobile | varchar(20) | |
| email | varchar(150) | |
| date_of_birth | date | |
| gender | varchar(20) | Optional |
| preferences | text | |
| notes | text | |
| loyalty_points_balance | int | default 0 |
| is_active | boolean | |
| deleted_at | timestamptz | |

**Unique:** `(salon_id, mobile)` where mobile not null.

#### customer_addresses
id, customer_id, line1, line2, city, state, postal_code, is_default.

---

### 4.4 Catalogue

#### service_categories / services
Services: salon_id, category_id, name, description, image_url, duration_minutes, price, discount_config jsonb, is_active, deleted_at.

#### service_packages / service_package_items
Package header + line services with optional session counts.

#### branch_service_prices (T)
branch_id, service_id, price, is_offered boolean — supports branch-specific prices (E).

#### employee_services
employee_id, service_id — skill mapping.

#### product_categories / products
Products: sku, barcode, purchase_price, selling_price, track_expiry, is_active; unique `(salon_id, sku)`.

#### inventory
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid | |
| branch_id | uuid | |
| product_id | uuid | |
| quantity | decimal(12,3) | |
| min_quantity | decimal(12,3) | |
| expiry_date | date | optional |

**Unique:** `(branch_id, product_id)`

#### suppliers / purchase_orders / purchase_order_items
PO: branch_id, supplier_id, status, ordered_at, received_at; items with qty and cost; receiving increments inventory.

---

### 4.5 Appointments

#### appointments
| Column | Type | Notes |
|---|---|---|
| id | uuid PK | |
| salon_id | uuid | |
| branch_id | uuid | |
| customer_id | uuid | |
| status | varchar(20) | Exact PRD enum |
| scheduled_start | timestamptz | |
| scheduled_end | timestamptz | |
| checked_in_at | timestamptz | |
| completed_at | timestamptz | |
| cancelled_at | timestamptz | |
| cancellation_reason | text | |
| source | varchar(20) | walkin/online/desk |
| notes | text | |
| created_by | uuid | |

**Indexes:** `(branch_id, scheduled_start)`; `(salon_id, status)`.  
**Conflict prevention (T):** exclusion constraint or transactional range check on staff time via appointment_services.

#### appointment_services
id, appointment_id, service_id, employee_id, price_snapshot, duration_minutes, sort_order, start_at, end_at.

#### reviews
id, salon_id, appointment_id unique, customer_id, rating 1–5, comment, created_at.

---

### 4.6 Billing

#### invoices
id, salon_id, branch_id, customer_id, appointment_id nullable, invoice_number, status (`draft`,`open`,`partial`,`paid`,`void`), subtotal, discount_total, tax_total, grand_total, currency, issued_at, created_by.

**Unique:** `(salon_id, invoice_number)`

#### invoice_items
id, invoice_id, item_type (`service`,`product`,`package`), ref_id, description, qty, unit_price, tax_amount, discount_amount, line_total.

#### payments
id, salon_id, branch_id, invoice_id, amount, method (`cash`,`upi`,`debit_card`,`credit_card`,`online`,`bank_transfer`), gateway_ref, paid_at, received_by.

#### refunds
id, salon_id, invoice_id, payment_id nullable, amount, reason, status, processed_by, processed_at.

---

### 4.7 Finance / loyalty / comms

#### expenses
id, salon_id, branch_id, category, amount, spent_at, vendor, notes, created_by.

#### staff_commissions
id, salon_id, branch_id, employee_id, invoice_id, appointment_service_id, base_amount, percentage, commission_amount, status (`pending`,`approved`,`paid`), calculated_at.

#### membership_plans / customer_memberships
Plans: price, validity_days, benefits jsonb.  
Customer memberships: start/end, status, usage jsonb.

#### loyalty_transactions
id, salon_id, customer_id, type earn/redeem, points, balance_after, invoice_id nullable, created_at.

#### notifications
id, salon_id, user_id/customer_id, channel, template_code, payload jsonb, status, attempts, sent_at, created_at.

---

## 5. Organization & Branch Isolation Strategy

1. **Application layer:** Middleware injects `salonId`; repositories always `WHERE salon_id = ?`.  
2. **Branch layer:** Additional `AND branch_id IN (...)` for scoped roles.  
3. **DB layer:** Optional Row Level Security (RLS) as defense-in-depth (R).  
4. **Tests:** Mandatory cross-tenant IDOR suites.

---

## 6. Soft-Delete Strategy

| Entity | Strategy |
|---|---|
| Services, products, customers, employees, branches | `deleted_at` or `is_active=false` |
| Invoices / payments | Never hard-delete; void / refund |
| Appointments | Status Cancelled; retain history |
| Users | `is_active=false` |

Hard delete only where retention policy explicitly requires (M).

---

## 7. Transaction Management

| Operation | Transaction boundary |
|---|---|
| Create appointment | Insert appointment + lines + conflict lock |
| Finalize POS sale | Invoice + items + payments + inventory decrement |
| Receive PO | PO status + inventory increments |
| Refund | Refund row + invoice status recalc (+ commission reverse if policy) |
| Online pay webhook | Idempotent payment insert by gateway_ref |

Use `SELECT … FOR UPDATE` on inventory and staff time ranges as needed.

---

## 8. Financial Consistency Rules

1. `sum(payments) - sum(refunds) ≤ invoice.grand_total`.  
2. Invoice money fields immutable after non-draft (corrections via refund/credit).  
3. Line prices are snapshots; catalogue changes do not rewrite history.  
4. Commission rows derived from finalized/paid rules (Q-06).  
5. Tax totals match `tax_config` at time of issue (store tax breakdown jsonb).

---

## 9. Recommended Prisma Structure

```
prisma/
  schema.prisma          # generators + datasource
  models/
    identity.prisma      # multi-file schema if using prisma multi-file
    tenancy.prisma
    people.prisma
    catalogue.prisma
    appointments.prisma
    billing.prisma
    inventory.prisma
    finance.prisma
    loyalty.prisma
```

Important Prisma notes:
- Use `@@unique([salonId, mobile])` on Customer.  
- Use `@@unique([branchId, productId])` on Inventory.  
- Map enums for AppointmentStatus and PaymentMethod.  
- Prefer `onDelete: Restrict` for financial FKs.

---

## 10. Tables vs PRD List

| PRD table | Included | Notes |
|---|---|---|
| Users, Roles, Permissions, Audit Logs | Yes | + join tables |
| Salons, Branches, Subscriptions, Salon Settings | Yes | |
| Employees, Attendance, Shifts, Customers, Addresses | Yes | + leave_requests, employee_branches |
| Services, Categories, Packages | Yes | + package items, branch prices, employee_services |
| Appointments, Appointment Services, Reviews | Yes | |
| Invoices, Items, Payments, Refunds | Yes | |
| Products, Categories, Inventory, Suppliers, Purchase Orders | Yes | + PO items |
| Expenses, Staff Commissions | Yes | |
| Membership Plans, Customer Memberships, Loyalty Transactions | Yes | |
| Notifications | Yes | |

**Not blindly added:** Payroll runs, stock transfers, coupons — until confirmed.
