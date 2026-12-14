# 01 — PRD Analysis & Requirement Catalog

**Source:** Salon Management Software PRD v1.0 (13 pages)  
**Analysis date:** 2026-12-11  
**Status:** Complete page-by-page review

---

## 1. Document Coverage Checklist

| Page | Section | Reviewed |
|---|---|---|
| 1 | Cover / product type / target users | Yes |
| 2 | Contents | Yes |
| 3 | Product Overview, Objectives, Roles (start) | Yes |
| 4 | Roles (cont.), Dashboard, Appointments (start) | Yes |
| 5 | Appointments, CRM, Services | Yes |
| 6 | Staff, POS/Billing, Inventory (start) | Yes |
| 7 | Inventory, Finance, Membership/Loyalty, Notifications (start) | Yes |
| 8 | Notifications, Reports, Online Booking | Yes |
| 9 | Multi-Branch, Screen Structure (Admin/Staff) | Yes |
| 10 | Customer Panel, Workflows, System Settings | Yes |
| 11 | NFR, Tech Stack, Database Modules (start) | Yes |
| 12 | Database Modules, MVP Priorities, Acceptance (start) | Yes |
| 13 | Acceptance (cont.), Future Enhancements, Vision | Yes |

---

## 2. Product Overview

| Field | Value | Source |
|---|---|---|
| Product name | Salon Management Software | E |
| Type | Web Application / Mobile Application | E |
| Nature | All-in-one platform for appointments, customers, staff, billing, inventory, business insight | E |
| Primary objective | Reduce manual work, improve customer experience, increase efficiency, real-time owner insight | E |
| Vision | Scalable SaaS for individual salons, chains, and multi-location beauty businesses | E |

---

## 3. Requirement Catalog Format

Each requirement includes:

1. Requirement ID  
2. Name  
3. Detailed explanation  
4. Business purpose  
5. Users/roles  
6. Inputs  
7. Outputs  
8. Business rules / validations  
9. Module dependencies  
10. Priority  
11. Source (E / T / R / M)

---

## 4. Product Objectives

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-OBJ-01 | Appointment scheduling | Simplify appointment scheduling and management | Reduce booking friction and no-shows | Owner, Manager, Receptionist, Staff, Customer | Services, staff, datetime | Bookings, calendar | Prevent conflicts | Appointments, Staff, Services | Critical | E |
| REQ-OBJ-02 | Customer & history | Manage customer information and service history | CRM retention and personalization | Owner, Manager, Receptionist, Customer | Profile fields | Customer records, history | Unique contact per salon (T) | CRM | Critical | E |
| REQ-OBJ-03 | Billing automation | Automate billing and payment collection | Faster checkout, accurate revenue | Owner, Manager, Receptionist | Services, products, tax | Invoices, payments | GST config, multiple methods | POS, Payments | Critical | E |
| REQ-OBJ-04 | Staff pay & commissions | Manage attendance, salaries, commissions | Fair payout and performance tracking | Owner, Manager, Staff | Attendance, invoices | Commission records, reports | % from staff profile | Staff, Finance | High | E |
| REQ-OBJ-05 | Inventory tracking | Track salon products and inventory | Avoid stockouts, control cost | Owner, Manager | Products, purchases, sales | Stock levels, alerts | Min stock thresholds | Inventory | High | E |
| REQ-OBJ-06 | Performance reports | Generate business performance reports | Data-driven decisions | Owner, Manager, Super Admin | Date/branch filters | Reports PDF/Excel | Branch + date filters | Reports | High | E |
| REQ-OBJ-07 | Loyalty / retention | Improve retention through loyalty programs | Repeat visits | Owner, Customer | Purchases, plans | Points, memberships | Earn/redeem rules (M) | Membership, Loyalty | Medium | E |
| REQ-OBJ-08 | Multi-branch | Support multiple salon branches | Chain operations | Owner, Manager | Branch config | Branch-scoped ops + consolidated reports | Branch isolation | Branches | High | E |
| REQ-OBJ-09 | Online booking | Provide online appointment booking | Reduce phone bookings | Customer, Guest | Branch, service, staff, slot | Confirmed booking | Availability check | Online Booking | High | E |
| REQ-OBJ-10 | Real-time monitoring | Enable real-time performance monitoring for owners | Live business control | Owner, Super Admin | Live aggregates | Dashboard widgets | Near-real-time (T) | Dashboard | High | E |

