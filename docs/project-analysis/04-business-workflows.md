# 04 — Business Workflows

Only workflows supported by the PRD are mandatory. Recommended extras are labeled **R**.

---

## Workflow Index

| ID | Workflow | Source |
|---|---|---|
| WF-01 | Appointment lifecycle | E §8.1 |
| WF-02 | Billing / POS | E §8.2 |
| WF-03 | Staff commission | E §8.3 |
| WF-04 | Inventory | E §8.4 |
| WF-05 | Online booking (11 steps) | E §5 |
| WF-06 | Appointment reschedule | E |
| WF-07 | Appointment cancel | E |
| WF-08 | Walk-in handling | E |
| WF-09 | Customer registration | E |
| WF-10 | Employee onboarding | E |
| WF-11 | Branch creation | E |
| WF-12 | Salon activation (platform) | E capabilities |
| WF-13 | Refund | E |
| WF-14 | Membership renew | E |
| WF-15 | Attendance & leave | E |
| WF-16 | Low-stock alert | E |
| WF-R01 | Stock transfer | R |
| WF-R02 | Daily cash closing formal | R (report E) |
| WF-R03 | Subscription billing cycle | R/P3 |

---

## WF-01 — Appointment Lifecycle

**PRD path:** Customer Booking → Confirmation → Check-In → Service Started → Service Completed → Invoice Generated → Payment Received → Appointment Closed

```mermaid
flowchart TD
  A[Initiate booking] --> B{Staff available?}
  B -->|No| Z[Reject / suggest alternatives]
  B -->|Yes| C[Create Appointment Pending]
  C --> D[Send confirmation]
  D --> E[Confirmed]
  E --> F[Checked In]
  F --> G[In Progress]
  G --> H[Completed]
  H --> I[Generate Invoice]
  I --> J{Payment complete?}
  J -->|Yes| K[Appointment Closed]
  J -->|Partial| L[Outstanding balance]
  E --> M[Cancelled]
  E --> N[No Show]
  E --> O[Reschedule path]
```

| # | Question | Answer |
|---|---|---|
| 1 | Who initiates? | Customer (online), Receptionist, Manager, Owner; walk-in via Receptionist |
| 2 | Responsible role | Receptionist/Manager for desk; Customer for self-service |
| 3 | Starts where? | Appointments screen, Calendar, or public booking |
| 4 | Screen | `/appointments/create`, `/book`, Staff `My Appointments` for status |
| 5 | Information entered | Branch, customer, services, staff, datetime, notes |
| 6 | Validations | Availability; skill map; business hours; required contact |
| 7 | Backend | Conflict check → insert appointment + lines → notify |
| 8 | DB | `appointments`, `appointment_services`; later `invoices`, `payments` |
| 9 | Other modules | CRM, Services, Staff, Notifications, POS, Commissions |
| 10 | Notifications | Confirmation; later reminders |
| 11 | Success | Status Confirmed (or Pending→Confirmed); shown on calendar |
| 12 | Failure | 409 conflict; validation errors; no slot |
| 13 | Permissions | `appointment.create` / customer self-book |
| 14 | Exceptions | No-show; cancel; staff sick → reschedule; concurrent double-book race |

---

## WF-02 — Billing / POS

**PRD path:** Select Customer → Add Services → Add Products → Apply Discount → Calculate Tax → Generate Invoice → Receive Payment → Print or Share Receipt

```mermaid
flowchart TD
  A[Select Customer] --> B[Add services]
  B --> C[Add products]
  C --> D[Apply discount/coupon]
  D --> E[Calculate GST]
  E --> F[Generate Invoice]
  F --> G[Take payment methods]
  G --> H{Fully paid?}
  H -->|Yes| I[Receipt PDF / WhatsApp]
  H -->|No| J[Record partial; outstanding]
  C --> K{Stock available?}
  K -->|No| L[Block product line]
```

| Aspect | Detail |
|---|---|
| Initiator | Receptionist (primary), Manager, Owner |
| Screen | `/pos` |
| Inputs | Customer, line items, discount, payments[] |
| Validations | ≥1 line; amounts ≥0; payment ≤ balance; tax config present |
| Backend | Create invoice + items; optional inventory decrement; payment rows |
| DB | `invoices`, `invoice_items`, `payments`; `inventory` update |
| Notify | Invoice + payment confirmation |
| Failure | Payment gateway fail → invoice unpaid/partial; stock fail → no product line |
| Permissions | `invoice.create`, `payment.create` |

---

## WF-03 — Staff Commission

**PRD path:** Service Completed → Invoice Generated → Commission Calculated → Commission Added to Staff Account → Commission Report Generated

| Aspect | Detail |
|---|---|
| Initiator | System (after invoice/payment rules) |
| Inputs | Appointment services, staff commission %, invoice totals |
| Backend | Compute amount; insert `staff_commissions` |
| DB | `staff_commissions` linked to invoice/appointment/employee |
| Report | Commission report (REQ-RPT-013) |
| Open | When to calc (complete vs paid); refunds reverse? (Q-06) |

---

## WF-04 — Inventory

