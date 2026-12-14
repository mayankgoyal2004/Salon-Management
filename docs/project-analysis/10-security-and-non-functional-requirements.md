# 10 — Security and Non-Functional Requirements

**Sources:** PRD §10 NFR, §11 stack, §12 isolation, §14 acceptance

---

## 1. Authentication

| Requirement | Detail | Source |
|---|---|---|
| Mechanisms | JWT + OTP verification | E |
| Login identifiers | Email and/or phone | E/T |
| Password hashing | bcrypt or argon2id; unique salt | T (NFR encryption) |
| OTP | Short TTL (e.g. 5–10 min); single use; rate limited | T |
| Session | Short-lived access token + rotating refresh token | T |
| Logout | Refresh token revocation/blacklist | T |
| Suspended salon | Block all salon users | E |

**AC:** REQ-AC-001 secure role login.

---

## 2. Authorization

### RBAC
- Six roles with module permissions (REQ-NFR-006, REQ-AC-011).  
- Permission checks on every protected API.  
- UI gates are convenience only.

### Permission-based access
- Codes like `appointment.create`, `invoice.refund`.  
- Owner may customize via Role & permission settings (E) within salon scope — **without** escalating to platform powers.

### Organization isolation
- All salon data queries filtered by `salon_id` from trusted token claims.  
- Forbid clients from supplying arbitrary `salonId` to access other tenants.  
- **AC:** REQ-AC-012 salon data isolated.

### Branch-level authorization
- Manager/Receptionist/Staff limited to assigned `branchIds`.  
- Owner: all branches in salon.  
- Public booking: only public fields for requested salon slug.

---

## 3. API Security

| Control | Practice |
|---|---|
| Transport | HTTPS only |
| Headers | Security headers (HSTS, etc.) |
| CORS | Allow known web/app origins |
| Rate limiting | Auth, OTP, public booking, webhooks |
| Webhooks | Razorpay signature verification |
| Mass assignment | DTO allowlists |
| IDOR | Authorization checks on resource ownership |
| Pagination limits | Cap page size |

---

## 4. Input Sanitization & Validation

- Validate all inputs server-side.  
- Sanitize rich text/notes.  
- Parameterized queries via Prisma/ORM (no raw string SQL).  
- File uploads: type/size limits; virus scan (R); store in S3 private buckets.

---

## 5. File Upload Security

| Asset | Rules |
|---|---|
| Service images / logo | Image MIME only; max size; resize | 
| Invoice PDFs | Generated server-side; signed URLs |
| Access | Private S3; time-limited signed GET |

---

## 6. Financial Data Protection

- No storage of raw card numbers; use Razorpay.  
- Payments/refunds immutable ledger-style records.  
- Restrict salary/commission config to Owner.  
- Audit every payment, refund, inventory adjust, permission change.  
- Least privilege DB credentials.

---

## 7. Audit Logging

**Required by PRD (E).** Log at minimum:

- Login success/failure  
- Role/permission changes  
- Salon suspend/activate  
- Invoice void, payment, refund  
- Inventory adjustments  
- Customer deactivate/delete  
- Settings changes  

Retention period: **M** (define with stakeholder).

---

## 8. Backup and Recovery

| Item | Requirement | Source |
|---|---|---|
| Backups | Automated database backups | E NFR + settings |
| Recovery | Documented restore process | REQ-AC-014 |
| Tests | Periodic restore drill | T |
| Settings UI | Backup settings exist (E); prefer platform-operated backups (Q-20) | E/M |

---

## 9. Performance (E)

| Area | Target guidance (T — finalize SLOs later) |
|---|---|
| Dashboard | P95 < 2s for summary API |
| Calendar navigation | Fast range queries; indexed starts |
| Search | Indexed customer mobile/name |
| Reports | Sync for small ranges; async export for large |

---

## 10. Scalability (E)

- Multi-salon, multi-branch.  
- Concurrent front-desk users.  
- Growing customer databases — indexes + archival strategy (R).  
- Stateless API instances behind load balancer.  
- Queue workers for notifications/exports.  
- Future integrations supported via clean module boundaries.

---

## 11. Usability (E)

- Responsive desktop/tablet/mobile (REQ-AC-013).  
- Simple navigation; easy booking.  
- Clear dashboards; consistent design system.

---

## 12. Error Monitoring & Observability (T)

- Centralized error tracking (e.g., Sentry).  
- Structured logs with `requestId`, `salonId`.  
- Metrics: latency, error rate, queue depth.  
- Uptime checks on API and booking site.

---

## 13. Data Retention & Privacy

| Topic | PRD | Action |
|---|---|---|
| Customer delete/deactivate | Per retention policies (E) | Policies must be defined (M) |
| Gender | Voluntary (E) | Optional field |
| Marketing messages | Birthday/promo (E) | Prefer opt-in (R) |
| Exports | PDF/Excel reports | Authorize + audit |

---

## 14. Password & Data Encryption

| Data | Protection |
|---|---|
| Passwords | One-way hash |
| Tokens | Signed JWT; store refresh hashed |
| PII at rest | Disk encryption (cloud default) + least privilege |
| PII in transit | TLS |
| Secrets | Env/secret manager; never commit |

---

## 15. Secure Payment Processing

- Razorpay hosted checkout / orders.  
- Verify webhooks.  
- Idempotent payment recording.  
- Reconcile gateway vs local ledger (REQ-AC-008).

---

## 16. Threats Specific to This Product

| Threat | Mitigation |
|---|---|
| Cross-salon data leak | Tenant middleware + tests |
| Cross-branch peeking | Branch scope checks |
| Double booking race | Transactional conflict check |
| Inventory oversell | Lock row / conditional update |
| Fake online bookings | Rate limit + optional captcha (R) + advance pay option |
| Staff privilege escalation | Permission matrix tests |
| Invoice tampering | Immutable finalized invoices |

---

## 17. NFR Traceability

| PRD NFR | Doc coverage |
|---|---|
| Dashboard/calendar/search/report performance | §9 |
| Secure auth & sessions | §1 |
| RBAC | §2 |
| Encryption | §14 |
| Secure payments | §15 |
| Audit + backups | §7–8 |
| Multi-salon/branch scale | §10 |
| Concurrent users | §10 |
| Future integrations | §10 |
| Responsive UX | §11 |