---

## 5. User Role Requirements

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-ROLE-001 | Super Admin | Platform-level control: all salons, subscriptions/plans, platform revenue/reports, users/permissions, activate/suspend/deactivate salons | Operate SaaS platform | Super Admin | Salon/plan data | Platform admin UI | Platform scope only | Auth, Subscriptions | Critical | E |
| REQ-ROLE-002 | Salon Owner | Full control of one business: profile, employees/permissions, services/pricing, appointments/customers, billing/finance reports, inventory/suppliers, performance | Run the salon business | Salon Owner | All salon config & ops data | Full salon admin panel | One salon tenant scope | All salon modules | Critical | E |
| REQ-ROLE-003 | Salon Manager | Daily operations, staff schedules, appointments/customers, sales/expenses, operational reports | Run day-to-day branch/salon ops | Salon Manager | Ops data | Manager dashboard | Scope vs Owner unclear (M) | Appointments, POS, Staff | Critical | E |
| REQ-ROLE-004 | Receptionist | Register customers, create appointments, walk-ins/check-ins, invoices/payments, view customers | Front desk | Receptionist | Customer, booking, payment | Appointments, invoices | No settings/admin (T/R) | CRM, Appointments, POS | Critical | E |
| REQ-ROLE-005 | Staff / Stylist | View assigned appointments & customer service details; update status; personal performance/commission; attendance | Deliver services | Staff/Stylist | Own schedule | Status updates, personal reports | Personal scope only | Appointments, Attendance, Commissions | Critical | E |
| REQ-ROLE-006 | Customer | Register/login; browse services & staff; book/cancel/reschedule; history; notifications; reviews | Self-service | Customer | Contact, preferences | Bookings, feedback | Own data only; guest booking allowed | Online Booking, CRM | Critical | E |

---

## 6. Dashboard Requirements

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-DASH-001 | Revenue widgets | Total revenue, monthly revenue, recent transactions | Financial snapshot | Owner, Manager | Date range, branch | Aggregates | Tenant/branch filter | Billing, Payments | High | E |
| REQ-DASH-002 | Appointment widgets | Total, completed, pending, cancelled; today's bookings | Ops snapshot | Owner, Manager, Receptionist | Date, branch | Counts/lists | Status taxonomy | Appointments | High | E |
| REQ-DASH-003 | People widgets | Total customers; active employees; staff availability | Capacity awareness | Owner, Manager | Branch | Counts | Active status only | CRM, Staff | Medium | E |
| REQ-DASH-004 | Insights widgets | Top-selling services; low-stock alerts | Actionable insight | Owner, Manager | Period, inventory | Ranked lists, alerts | Min-stock threshold | Services, Inventory | Medium | E |

---