**PRD path:** Product Purchase → Stock Added → Product Used or Sold → Stock Updated → Minimum Stock Check → Low-Stock Notification

| Aspect | Detail |
|---|---|
| Initiator | Owner (PO); System (sale) |
| Screens | Suppliers, Purchase Orders, Inventory, POS |
| Backend | Increase on receive; decrease on product sale |
| DB | `purchase_orders`, `inventory`, movements (T) |
| Notify | Low inventory alert |
| Open | Service consumption BOM (Q-16); transfers (Q-03) |

---

## WF-05 — Online Booking (11 Steps)

1. Customer opens salon booking website  
2. Selects salon branch  
3. Selects service  
4. Selects preferred staff  
5. Selects available date  
6. Selects available time slot  
7. Enters contact information  
8. Reviews booking details  
9. Confirms appointment  
10. System generates booking confirmation  
11. Customer receives notification  

**Additional (E):** online payment, advance payment, cancel, reschedule, history, login, guest booking, automated reminders.

```mermaid
flowchart TD
  A[Open booking site] --> B[Select branch]
  B --> C[Select service]
  C --> D[Select staff]
  D --> E[Select date]
  E --> F[Select slot]
  F --> G{Login or Guest?}
  G --> H[Enter / confirm contact]
  H --> I[Review]
  I --> J{Advance pay required?}
  J -->|Yes| K[Pay online]
  J -->|No| L[Confirm]
  K --> L
  L --> M[Create appointment]
  M --> N[Notify customer]
```

---

## WF-06 — Reschedule

1. Actor: Customer / Receptionist / Manager / Owner  
2. Load appointment → choose new slot → validate availability → update times/staff → status remains Confirmed (or Pending if policy) → notify reschedule  
3. Failure: slot taken → keep original  
4. Permission: `appointment.reschedule` or own booking

---

## WF-07 — Cancel

1. Actor as above  
2. Validate cancellation policy window (settings; details M)  
3. Status → Cancelled; free slot; notify  
4. If advance paid → refund/forfeit per policy (M)  
5. Permission: `appointment.cancel`

---

## WF-08 — Walk-In

1. Receptionist starts walk-in on Appointments or POS  
2. Select/create customer  
3. Assign available staff/service now  
4. Often status Checked In or In Progress immediately  
5. Complete → invoice → pay  
6. Edge: no staff free → waitlist (R) or refuse

---

## WF-09 — Customer Registration

1. Receptionist/Owner/Manager or Customer self-register / guest capture  
2. Inputs: name, mobile (required), email, etc.  
3. Validate unique mobile per salon  
4. Create `customers` (+ address)  
5. Success: usable in booking/POS

---

## WF-10 — Employee Onboarding

1. Owner creates employee profile (PRD fields)  
2. Assign role, services, branch(es), schedule, salary, commission %  
3. Optionally create login user  
4. Status Active  
5. Employee can login to Staff Panel

---

## WF-11 — Branch Creation

1. Owner opens Branch Management  
2. Enter branch info; assign manager; assign employees  
3. Configure branch services/prices; initialize inventory  
4. Branch appears in booking and filters

---

## WF-12 — Salon Activation (Platform)

1. Super Admin creates salon (+ owner user)  
2. Assign subscription (P3 full)  
3. Activate → Owner can configure profile  
4. Suspend → block salon logins

---

## WF-13 — Refund

1. Manager/Owner opens invoice  
2. Enter refund amount ≤ paid  
3. Optional approval (Q-09)  
4. Create `refunds`; adjust outstanding; reverse commission if policy  
5. Notify customer  
6. Failure: amount invalid; already fully refunded

---

## WF-14 — Membership Renew

1. System detects approaching expiry OR Owner/Customer renews  
2. Payment collected  
3. Extend validity; track usage  
4. Send renewal reminder / confirmation

---

## WF-15 — Attendance & Leave

**Attendance:** Staff check-in/out → `employee_attendance` rows → visible to Manager/Owner.  

**Leave:** Staff submits request → Manager/Owner approve/reject (M) → schedule blocks availability → notify staff.

---

## WF-16 — Low-Stock Alert

Triggered when inventory qty ≤ minimum after sale or adjustment → notify Owner/Manager → appears on dashboard insights.

---

## Recommended Workflows (R)

### WF-R01 Stock Transfer
Source branch → destination branch → qty validation → transit/complete → audit. **Not in PRD** — ask before building.

### WF-R02 Formal Cash Closing
Open drawer → record expected vs counted → variance approval → daily cash closing report (report is E).

### WF-R03 Subscription Cycle
Plan renew → charge → grace → suspend salon on failure (P3).

---

## Cross-Workflow Module Impact Matrix

| Workflow | CRM | Apt | POS | Inv | Comm | Notify | Finance |
|---|---|---|---|---|---|---|---|
| Appointment | R/W | W | — | — | — | W | — |
| Complete+Bill | R | U | W | U | W | W | W |
| Online book | W | W | maybe pay | — | — | W | — |
| Purchase stock | — | — | — | W | — | maybe | W |
| Refund | R | maybe | U | maybe reverse | U | W | W |
