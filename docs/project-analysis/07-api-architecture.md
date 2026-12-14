# 07 — API Architecture

**Style:** REST JSON  
**Base URL:** `/api/v1`  
**Auth:** Bearer JWT (PRD: JWT + OTP)  
**No implementation code in this document** — contracts only.

---

## 1. Cross-Cutting Conventions

### 1.1 Versioning
- URL versioning: `/api/v1/...`  
- Breaking changes require `/v2`.

### 1.2 Pagination
```
GET /resource?page=1&limit=20
```
Response meta: `{ data, meta: { page, limit, total, totalPages } }`  
Max `limit` = 100.

### 1.3 Filtering, Sorting, Search
- Filter: `?status=confirmed&branchId=`  
- Sort: `?sort=scheduledStart:asc`  
- Search: `?q=priya`

### 1.4 Standard error shape
```json
{
  "code": "APPOINTMENT_CONFLICT",
  "message": "Staff is not available for the selected time.",
  "details": [{ "field": "staffId", "issue": "overlap" }]
}
```

| HTTP | When |
|---|---|
| 400 | Validation |
| 401 | Unauthenticated |
| 403 | Authenticated but forbidden (role/branch/salon) |
| 404 | Not found **in scope** |
| 409 | Conflict (double-book, duplicate mobile) |
| 422 | Business rule failure |
| 429 | Rate limited |
| 500 | Unexpected |

### 1.5 Rate limiting (T)
- Auth/OTP: strict (e.g., 5/min/IP)  
- Public booking: moderate  
- Authenticated APIs: standard per user/salon

### 1.6 Middleware order
1. Request ID / logging  
2. Auth (JWT) — skip for public routes  
3. RBAC permission check  
4. Tenant context (`salonId`)  
5. Branch scope enforcement  
6. Validation (DTO)  
7. Handler  

### 1.7 Auth response claims (T)
`sub`, `role`, `permissions[]`, `salonId`, `branchIds[]`, `employeeId?`, `customerId?`

---

## 2. Auth Module

| Method | Endpoint | Purpose | Auth | Roles |
|---|---|---|---|---|
| POST | `/auth/login` | Password login | Public | — |
| POST | `/auth/otp/request` | Send OTP | Public | — |
| POST | `/auth/otp/verify` | Verify OTP → tokens | Public | — |
| POST | `/auth/refresh` | Refresh access token | Refresh token | — |
| POST | `/auth/logout` | Invalidate refresh | Auth | Any |
| POST | `/auth/forgot-password` | Reset start | Public | — |
| POST | `/auth/reset-password` | Reset complete | Public | — |
| POST | `/auth/register` | Customer register | Public | Customer |

**Login body:** `{ emailOrPhone, password, salonSlug? }`  
**Response:** `{ accessToken, refreshToken, user: { id, name, role, salonId } }`  
**Errors:** 401 invalid; 403 salon suspended.

---

## 3. Super Admin APIs

| Method | Endpoint | Purpose | Permission |
|---|---|---|---|
| GET | `/admin/salons` | List salons | `platform.salons.read` |
| POST | `/admin/salons` | Create salon + owner | `platform.salons.create` |
| GET | `/admin/salons/:id` | Salon detail | `platform.salons.read` |
| PATCH | `/admin/salons/:id` | Update | `platform.salons.update` |
| POST | `/admin/salons/:id/suspend` | Suspend | `platform.salons.suspend` |
| POST | `/admin/salons/:id/activate` | Activate | `platform.salons.activate` |
| CRUD | `/admin/subscription-plans` | Plans | `platform.plans.manage` |
| CRUD | `/admin/subscriptions` | Salon subscriptions | `platform.subscriptions.manage` |
| GET | `/admin/payments` | Platform payments | `platform.payments.read` |
| CRUD | `/admin/users` | Platform users | `platform.users.manage` |
| GET | `/admin/reports/:type` | Platform reports | `platform.reports.read` |
| GET/PATCH | `/admin/settings` | Platform settings | `platform.settings.manage` |

---