## 7. Appointment Management

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-APT-001 | Create for existing customer | Book appointment for known customer | Scheduled service | Receptionist, Manager, Owner | Customer, services, staff, datetime, branch | Appointment | Staff availability | CRM, Services, Staff | Critical | E |
| REQ-APT-002 | Register during booking | Create customer while booking | Avoid booking friction | Receptionist, Manager, Owner | New customer fields | Customer + appointment | Required contact fields | CRM | Critical | E |
| REQ-APT-003 | Walk-in appointments | Support unscheduled arrivals | Capture walk-in revenue | Receptionist, Manager | Customer/guest, services, staff | Appointment (often Checked In) | May skip Pending | Appointments, POS | Critical | E |
| REQ-APT-004 | Service/staff/datetime select | Select services, assign staff, choose date/time | Complete booking payload | All booking roles | Catalogue + calendar | Appointment lines | Duration & skill match (T) | Services, Staff | Critical | E |
| REQ-APT-005 | Availability & anti double-book | Check staff availability; prevent double bookings | No overbooking | System | Staff, time range | Accept/reject | Hard conflict block | Staff, Shifts | Critical | E |
| REQ-APT-006 | Reschedule | Change appointment time/staff | Flexibility | Receptionist, Manager, Owner, Customer | New slot | Updated appointment | Re-validate availability | Notifications | High | E |
| REQ-APT-007 | Cancel | Cancel appointment | Free slot / policy | Same as reschedule | Reason (R) | Cancelled status | Cancellation policy (M) | Settings, Notifications | High | E |
| REQ-APT-008 | Calendar views | Daily, weekly, monthly views | Visual scheduling | Owner, Manager, Receptionist, Staff | View mode, branch | Calendar UI | Performance NFR | Appointments | High | E |
| REQ-APT-009 | Status updates | Lifecycle status management | Track service progress | Receptionist, Staff, Manager | Status transition | Updated status | Allowed transitions (T) | Appointments | Critical | E |
| REQ-APT-010 | Confirmations & reminders | Send confirmation and reminder notifications | Reduce no-shows | System | Appointment data | Notifications | Channel settings | Notifications | High | E |
| REQ-APT-011 | Appointment history | Maintain historical records | Audit & CRM | Owner, Manager, Receptionist | Filters | History list | Soft retention | CRM, Audit | Medium | E |
| REQ-APT-012 | Appointment statuses | Pending, Confirmed, Checked In, In Progress, Completed, Cancelled, No Show | Shared vocabulary | All | — | Status enum | Exact set from PRD | — | Critical | E |

**Status machine (E + transition rules T):**

```
Pending → Confirmed → Checked In → In Progress → Completed
Any pre-complete (except Completed) → Cancelled
Confirmed/Checked In → No Show
```

---

## 8. Customer Management (CRM)

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-CRM-001 | Profile data | Name, mobile, email, DOB, address; gender if voluntary | Identity | Receptionist, Manager, Owner, Customer | Profile form | Customer record | Mobile uniqueness per salon (T) | — | Critical | E |
| REQ-CRM-002 | Service/purchase history | Track past services and purchases | Personalization | Same | — | History views | Linked invoices/appointments | Appointments, POS | High | E |
| REQ-CRM-003 | Spend & visit tracking | Total spending and visit counts | Loyalty/segmentation | Owner, Manager | Aggregations | Metrics | From paid invoices (T) | Billing | High | E |
| REQ-CRM-004 | Preferences & notes | Store preferences and staff notes | Better service | Receptionist, Manager, Owner, Staff (read) | Notes text | Stored notes | Staff visibility limited (R) | — | Medium | E |
| REQ-CRM-005 | Loyalty & memberships link | Attach loyalty points and memberships | Retention | Owner, Customer | Program data | Balances, plans | See Membership module | Loyalty, Membership | Medium | E |
| REQ-CRM-006 | Birthday & promo notifications | Birthday offers and promotional notifications | Engagement | System, Owner | DOB, campaigns | Outbound messages | Opt-in (R/M) | Notifications | Medium | E |
| REQ-CRM-007 | Add/edit customers | Create and update records | Front desk ops | Receptionist, Manager, Owner | Form | Saved customer | Validation on contact | — | Critical | E |
| REQ-CRM-008 | Delete/deactivate | Delete or deactivate per retention policies | Compliance | Owner (Manager?) | Policy choice | Soft/hard change | Retention policy (M) | Settings | High | E |

---

