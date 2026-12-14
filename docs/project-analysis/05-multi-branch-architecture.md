# 05 — Multi-Branch Architecture

**Source:** PRD §6, §12 data isolation, reports branch filters, online booking branch selection

---

## 1. PRD Answers to Core Questions

| # | Question | PRD answer | Confidence | Notes |
|---|---|---|---|---|
| 1 | One salon allowed multiple branches? | **Yes** | Explicit | “multiple salon branches under one business account” |
| 2 | Each branch own employees? | **Yes** | Explicit | “Assign branch managers and employees” |
| 3 | Employees work across multiple branches? | **Not stated** | Missing | See Q-02 |
| 4 | Different services and prices per branch? | **Yes** | Explicit | Branch-specific services and prices |
| 5 | Inventory shared or branch-specific? | **Branch-specific** | Explicit | “Branch appointments and inventory” |
| 6 | Customers visit different branches? | **Implied Yes** | Inferred | Online flow selects branch; one business account |
| 7 | Appointments branch-specific? | **Yes** | Explicit | |
| 8 | Payments recorded at branch level? | **Implied Yes** | Inferred | Branch ops + branch revenue tracking |
| 9 | Owner consolidated reports? | **Yes** | Explicit | Consolidated + compare branches |
| 10 | Branch managers see only their branch? | **Likely Yes** | Inferred | “Assign branch managers” — confirm Q-01 |
| 11 | How are stock transfers handled? | **Not mentioned** | Missing | Q-03 |
| 12 | Commissions across branches? | **Not stated** | Missing | Depends on Q-02 / Q-06 |

---

## 2. Tenancy Model

```
Platform (Super Admin)
 └── Salon / Organization (Tenant)
      ├── Salon Settings
      ├── Subscription
      ├── Customers (recommended: salon-level shared)
      ├── Service catalogue (master) + branch price overrides
      ├── Employees (master) + branch assignments
      └── Branches[]
           ├── Appointments
           ├── Inventory quantities
           ├── Invoices / Payments / Expenses
           ├── Shifts / Attendance (usually)
           └── Local operational reports
```

### Organization-level ownership (recommended defaults)

| Data | Owner level | Rationale |
|---|---|---|
| Customer profiles | Salon | Customer can visit any branch; avoid duplicates |
| Membership plans / loyalty program | Salon | One program per business |
| Employee master profile | Salon | Person employed by business |
| Service master catalogue | Salon | Shared catalogue with overrides |
| Roles within salon | Salon | Owner-defined |

### Branch-level ownership

| Data | Owner level | Rationale |
|---|---|---|
| Appointments | Branch | PRD explicit |
| Inventory on-hand qty | Branch | PRD explicit |
| Invoices & payments | Branch | Revenue by branch |
| Expenses | Branch | Performance compare |
| Shifts | Branch | Local scheduling |
| Daily cash closing | Branch | Drawer reality |

### Override pattern

- **Services:** Master at salon; `branch_service_prices` / availability overrides for branch-specific pricing (E).  
- **Employees:** Master at salon; `employee_branches` for assignment (E). Primary branch flag (T).

---

## 3. Examples

### Example A — Single-location salon
- One salon, one branch (still create a default branch for consistent schema — T).  
- Owner and Manager see same operational data.  
- Inventory and appointments all on that branch.

### Example B — Two-branch chain
- Salon “Glow Beauty” with Branch North and Branch South.  
- Customer Priya books North online, later walks into South — **same CRM record** if salon-level customers adopted.  
- Shampoo stock is separate per branch; selling at North does not reduce South qty.  
- Owner report: consolidated revenue + North vs South comparison.  
- Manager North: sees only North appointments/POS/inventory (recommended).

### Example C — Ambiguous case (needs decision)
- Stylist works Mon–Wed North, Thu–Fri South.  
- PRD does not say if allowed.  
- If allowed: availability engine must check conflicts across assigned branches for the same person.  
- Commissions must attribute to the branch where the appointment/invoice occurred.

---

## 4. Authorization Rules

| Role | Branch visibility rule |
|---|---|
| Super Admin | All salons (not a branch user) |
| Salon Owner | All branches in salon |
| Salon Manager | Assigned branch(es) only — **confirm** |
| Receptionist | Home/assigned branch |
| Staff | Assigned branch(es); appointments for self |
| Customer | Any bookable public branch of the salon |

**API enforcement (T):**
1. Resolve `salonId` from JWT — never trust body `salonId` for tenants.  
2. For branch-scoped roles, require `branchId ∈ token.branchIds`.  
3. Owner may pass any `branchId` belonging to their salon.  
4. Reports: Owner may omit branch filter for consolidated; Manager cannot.

---

## 5. Reporting Behavior

| Report mode | Who | Filter |
|---|---|---|
| Branch report | Manager, Owner | Single branch |
| Compare branches | Owner | Multiple branches side-by-side |
| Consolidated | Owner | All branches aggregated |
| Platform | Super Admin | Cross-salon (not branch ops) |

All reports support date filters, branch filters, PDF/Excel (E).

---

## 6. Inventory Implications

- On-hand quantity is **per (branch, product)**.  
- Purchases received into a branch.  
- POS product sales decrement that branch only.  
- Low-stock alerts are branch-aware.  
- **Transfer** between branches is **not specified** — do not implement silently.

---

## 7. Appointment Implications

- Every appointment has `branch_id`.  
- Online booking step 2 selects branch before services/staff/slots.  
- Staff list and slots are branch-filtered.  
- Calendar default = selected/working branch.

---

## 8. Payment & Finance Implications

- Invoice inherits appointment branch or explicit POS branch context.  
- Branch revenue tracking and comparison require branch on financial docs.  
- Outstanding balances remain on the issuing branch’s invoices.  
- Refunds stay associated with original invoice/branch.

---

## 9. Unanswered Business Decisions (do not assume)

1. Can one employee be assigned to multiple branches?  
2. Is Manager strictly single-branch?  
3. Are customers global to salon or can a branch “own” a customer?  
4. Stock transfer process and approvals?  
5. If services differ by branch — hide unavailable services or show “not offered”?  
6. Commission attribution when staff is multi-branch?  
7. Can Owner move an appointment across branches (transfer booking)?  

Track in `11-missing-requirements-and-questions.md`.

---

## 10. Implementation Recommendations (T, pending Q decisions)

| Topic | Recommendation until decided |
|---|---|
| Schema | Always have `branches`; single-location gets default branch |
| Customers | `salon_id` only (shared CRM) |
| Inventory | Unique `(branch_id, product_id)` |
| Employees | `employee_branches` M:N ready even if UI starts single-branch |
| Feature flag | Multi-branch UI behind salon setting / subscription plan (P3) |
