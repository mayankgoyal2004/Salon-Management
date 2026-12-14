# 09 — Notifications and Automation

**Channels (E):** WhatsApp, SMS, Email, In-App  
**Integrations (E):** WhatsApp Business API, SMS gateway, email service  
**Principle (T):** Notifications are asynchronous; failures must not block POS or booking commits.

---

## 1. Architecture (Technical)

```
Domain event → Outbox row → Worker → Channel provider → Update status
                              ↓ fail
                         Retry / dead-letter
```

| Component | Responsibility |
|---|---|
| Domain services | Emit events after successful DB commit |
| `notifications` table | Durable outbox + in-app feed |
| Worker/cron | Send + retry |
| Settings | Per-salon channel enablement & templates |

---

## 2. Event Catalog

| ID | Event | Trigger | Recipient | Channels | Purpose | Required data | Conditions | Retry |
|---|---|---|---|---|---|---|---|---|
| N01 | Appointment confirmation | Appointment created/confirmed | Customer (+ Staff R) | WA/SMS/Email/In-App | Confirm booking | Branch, datetime, services, staff, booking ref | Channel enabled; customer contact present | Yes exponential |
| N02 | Appointment reminder | Cron before start | Customer | WA/SMS/Email/In-App | Reduce no-shows | Same as N01 + “starts in X” | Not cancelled; lead time from settings (**M** default e.g. 24h/2h) | Yes |
| N03 | Appointment cancellation | Status → Cancelled | Customer | WA/SMS/Email/In-App | Inform cancellation | Ref, datetime, policy notes | — | Yes |
| N04 | Appointment reschedule | Reschedule success | Customer | WA/SMS/Email/In-App | New time confirmation | Old + new datetime, staff | — | Yes |
| N05 | Payment confirmation | Payment recorded | Customer | WA/SMS/Email/In-App | Payment proof | Amount, method, invoice # | — | Yes |
| N06 | Invoice notification | Invoice finalized / share action | Customer | WA/Email/In-App (+ WA share E) | Deliver invoice | PDF link, totals | — | Yes |
| N07 | Birthday greeting | Daily job on DOB | Customer | WA/SMS/Email | Engagement / offer | Name, offer code (**M**) | DOB set; marketing opt-in (**M**/R) | Limited retries |
| N08 | Membership renewal reminder | Cron before expiry | Customer | WA/SMS/Email/In-App | Renew membership | Plan, expiry, renew link | Active membership nearing end | Yes |
| N09 | Promotional offer | Campaign trigger | Segment of customers | WA/SMS/Email | Marketing | Offer copy | Owner-initiated; opt-in (**M**) | Yes |
| N10 | Low inventory alert | Qty ≤ min after movement | Owner, Manager | In-App, Email (SMS R) | Reorder | Product, branch, qty, min | Threshold crossed (debounce) | Yes |
| N11 | OTP | Auth OTP request | User | SMS/Email | Login/verify | OTP code, expiry | Rate limited | No (user re-request) |

### Related events (R — not fully specified in PRD)

| ID | Event | Notes |
|---|---|---|
| N12 | Leave approved/rejected | Leave exists in PRD; notify staff (R) |
| N13 | Payroll / commission paid | Nice-to-have (R) |
| N14 | Salon suspended | Notify Owner (R) |
| N15 | Online booking payment failed | Customer retry (R) |

---

## 3. Channel Rules

| Channel | Best for | Constraints |
|---|---|---|
| WhatsApp | Confirmations, invoices, reminders | Template approval; Business API credentials |
| SMS | OTP, fallback reminders | Cost; DLT/compliance in India (ops concern) |
| Email | Invoices/PDF, reports, low stock | Deliverability |
| In-App | Staff/Owner alerts, unread center | Requires login |

Salon **notification settings** (E) control which events/channels are active.

---

## 4. Message Purpose Templates (content outline)

Templates should be configurable; below is purpose-only (not final copy).

| Event | Message purpose |
|---|---|
| Confirmation | “Your appointment at {branch} on {datetime} for {services} with {staff} is confirmed. Ref {id}.” |
| Reminder | “Reminder: appointment tomorrow/in 2 hours…” |
| Cancel | “Your appointment on {datetime} was cancelled.” |
| Reschedule | “Updated to {newDatetime} with {staff}.” |
| Payment | “We received {amount} for invoice {number}.” |
| Invoice | “Invoice {number} total {amount}. View/download: {link}” |
| Birthday | “Happy birthday {name}! {offer}” |
| Membership | “Your {plan} expires on {date}. Renew to keep benefits.” |
| Promo | Owner-defined |
| Low stock | “{product} at {branch} is low ({qty}/{min}).” |

---

## 5. Automation Jobs

| Job | Schedule | Actions |
|---|---|---|
| Appointment reminders | Every 5–15 min | Find due reminders; enqueue N02 |
| Birthday greetings | Daily local morning | Enqueue N07 |
| Membership expiry | Daily | Enqueue N08 |
| Outbox dispatcher | Continuous/queue | Send pending notifications |
| Retry sweeper | Continuous | Retry failed with backoff |
| Inventory debounce | On write + sweep | Prevent alert storms |

---

## 6. Data Contract per Notification

Minimum payload fields:

```json
{
  "event": "appointment.confirmed",
  "salonId": "uuid",
  "branchId": "uuid",
  "recipient": { "type": "customer", "id": "uuid", "phone": "", "email": "" },
  "channels": ["whatsapp", "sms"],
  "templateCode": "APT_CONFIRM",
  "data": {},
  "idempotencyKey": "appointment:{id}:confirm"
}
```

Idempotency prevents duplicate sends on worker retries.

---

## 7. Failure & Retry Behavior (T)

| Attempt | Delay |
|---|---|
| 1 | Immediate |
| 2 | 1 minute |
| 3 | 5 minutes |
| 4 | 30 minutes |
| 5 | 2 hours |
| After max | `dead` status; ops alert |

- Do not retry permanent errors (invalid number, template rejected).  
- Provider outage → retry.  
- User-facing booking/POS returns success even if notify pending.

---

## 8. Permissions

| Action | Role |
|---|---|
| Configure notification settings | Owner (platform defaults: Super Admin) |
| Manual resend invoice/share | Receptionist, Manager, Owner |
| View in-app notifications | Authenticated recipient |
| Trigger promos | Owner |

---

## 9. MVP vs Later

| Phase | Scope |
|---|---|
| P1 | Email + In-App for confirmation/cancel; OTP |
| P2 | WhatsApp notifications; low stock; membership reminders |
| P3 | Marketing automation / campaigns (future PRD items) |

---

## 10. Compliance Notes (Operational)

- Store opt-in/opt-out where marketing messages are sent (**M**/R).  
- Mask PII in logs.  
- Align WhatsApp template usage with Meta policies.  
- Never put secrets (OTP) in In-App only when SMS/email required for auth.