## 9. Service Management

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-SVC-001 | Service CRUD/deactivate | Create, edit, deactivate services | Catalogue control | Owner | Service fields | Service records | Soft deactivate preferred (T) | — | Critical | E |
| REQ-SVC-002 | Categories | Create service categories | Navigation/org | Owner | Category name | Categories | Examples in PRD | — | High | E |
| REQ-SVC-003 | Descriptions & images | Rich service content | Marketing/booking UX | Owner | Text, image file | Media URLs | S3 storage (E stack) | File storage | Medium | E |
| REQ-SVC-004 | Price & duration | Set prices and durations | Scheduling & billing | Owner | Money, minutes | Priced services | Duration > 0 | Appointments, POS | Critical | E |
| REQ-SVC-005 | Service discounts | Configure service-specific discounts | Promotions | Owner | Discount rules | Adjusted price | Stacking rules (M) | POS | Medium | E |
| REQ-SVC-006 | Service packages | Create packages | Upsell | Owner | Bundle definition | Packages | Validity/sessions (M) | Membership/POS | Medium | E |
| REQ-SVC-007 | Staff assignment to services | Map who can perform which service | Correct booking | Owner, Manager | Employee↔service | Mapping | Booking must honor map (T) | Staff | Critical | E |
| REQ-SVC-008 | Service availability | Manage when services are available | Capacity control | Owner | Availability rules | Bookable flags | Branch overrides (E multi-branch) | Branches | High | E |

**Example categories (E):** Hair, Skin Care, Facial, Makeup, Nail, Grooming, Spa, Bridal Packages.

---

## 10. Staff Management

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-STF-001 | Employee profiles | Add/edit employee profiles | HR master data | Owner, Manager | PRD field list | Employee record | Employment status | Auth (user link T) | Critical | E |
| REQ-STF-002 | Assign roles & services | Role + service skills | Access & booking | Owner | Role, services | Assignments | RBAC sync | Auth, Services | Critical | E |
| REQ-STF-003 | Working hours & shifts | Manage schedules | Availability | Owner, Manager | Shift templates | Shifts | Used by booking engine | Appointments | High | E |
| REQ-STF-004 | Attendance tracking | Track attendance | Payroll basis | Staff, Manager, Owner | Check-in/out | Attendance rows | One open session (T) | — | High | E |
| REQ-STF-005 | Leave requests | Manage leave | Coverage planning | Staff, Manager, Owner | Leave request | Approved/denied | Approval path (M) | Notifications | High | E |
| REQ-STF-006 | Salary information | Manage salary structure | Compensation | Owner | Salary fields | Stored structure | Confidential access | Finance | High | E |
| REQ-STF-007 | Commission percentage | Configure commission % | Incentive pay | Owner | Percentage | Commission basis | Calc timing (M) | Commissions | High | E |
| REQ-STF-008 | Performance & reports | Track performance; employee reports | Coaching | Owner, Manager, Staff (self) | Metrics | Reports | Personal vs org scope | Reports | Medium | E |

**Employee fields (E):** name, mobile, email, address, joining date, designation, salary structure, commission %, assigned services, working schedule, employment status.

---

## 11. POS and Billing

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-POS-001 | Generate invoices | Create invoices at checkout | Revenue capture | Receptionist, Manager, Owner | Customer, lines | Invoice | Immutable after finalize (T) | CRM | Critical | E |
| REQ-POS-002 | Multi services & products | Add multiple services and products | Mixed checkout | Same | Line items | Invoice items | Snapshot prices (T) | Services, Products | Critical | E |
| REQ-POS-003 | Discounts & coupons | Apply discounts and coupons | Promotions | Same | Discount/coupon | Reduced total | Stacking (M) | Settings | High | E |
| REQ-POS-004 | GST tax calculation | Calculate taxes with GST configuration | Tax compliance | System | Tax settings | Tax lines/totals | GST details (M) | Settings | Critical | E |
| REQ-POS-005 | Partial & advance payments | Accept partial and advance payments | Flexible collection | Same | Amount, method | Payment records | Amount ≤ balance | Payments | Critical | E |
| REQ-POS-006 | Refunds | Process refunds | Corrections | Manager/Owner (R) | Refund amount | Refund record | ≤ paid amount (T) | Payments | High | E |
| REQ-POS-007 | Payment receipts | Generate receipts | Proof of payment | Same | Payment | Receipt | Linked to invoice | — | High | E |
| REQ-POS-008 | Payment history | Maintain payment history | Reconciliation | Owner, Manager, Receptionist | Filters | History | Auditability | Audit | High | E |
| REQ-POS-009 | Print / PDF invoice | Print or download PDF | Offline share | Same | Invoice id | PDF | Template from settings | Settings | High | E |
| REQ-POS-010 | WhatsApp share invoice | Share invoices via WhatsApp | Customer convenience | Same | Invoice id | Outbound message | WhatsApp API | Notifications | Medium | E |

