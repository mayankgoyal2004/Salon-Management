# 13 — Testing Strategy

Covers quality gates for Salon Management Software against PRD acceptance criteria and multi-tenant risks.

---

## 1. Test Pyramid

| Layer | Scope | Tools (suggested T) |
|---|---|---|
| Unit | Tax, commission, slot overlap, loyalty math, status guards | Jest / Vitest |
| Integration | DB + services; transactions | Jest + test Postgres |
| API | HTTP contracts, authZ, errors | Supertest / Playwright API |
| Frontend | Components, forms, gates | React Testing Library / Playwright |
| E2E | Full business flows | Playwright |
| Security | Isolation, IDOR, auth | Automated suites + manual |
| Performance | Calendar, search, reports | k6 / Artillery |

---

## 2. Cross-Cutting Suites (Mandatory)

### 2.1 Role & permission testing
- For each role, hit representative endpoints: expect 200 vs 403.  
- Matrix sourced from doc 02.  
- UI route access matches API.

### 2.2 Organization isolation
- Create Salon A and Salon B fixtures.  
- Authenticate as A; attempt B resource IDs → 404/403 (never 200 with B data).  
- Search endpoints never return cross-tenant rows.  
- **Maps to REQ-AC-012.**

### 2.3 Branch isolation
- Manager/Receptionist of Branch North cannot read South appointments/inventory/invoices.  
- Owner can read both.  
- Reports honor branch filter + role scope.

### 2.4 Appointment conflict testing
- Same staff overlapping times → 409.  
- Adjacent non-overlap OK.  
- Concurrent parallel requests: only one succeeds.  
- Reschedule into conflict fails; original preserved.  
- **Maps to REQ-AC-004.**

### 2.5 Financial calculations
- Tax per Q-05 decision.  
- Discount then tax order documented & tested.  
- Partial payments update status correctly.  
- Multi-tender sums.  
- Refund ≤ paid; invoice status after refund.

### 2.6 Inventory consistency
- Sale decrements correct branch only.  
- Concurrent sales cannot drive qty negative.  
- PO receive increments.  
- Low-stock event when crossing threshold (once).

### 2.7 Refund scenarios
- Full refund; partial refund; double-refund blocked.  
- Commission reverse if policy C (Q-06).  
- Permission denied for unauthorized role.

---

## 3. Unit Testing Focus

| Module | Cases |
|---|---|
| Availability | Overlap detection; leave blocks; outside shift |
| Tax | Inclusive vs exclusive; multi-rate |
| Commission | Percentage of service line; rounding |
| Loyalty | Earn/redeem; insufficient points |
| Status machine | Illegal transitions rejected |
| Invoice totals | Subtotal + discount + tax = grand |

---

## 4. Integration / API Testing by Module

### Auth
- Positive: login each role.  
- Negative: bad password; expired OTP; reused OTP.  
- Edge: suspended salon user.

### Customers
- Positive: create/list/update.  
- Negative: duplicate mobile 409; missing mobile 400.  
- Edge: deactivate then booking rules.

### Services
- Positive: CRUD; assign staff.  
- Negative: book with unqualified staff 422.  
- Edge: deactivated service hidden from booking.

### Appointments
- Positive: create → confirm → check-in → start → complete.  
- Negative: conflict; cancel completed.  
- Edge: walk-in; no-show; multi-service.

### POS / Payments
- Positive: invoice + full pay + PDF.  
- Negative: pay amount > balance; invalid method.  
- Edge: partial then complete; webhook idempotency.

### Inventory
- Positive: PO receive → sell.  
- Negative: oversell.  
- Edge: expiry field optional.

### Reports
- Positive: date + branch filters; export.  
- Negative: Manager requests other branch.  
- Edge: empty date range.

### Public booking
- Positive: 11-step create.  
- Negative: slot taken; invalid slug.  
- Edge: guest booking; cancel token.

---

## 5. Frontend Testing

| Area | Scenarios |
|---|---|
| Auth redirects | Role lands on correct home |
| PermissionGate | Buttons hidden/disabled |
| Appointment form | Validation messages; conflict toast |
| POS | Add lines; pay partial; success receipt |
| Calendar | Switch day/week/month; loading/empty |
| Responsive | Key flows on mobile viewport |
| Branch switcher | Owner switches; Manager locked |

---

## 6. Security Testing

| Test | Expectation |
|---|---|
| JWT tamper | 401 |
| Expired access + valid refresh | New access |
| IDOR appointment | 403/404 |
| Privilege escalation (Staff → create invoice) | 403 |
| Webhook bad signature | 401 |
| OTP brute force | 429 |
| File upload exe | Rejected |
| XSS in customer notes | Escaped in UI |

---

## 7. Performance Testing

| Scenario | Guidance |
|---|---|
| Calendar 1 day / 50 staff | Interactive latency |
| Customer search 100k rows | Indexed mobile/name |
| Monthly sales report | Completes or async job |
| Concurrent booking 20 users same slot | One winner |

---

## 8. End-to-End Scenarios (Acceptance Mapping)

| E2E ID | Flow | AC |
|---|---|---|
| E2E-01 | Role logins | AC-001 |
| E2E-02 | Owner sets salon profile | AC-002 |
| E2E-03 | Create/manage appointment | AC-003 |
| E2E-04 | Double-book blocked | AC-004 |
| E2E-05 | CRM CRUD | AC-005 |
| E2E-06 | Configure service price | AC-006 |
| E2E-07 | Receptionist invoice | AC-007 |
| E2E-08 | Payment + reconcile | AC-008 |
| E2E-09 | Staff sees assigned only | AC-009 |
| E2E-10 | Owner sales report | AC-010 |
| E2E-11 | Permission denial cases | AC-011 |
| E2E-12 | Cross-salon isolation | AC-012 |
| E2E-13 | Responsive smoke | AC-013 |
| E2E-14 | Backup restore drill | AC-014 |

---

## 9. Per-Module Positive / Negative / Edge Checklist

| Module | Positive | Negative | Edge |
|---|---|---|---|
| Auth | OTP login | Wrong OTP | Suspended salon |
| Branch | Create second branch | Delete last branch policy | Manager scope |
| Staff | Onboard + shift | Invalid commission % | Multi-branch assign |
| CRM | Register walk-in customer | Dup mobile | Guest merge by phone |
| Services | Package create | Negative duration | Branch price override |
| Appointments | Full lifecycle | Conflict | Concurrent book |
| POS | Mixed service+product | Empty cart | Tax rounding |
| Payments | UPI+Cash split | Overpay | Gateway delay |
| Refunds | Partial | Second refund | Commission reverse |
| Inventory | Low stock alert | Negative adjust | Expiry null |
| Commission | Auto create | Unpaid invoice no commission | Refund reverse |
| Loyalty | Earn+redeem | Over-redeem | Expiry |
| Membership | Renew | Expired benefits | Reminder job |
| Notifications | Confirm sent | Provider fail still books | Idempotent retry |
| Reports | Export Excel | Unauthorized export | Huge range async |

---

## 10. Test Data Strategy

- Seed script: 2 salons, 2 branches each, all 6 roles, sample services/staff/customers.  
- Deterministic clocks for reminder/commission tests.  
- Never use production data.  
- Tag tests `@p1` `@p2` `@isolation` `@finance`.

---

## 11. Exit Criteria for Release

1. All E2E-01…14 pass on staging.  
2. Isolation suite 100% pass.  
3. No open Critical defects.  
4. Backup restore demonstrated.  
5. Performance budgets met for calendar + dashboard.  
6. Security checklist signed.