## 4. Salon, Branch, Settings

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/salons/me` | Current salon profile | Owner, Manager |
| PATCH | `/salons/me` | Update profile | Owner |
| GET | `/settings` | Salon settings | Owner |
| PATCH | `/settings` | Update settings | Owner |
| GET | `/branches` | List branches | Owner, Manager, Receptionist |
| POST | `/branches` | Create | Owner |
| GET | `/branches/:id` | Detail | Scoped |
| PATCH | `/branches/:id` | Update | Owner |
| DELETE | `/branches/:id` | Soft delete | Owner |

**Validation:** Branch belongs to token salon.  
**Response example branch:** `{ id, name, address, phone, managerEmployeeId, isActive }`

---

## 5. Employees, Attendance, Leave

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET/POST | `/employees` | List/create | Owner, Manager(R) |
| GET/PATCH/DELETE | `/employees/:id` | Detail/update/deactivate | Owner |
| PUT | `/employees/:id/branches` | Assign branches | Owner |
| PUT | `/employees/:id/services` | Assign services | Owner |
| GET/POST | `/shifts` | Shifts | Owner, Manager |
| POST | `/attendance/check-in` | Check in | Staff |
| POST | `/attendance/check-out` | Check out | Staff |
| GET | `/attendance` | List | Owner, Manager, Staff(self) |
| GET/POST | `/leave-requests` | Leave | Staff create; Manager/Owner list |
| POST | `/leave-requests/:id/approve` | Approve | Manager, Owner |
| POST | `/leave-requests/:id/reject` | Reject | Manager, Owner |

**Employee body:** name, mobile, email, address, joiningDate, designation, salaryStructure, commissionPercentage, roleCode, branchIds[], serviceIds[].

---

## 6. Customers

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/customers` | Search/list | Owner, Manager, Receptionist |
| POST | `/customers` | Create | Owner, Manager, Receptionist |
| GET | `/customers/:id` | Detail + summary | Same + Staff if assigned |
| PATCH | `/customers/:id` | Update | Owner, Manager, Receptionist |
| POST | `/customers/:id/deactivate` | Deactivate | Owner |
| GET | `/customers/:id/history` | Services/purchases | Owner, Manager, Receptionist |

**Validation:** mobile required; unique per salon → 409.

---

## 7. Services & Packages

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| CRUD | `/service-categories` | Categories | Owner write; others read |
| CRUD | `/services` | Services | Owner write |
| POST | `/services/:id/image` | Upload image | Owner |
| CRUD | `/service-packages` | Packages | Owner |
| PUT | `/branches/:branchId/service-prices` | Branch prices | Owner |
| GET | `/services/:id/staff` | Eligible staff | Booking roles |

---