**Payment methods (E):** Cash, UPI, Debit Card, Credit Card, Online Payment, Bank Transfer.

---

## 12. Inventory Management

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-INV-001 | Product catalogue | Add/edit/deactivate products | Sellable SKUs | Owner | Product fields | Products | Soft deactivate (T) | — | High | E |
| REQ-INV-002 | Categories & descriptions | Organize products | UX | Owner | Category, text | Catalogue | — | — | Medium | E |
| REQ-INV-003 | SKU & barcode | Maintain identifiers | Scanning/lookup | Owner | SKU, barcode | Unique codes | Unique per salon (T) | POS | Medium | E |
| REQ-INV-004 | Purchase & selling prices | Cost and retail price | Margin tracking | Owner | Prices | Priced products | sell ≥ 0 | Finance | High | E |
| REQ-INV-005 | Stock qty / purchase / consumption | Track movements | Accurate on-hand | Owner, System | Movements | Inventory qty | Branch-specific (E) | Branches, POS | High | E |
| REQ-INV-006 | Min stock & low-stock alerts | Thresholds and alerts | Reorder | Owner, Manager | min_qty | Notifications | Qty ≤ min | Notifications | High | E |
| REQ-INV-007 | Expiry tracking | Track expiry where applicable | Safety/waste | Owner | Expiry date | Alerts (R) | Optional per product | — | Medium | E |
| REQ-INV-008 | Suppliers | Manage suppliers | Procurement | Owner | Supplier profile | Supplier records | — | Purchasing | High | E |
| REQ-INV-009 | Purchase records | Record purchases | Stock in | Owner | PO data | Stock increase | Receive flow (T) | Inventory | High | E |
| REQ-INV-010 | Inventory reports | Generate inventory reports | Visibility | Owner, Manager | Filters | Report | Branch filter | Reports | Medium | E |

---

## 13. Financial Management

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-FIN-001 | Daily/monthly revenue | Revenue aggregates | Cash control | Owner, Manager | Period, branch | Totals | Paid only vs billed (M) | Payments | High | E |
| REQ-FIN-002 | Service & product sales | Split revenue types | Mix analysis | Owner | Period | Breakdown | From invoice items | POS | High | E |
| REQ-FIN-003 | Expenses & supplier payments | Track outflows | Cost control | Owner, Manager | Expense forms | Expense records | Branch tagging | Inventory | High | E |
| REQ-FIN-004 | Salaries & commissions | Track staff payouts | Payroll insight | Owner | Salary/commission data | Payout views | Commission rules (M) | Staff | High | E |
| REQ-FIN-005 | Refunds & outstanding | Track refunds and unpaid balances | Receivables | Owner, Manager | Invoice status | AR list | Partial pay states | POS | High | E |
| REQ-FIN-006 | Profit & loss report | P&L | Profitability | Owner | Period | P&L | Expense + COGS definition (M) | Reports | High | E |
| REQ-FIN-007 | Tax report | Tax reporting | Compliance | Owner | Period | Tax summary | GST config | Settings | High | E |
| REQ-FIN-008 | Daily cash closing | End-of-day cash report | Drawer reconcile | Owner, Manager, Receptionist (R) | Day, branch | Closing report | Mandatory? (M) | Payments | High | E |

---

## 14. Membership & Loyalty

| ID | Name | Explanation | Purpose | Roles | Inputs | Outputs | Rules | Dependencies | Priority | Source |
|---|---|---|---|---|---|---|---|---|---|---|
| REQ-MEM-001 | Membership plans | Create plans with prices, validity, benefits | Recurring revenue | Owner | Plan fields | Plans | Benefits schema (M) | Billing | Medium | E |
| REQ-MEM-002 | Membership usage & renewals | Track usage; manage renewals; reminders | Retention | Owner, Customer, System | Membership | Status + reminders | Expiry rules (M) | Notifications | Medium | E |
| REQ-LOY-001 | Loyalty programs | Create point programs | Engagement | Owner | Program rules | Program config | Earn/redeem (M) | — | Medium | E |
| REQ-LOY-002 | Award & redeem points | Points on purchases; redemption | Repeat visits | System, Receptionist, Customer | Invoice / redeem request | Loyalty transactions | Balance ≥ redeem | POS | Medium | E |

