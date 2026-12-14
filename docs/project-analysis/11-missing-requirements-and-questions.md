# 11 — Missing Requirements and Clarification Questions

**Rule:** Do not silently invent business rules. Decisions below must be confirmed before locking schema/API behavior.

---

## 1. Clarification Table

| ID | Module | Unclear Requirement | Why It Matters | Suggested Options | Recommended Decision | Priority |
|---|---|---|---|---|---|---|
| Q-01 | Roles | Exact Owner vs Manager CRUD boundaries | Permission model, UI nav, API guards | A) Manager = full Owner except settings/roles B) Manager = branch ops only | **B** — appointments, POS, expenses, attendance approval, ops reports; no role editor, no salon delete | **Critical** |
| Q-02 | Branches / Staff | Can employees work across multiple branches? | Scheduling engine, assignments, commissions | A) Single branch only B) Multi-branch with primary | **B** — support M:N; conflict checks across assignments | **Critical** |
| Q-03 | Inventory | Branch-to-branch stock transfer | Multi-branch stock accuracy | A) No transfers in MVP B) Transfer with audit C) Transfer + approval | **B** if multi-branch inventory in P2 | **Critical** |
| Q-04 | CRM | Customers salon-global vs branch-owned | Booking history, duplicates, privacy | A) Salon-level shared CRM B) Branch-owned customers | **A** — shared CRM; appointments still branch-specific | **Critical** |
| Q-05 | Tax / POS | GST details: rates, inclusive/exclusive, CGST/SGST/IGST split | Legal invoices in India | A) Single % tax B) Full GST components C) Configurable tax profiles | **C** — configurable in Tax settings | **Critical** |
| Q-06 | Commissions | Calculation base and timing; refund reversal | Staff pay correctness | A) On complete B) On full payment C) On complete, reverse on refund | **C** — calc when invoice fully paid after complete; reverse on refund | **Critical** |
| Q-07 | Appointments | Slot size, buffers, multi-service duration | Availability API | A) Fixed slots B) Duration-sum continuous C) Duration-sum + buffer | **C** — buffer in appointment settings | **High** |
| Q-08 | Payments | Partial payment rules; advance forfeiture on cancel | POS + online booking | A) Flexible partial always B) Cancel policy decides advance | **B** — cancellation policy controls advances | **High** |
| Q-09 | Refunds | Who can refund; approval threshold | Fraud/finance control | A) Receptionist free B) Manager/Owner only C) Threshold-based | **C** — Receptionist small cash; above threshold Manager/Owner | **High** |
| Q-10 | Leave | Approval workflow | Attendance + scheduling | A) Auto-approve B) Manager/Owner approve | **B** | **High** |
| Q-11 | Online booking | Is advance/deposit mandatory? | No-show risk | A) Optional B) Required globally C) Per service/salon setting | **C** — salon setting | **High** |
| Q-12 | Subscriptions | Plan limits (branches, users, SMS) | SaaS enforcement | A) Soft warn B) Hard block | **B** hard limits in P3 | **High** |
| Q-13 | Packages | Session pack vs value pack; expiry | Selling & redemption | A) Session count + validity B) Monetary credit | **A** | **Medium** |
| Q-14 | Loyalty | Earn rate, redeem min/max, expiry | Program economics | Flexible rules engine vs fixed | Points per currency unit + min redeem; config in settings | **Medium** |
| Q-15 | Coupons | Structure, stacking | POS discounts | A) One coupon/invoice B) Stack with service discounts | **A** | **Medium** |
| Q-16 | Inventory | Do services auto-consume products? | COGS accuracy | A) No B) Optional BOM | **B** later; not P1 | **Medium** |
| Q-17 | Finance | Is daily cash closing mandatory? | Ops discipline | A) Optional B) Required per branch/day | **B** recommended for Receptionist shift end | **Medium** |
| Q-18 | Guest booking | Merge guest into customer by phone? | Duplicate CRM | A) Manual merge B) Auto-match mobile | **B** within salon | **Medium** |
| Q-19 | Reviews | Public immediate vs moderated | Reputation | A) Auto publish after complete B) Approve first | **A** after completed appointment | **Low** |
| Q-20 | Backup settings | Owner-triggered vs platform-only | Security | A) Owner UI restore B) Platform ops + Owner export | **B** | **Low** |
| Q-21 | Timezone | Multi-branch across timezones? | Slot correctness | A) One salon TZ B) Per-branch TZ | **B** store branch timezone | **High** |
| Q-22 | Currency | Multi-currency? | Billing | A) Single currency per salon B) Multi | **A** INR default via settings | **Medium** |
| Q-23 | No-show | Fee / auto status timing | Revenue + calendar | A) Manual only B) Auto after X minutes | **A** for MVP; setting later | **Medium** |
| Q-24 | WhatsApp invoice | Auto-send vs manual share | Cost/consent | A) Manual share button B) Auto on pay | **A** default; setting for auto | **Low** |
| Q-25 | Super Admin | Impersonate salon users? | Support | A) No B) Audited impersonation | **B** post-MVP (R) | **Low** |

---

## 2. Priority Definitions

| Priority | Meaning |
|---|---|
| **Critical** | Blocks architecture, schema, or core authZ — answer before development starts |
| **High** | Impacts major workflows; answer before that module starts |
| **Medium** | Impacts specific features; can default temporarily with flag |
| **Low** | Can finalize later without rewriting core |

---

## 3. Must Answer Before Development Starts

1. **Q-01** — Owner vs Manager permissions  
2. **Q-02** — Multi-branch employees  
3. **Q-03** — Stock transfers (at least: in scope for P2 or not)  
4. **Q-04** — Customer ownership scope  
5. **Q-05** — GST / tax model  
6. **Q-06** — Commission rules  

Strongly preferred before Appointments/POS build: **Q-07, Q-08, Q-09, Q-21**.

---

## 4. Conflicts / Ambiguities Inside PRD

| Topic | Ambiguity |
|---|---|
| MVP vs screens | Salon Admin screens list Inventory/Memberships while MVP puts them in Phase 2 — treat screen list as full product; MVP subsets for release |
| Staff Panel numbering | PRD jumps 01,02,05,06 then 03,04 — content clear, numbering typo only |
| “Select Salon” in Customer Panel | Implies multi-salon marketplace OR multi-branch; vision says multi-location under business — clarify if customer app is multi-tenant discovery or single-salon branded |
| Subscriptions | Super Admin has full subscription UI; MVP Phase 3 — P1 needs minimal salon status only |
| Payroll | Salary info + commissions exist; full payroll processing not specified |
| Delete vs deactivate | CRM says both “according to retention policies” without defining policies |

---

## 5. Explicit vs Inferred vs Recommended (Reminder)

| Class | Handling |
|---|---|
| E | Must implement for scope phase |
| T | Implement as engineering necessity; document here if business-visible |
| R | Backlog; needs approval |
| M | Ask — do not guess in production logic |

---

## 6. Decision Log Template

When stakeholders answer, record:

| Question ID | Decision | Date | Decided by | Impacted docs |
|---|---|---|---|---|
| Q-01 | | | | 02, 07, 08, 12 |
| Q-02 | | | | 05, 06, 04 |
| … | | | | |

Update documents 02, 05, 06, 07 after Critical answers.