## 8. Appointments

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/appointments` | List/filter | Owner, Manager, Receptionist, Staff(own) |
| POST | `/appointments` | Create | Owner, Manager, Receptionist |
| GET | `/appointments/:id` | Detail | Scoped |
| PATCH | `/appointments/:id` | Update notes/etc | Scoped |
| POST | `/appointments/:id/reschedule` | Reschedule | Desk + Customer(own) |
| POST | `/appointments/:id/cancel` | Cancel | Desk + Customer(own) |
| POST | `/appointments/:id/check-in` | Check in | Receptionist, Manager |
| POST | `/appointments/:id/start` | In Progress | Staff, Receptionist |
| POST | `/appointments/:id/complete` | Completed | Staff, Receptionist |
| POST | `/appointments/:id/no-show` | No Show | Receptionist, Manager |
| GET | `/appointments/calendar` | Calendar feed | Desk + Staff |
| GET | `/appointments/availability` | Slot search | Desk + Public |

**Create body:**
```json
{
  "branchId": "uuid",
  "customerId": "uuid",
  "scheduledStart": "ISO-8601",
  "notes": "string",
  "services": [
    { "serviceId": "uuid", "employeeId": "uuid" }
  ],
  "source": "desk"
}
```

**Errors:** `APPOINTMENT_CONFLICT` 409; `STAFF_NOT_QUALIFIED` 422.

---

## 9. POS, Payments, Refunds

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| POST | `/invoices` | Create invoice | Receptionist, Manager, Owner |
| GET | `/invoices` | List | Same |
| GET | `/invoices/:id` | Detail | Same |
| POST | `/invoices/:id/payments` | Add payment | Same |
| POST | `/invoices/:id/refunds` | Refund | Manager, Owner (confirm) |
| GET | `/invoices/:id/pdf` | PDF | Same |
| POST | `/invoices/:id/share` | WhatsApp/email share | Same |
| GET | `/payments` | Payment history | Owner, Manager, Receptionist |
| POST | `/payments/razorpay/order` | Create online order | Auth/Public booking |
| POST | `/payments/razorpay/webhook` | Gateway webhook | Signature auth |

**Invoice body:** customerId, branchId, appointmentId?, items[], discount?, couponCode?  
**Payment body:** amount, method, gatewayRef?  
**Validation:** amount > 0; method enum; sum payments ≤ total.

---

## 10. Inventory & Purchasing

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| CRUD | `/product-categories` | Categories | Owner |
| CRUD | `/products` | Products | Owner |
| GET | `/inventory` | Stock by branch | Owner, Manager? |
| PATCH | `/inventory/:id` | Adjust qty | Owner |
| CRUD | `/suppliers` | Suppliers | Owner |
| CRUD | `/purchase-orders` | POs | Owner |
| POST | `/purchase-orders/:id/receive` | Receive stock | Owner |

---

## 11. Finance, Commissions, Membership, Loyalty

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| CRUD | `/expenses` | Expenses | Owner, Manager |
| GET | `/finance/cash-closing` | Daily cash closing | Owner, Manager, Receptionist? |
| GET | `/finance/pnl` | P&L data | Owner |
| GET | `/commissions` | List commissions | Owner, Manager, Staff(self) |
| POST | `/commissions/recalculate` | Rebuild (admin) | Owner |
| CRUD | `/membership-plans` | Plans | Owner |
| POST | `/customer-memberships` | Assign/renew | Owner, Manager |
| GET | `/loyalty/balance` | Points | Customer, Desk |
| POST | `/loyalty/redeem` | Redeem | Desk, Customer |
| POST | `/reviews` | Create review | Customer |

---

## 12. Reports & Notifications

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/reports/:type` | Report JSON | Owner, Manager(ops) |
| GET | `/reports/:type/export` | `?format=pdf\|xlsx` | Same + export perm |
| GET | `/notifications` | In-app list | Auth user |
| PATCH | `/notifications/:id/read` | Mark read | Owner of notif |
| GET/PATCH | `/notification-settings` | Config | Owner |

**Report types:** `daily-sales`, `weekly-sales`, `monthly-sales`, `yearly-sales`, `appointments`, `customers`, `staff-performance`, `service-sales`, `product-sales`, `inventory`, `expenses`, `pnl`, `commissions`, `payments`, `retention`.  
**Query:** `from`, `to`, `branchId`.

---

## 13. Public Online Booking

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| GET | `/public/salons/:slug` | Salon public profile | Public |
| GET | `/public/salons/:slug/branches` | Branches | Public |
| GET | `/public/salons/:slug/services` | Services | Public |
| GET | `/public/salons/:slug/staff` | Staff for service/branch | Public |
| GET | `/public/salons/:slug/availability` | Slots | Public |
| POST | `/public/salons/:slug/bookings` | Create booking (guest/login) | Optional |
| POST | `/public/bookings/:id/cancel` | Cancel with token | Token |
| POST | `/public/bookings/:id/reschedule` | Reschedule with token | Token |
| GET | `/public/bookings/history` | History | Customer JWT |

**Book body:** branchId, serviceIds, staffId, start, contact{name,mobile,email}, guest:true?, payment?  

---

## 14. Dashboard

| Method | Endpoint | Purpose | Roles |
|---|---|---|---|
| GET | `/dashboard/summary` | Widgets payload | Role-specific fields |

Query: `branchId`, `from`, `to`.

---

## 15. Permission Mapping Principle

Every mutating endpoint declares a permission code.  
Frontend hides controls via the same codes, but **server enforcement is mandatory** (REQ-AC-011, REQ-NFR-006).