---

## 15. Notifications

| ID | Name | Channels | Priority | Source |
|---|---|---|---|---|
| REQ-NOT-001 | Appointment confirmation | WhatsApp, SMS, Email, In-App | High | E |
| REQ-NOT-002 | Appointment reminder | same | High | E |
| REQ-NOT-003 | Appointment cancellation | same | High | E |
| REQ-NOT-004 | Appointment rescheduling | same | High | E |
| REQ-NOT-005 | Payment confirmation | same | High | E |
| REQ-NOT-006 | Invoice notification | same | High | E |
| REQ-NOT-007 | Birthday greetings | same | Medium | E |
| REQ-NOT-008 | Membership renewal reminders | same | Medium | E |
| REQ-NOT-009 | Promotional offers | same | Medium | E |
| REQ-NOT-010 | Low inventory alerts | In-App, Email (R SMS) | High | E |
| REQ-NOT-011 | Third-party API integrations | WhatsApp Business API, SMS gateway, email | High | E |

---

## 16. Reports & Analytics

| ID | Report | Priority | Source |
|---|---|---|---|
| REQ-RPT-001 | Daily sales | High | E |
| REQ-RPT-002 | Weekly sales | High | E |
| REQ-RPT-003 | Monthly sales | High | E |
| REQ-RPT-004 | Yearly sales | Medium | E |
| REQ-RPT-005 | Appointment report | High | E |
| REQ-RPT-006 | Customer report | High | E |
| REQ-RPT-007 | Staff performance | High | E |
| REQ-RPT-008 | Service sales | High | E |
| REQ-RPT-009 | Product sales | High | E |
| REQ-RPT-010 | Inventory report | Medium | E |
| REQ-RPT-011 | Expense report | High | E |
| REQ-RPT-012 | Profit and loss | High | E |
| REQ-RPT-013 | Commission report | High | E |
| REQ-RPT-014 | Payment report | High | E |
| REQ-RPT-015 | Customer retention | Medium | E |
| REQ-RPT-016 | Filters & export | Date filters, branch filters, PDF & Excel export | Critical | E |

---

## 17. Online Booking System

| ID | Name | Priority | Source |
|---|---|---|---|
| REQ-OB-001 | Public booking website | High | E |
| REQ-OB-002 | Select branch | High | E |
| REQ-OB-003 | Select service | Critical | E |
| REQ-OB-004 | Select preferred staff | High | E |
| REQ-OB-005 | Select date | Critical | E |
| REQ-OB-006 | Select available time slot | Critical | E |
| REQ-OB-007 | Enter contact information | Critical | E |
| REQ-OB-008 | Review booking details | High | E |
| REQ-OB-009 | Confirm appointment | Critical | E |
| REQ-OB-010 | Generate confirmation | Critical | E |
| REQ-OB-011 | Customer notification | High | E |
| REQ-OB-012 | Online payment | High | E |
| REQ-OB-013 | Advance booking payment | High | E |
| REQ-OB-014 | Booking cancellation | High | E |
| REQ-OB-015 | Appointment rescheduling | High | E |
| REQ-OB-016 | Booking history | Medium | E |
| REQ-OB-017 | Customer login | High | E |
| REQ-OB-018 | Guest booking | High | E |
| REQ-OB-019 | Automated reminders | High | E |

---

## 18. Multi-Branch Management

| ID | Name | Priority | Source |
|---|---|---|---|
| REQ-BR-001 | Create multiple branches | Critical | E |
| REQ-BR-002 | Manage branch information | High | E |
| REQ-BR-003 | Assign branch managers | High | E |
| REQ-BR-004 | Assign employees to branches | High | E |
| REQ-BR-005 | Branch-specific services and prices | High | E |
| REQ-BR-006 | Branch appointments and inventory | Critical | E |
| REQ-BR-007 | Track branch revenue / compare performance | High | E |
| REQ-BR-008 | Consolidated reports | High | E |

---

## 19. Application Screen Structure (E)

### Super Admin Panel
Dashboard, Salon Management, Subscription Management, Subscription Plans, Payment Management, User Management, Platform Reports, Settings

### Salon Admin Panel
Dashboard, Appointments, Calendar, Customers, Services, Categories, Staff Management, Attendance, POS and Billing, Transactions, Inventory, Suppliers, Expenses, Memberships, Loyalty Programs, Reports and Analytics, Branch Management, Notifications, Settings

### Staff Panel
Dashboard, My Appointments, My Schedule, Customer Details, Attendance, My Commissions, My Performance, Profile

### Customer Panel
Home, Browse Services, Select Salon, Book Appointment, My Appointments, Booking History, Memberships, Loyalty Points, Offers, My Profile

---

## 20. System Settings

| ID | Setting area | Priority | Source |
|---|---|---|---|
| REQ-SET-001 | Salon business information | Critical | E |
| REQ-SET-002 | Business logo | Medium | E |
| REQ-SET-003 | Contact information | High | E |
| REQ-SET-004 | Address | High | E |
| REQ-SET-005 | Business opening hours | High | E |
| REQ-SET-006 | Currency settings | Critical | E |
| REQ-SET-007 | Tax settings | Critical | E |
| REQ-SET-008 | Invoice configuration | High | E |
| REQ-SET-009 | Appointment settings | High | E |
| REQ-SET-010 | Cancellation policies | High | E |
| REQ-SET-011 | Payment settings | High | E |
| REQ-SET-012 | Notification settings | High | E |
| REQ-SET-013 | Role and permission settings | Critical | E |
| REQ-SET-014 | Branch settings | High | E |
| REQ-SET-015 | Backup settings | High | E |

---

## 21. Non-Functional Requirements

| ID | Area | Requirement | Priority | Source |
|---|---|---|---|---|
| REQ-NFR-001 | Performance | Dashboard loads efficiently | High | E |
| REQ-NFR-002 | Performance | Calendars support fast navigation | High | E |
| REQ-NFR-003 | Performance | Search returns quick results | High | E |
| REQ-NFR-004 | Performance | Reports handle large datasets efficiently | High | E |
| REQ-NFR-005 | Security | Secure authentication and session management | Critical | E |
| REQ-NFR-006 | Security | Role-based access control | Critical | E |
| REQ-NFR-007 | Security | Password and data encryption | Critical | E |
| REQ-NFR-008 | Security | Secure payment processing | Critical | E |
| REQ-NFR-009 | Security | Audit logs and database backups | Critical | E |
| REQ-NFR-010 | Scalability | Multiple salons and branches | Critical | E |
| REQ-NFR-011 | Scalability | Concurrent users; growing customer DBs | High | E |
| REQ-NFR-012 | Scalability | Support future integrations | Medium | E |
| REQ-NFR-013 | Usability | Responsive, mobile-friendly | Critical | E |
| REQ-NFR-014 | Usability | Simple navigation; clear dashboard; consistent design | High | E |

---

## 22. Suggested Technology Stack (E)

| Layer | Suggestion |
|---|---|
| Frontend | React.js, Next.js, Tailwind CSS |
| Backend | Node.js with NestJS or Express.js |
| Database | PostgreSQL |
| Mobile | Flutter or React Native |
| Auth | JWT, OTP verification |
| File storage | AWS S3 |
| Payments | Razorpay |
| Notifications | WhatsApp Business API, SMS gateway, email service |
| Hosting | AWS, Azure, or Google Cloud |

---

## 23. Database Modules (34 tables named in PRD)

**Identity & access:** Users, Roles, Permissions, Audit Logs  
**Tenancy & subscriptions:** Salons, Branches, Subscriptions, Salon Settings  
**People:** Employees, Employee Attendance, Employee Shifts, Customers, Customer Addresses  
**Service catalogue:** Services, Service Categories, Service Packages  
**Appointments:** Appointments, Appointment Services, Reviews  
**Billing:** Invoices, Invoice Items, Payments, Refunds  
**Inventory & purchasing:** Products, Product Categories, Inventory, Suppliers, Purchase Orders  
**Finance:** Expenses, Staff Commissions  
**Membership & loyalty:** Membership Plans, Customer Memberships, Loyalty Transactions  
**Communication:** Notifications  

**Data isolation (E):** All salon-owned records associated with salon and, where applicable, branch.

**Technical join tables (T, not named in PRD but required):** role_permissions, user_roles, employee_branches, employee_services, purchase_order_items, branch_service_prices (recommended).

---

## 24. MVP Development Priorities (E)

### Phase 1 — Core Software
Authentication and user roles; salon dashboard; appointment management; customer management; service management; staff management; POS and billing; basic financial reports

### Phase 2 — Business Automation
Inventory management; supplier management; expenses; staff commissions; WhatsApp notifications; customer memberships; loyalty programs; multi-branch management

### Phase 3 — Advanced Features
Customer mobile application; online booking website; subscription management; advanced analytics; marketing automation; AI-based business insights

---

## 25. Acceptance Criteria (E) — Initial Production Ready When

| ID | Criterion |
|---|---|
| REQ-AC-001 | Users can securely log in according to their roles |
| REQ-AC-002 | Salon owners can configure their salon profile |
| REQ-AC-003 | Users can create and manage appointments |
| REQ-AC-004 | System prevents conflicting staff bookings |
| REQ-AC-005 | Users can create and manage customer records |
| REQ-AC-006 | Salon owners can configure services and prices |
| REQ-AC-007 | Receptionists can generate invoices |
| REQ-AC-008 | System can record and reconcile payments |
| REQ-AC-009 | Staff members can view assigned appointments |
| REQ-AC-010 | Salon owners can access sales reports |
| REQ-AC-011 | User permissions are enforced correctly |
| REQ-AC-012 | Salon data is isolated from other salons |
| REQ-AC-013 | Application works on desktop, tablet, and mobile screens |
| REQ-AC-014 | Database backup and recovery processes are implemented |

---

## 26. Future Enhancements (E — out of MVP unless pulled forward)

AI appointment recommendations; AI retention analysis; automated promotional campaigns; AI revenue forecasting; online product marketplace; franchise management; advanced segmentation; automated WhatsApp marketing; customer self-service application; third-party accounting integrations

---

## 27. Inferred Technical Requirements (T)

| ID | Requirement | Why necessary |
|---|---|---|
| REQ-TECH-001 | Tenant `salon_id` on all salon-owned tables | Isolation (E) needs enforcement |
| REQ-TECH-002 | Soft deletes / deactivate flags | Aligns with deactivate language |
| REQ-TECH-003 | Price snapshots on invoice/appointment lines | Historical accuracy |
| REQ-TECH-004 | Appointment status transition guard | Prevent illegal status jumps |
| REQ-TECH-005 | Idempotent payment webhooks | Razorpay reliability |
| REQ-TECH-006 | Notification outbox + retry | Channel failures must not break POS |
| REQ-TECH-007 | Branch context in JWT/session | Multi-branch authorization |

---

## 28. Recommended Enhancements (R — not PRD-mandatory)

| ID | Recommendation |
|---|---|
| REQ-REC-001 | Branch-to-branch stock transfer workflow |
| REQ-REC-002 | Tip handling on invoices |
| REQ-REC-003 | Service bill-of-materials (auto inventory consumption) |
| REQ-REC-004 | Accountant / Inventory Manager permission packs |
| REQ-REC-005 | Formal payroll run (beyond salary fields + commissions) |
| REQ-REC-006 | Impersonation for Super Admin support |

---

## 29. Counts Summary

| Category | Approximate count |
|---|---|
| Explicit functional requirement IDs | ~120+ |
| Explicit roles | 6 |
| Core modules (PRD §4) | 11 |
| Screen panels | 4 |
| Named DB tables | 34 |
| Acceptance criteria | 14 |
| MVP phases | 3 |
