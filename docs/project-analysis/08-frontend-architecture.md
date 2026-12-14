# 08 — Frontend Architecture

**Stack (PRD):** React.js, Next.js, Tailwind CSS  
**Mobile (later P3):** Flutter or React Native  
**Auth UX:** JWT + OTP

---

## 1. Application Structure

```
apps/web/
  app/                    # Next.js App Router
    (public)/             # Marketing + booking
    (auth)/               # Login, OTP, register
    (platform)/admin/     # Super Admin
    (salon)/              # Owner/Manager/Receptionist
    (staff)/              # Staff panel
    (customer)/           # Customer account
  components/
  features/
  lib/api/
  lib/auth/
  styles/
```

### Layouts
| Layout | Used by |
|---|---|
| `PublicLayout` | Booking website |
| `AuthLayout` | Login/OTP |
| `PlatformLayout` | Super Admin sidebar |
| `SalonLayout` | Salon admin + receptionist |
| `StaffLayout` | Staff panel |
| `CustomerLayout` | Customer panel |

---

## 2. Authentication Flow

```mermaid
flowchart TD
  A[Visit app] --> B{Has valid access token?}
  B -->|No| C[Login / OTP]
  C --> D[Store tokens]
  D --> E{Role?}
  B -->|Yes| E
  E -->|SUPER_ADMIN| F[/admin/dashboard]
  E -->|SALON_OWNER / MANAGER / RECEPTIONIST| G[/dashboard]
  E -->|STAFF| H[/staff/dashboard]
  E -->|CUSTOMER| I[/account]
```

- Protected routes read session via server component / middleware.  
- On 401 → refresh → retry → else logout.  
- Suspended salon → dedicated error screen.

---

## 3. Role-Based Dashboards

| Role | Home route | Primary widgets |
|---|---|---|
| Super Admin | `/admin/dashboard` | Salons, MRR, suspensions |
| Owner | `/dashboard` | Revenue, appointments, people, insights |
| Manager | `/dashboard` | Today ops, sales, staff availability |
| Receptionist | `/dashboard` | Today bookings, check-in, quick POS |
| Staff | `/staff/dashboard` | My appointments, commission snapshot |
| Customer | `/account` or `/` | Next booking, offers, points |

---

## 4. Sidebar Navigation per Role

### Super Admin
Dashboard · Salons · Subscriptions · Plans · Payments · Users · Platform Reports · Settings

### Salon Owner
Dashboard · Appointments · Calendar · Customers · Services · Categories · Staff · Attendance · POS · Transactions · Inventory · Suppliers · Expenses · Memberships · Loyalty · Reports · Branches · Notifications · Settings

### Salon Manager (recommended)
Dashboard · Appointments · Calendar · Customers · Staff schedule/attendance · POS · Transactions · Expenses · Reports (ops) · (Inventory if granted)

### Receptionist
Dashboard · Appointments · Calendar · Customers · POS · Transactions

### Staff
Dashboard · My Appointments · My Schedule · Customer Details · Attendance · My Commissions · My Performance · Profile

### Customer
Home · Browse Services · Select Salon/Branch · Book · My Appointments · History · Memberships · Loyalty · Offers · Profile

---

## 5. Protected Routes

| Mechanism | Behavior |
|---|---|
| Next middleware | Check auth cookie/token; redirect `/login` |
| `PermissionGate` | Hide/disable UI without permission |
| Server loaders | Re-check role before rendering sensitive pages |
| Branch switcher | Owner all branches; others locked |

Never rely on UI hiding alone — API still enforces.

---

## 6. Complete Route Map

### Public / Auth
| Route | Roles | Purpose |
|---|---|---|
| `/login` | Public | Login |
| `/otp` | Public | OTP verify |
| `/register` | Public | Customer register |
| `/forgot-password` | Public | Reset |
| `/book/[salonSlug]` | Public | Online booking entry |
| `/book/[salonSlug]/...` | Public | Multi-step booking |

### Super Admin
| Route | Purpose |
|---|---|
| `/admin/dashboard` | Platform home |
| `/admin/salons` | Salon list |
| `/admin/salons/[id]` | Salon detail |
| `/admin/subscriptions` | Subscriptions |
| `/admin/plans` | Plans |
| `/admin/payments` | Platform payments |
| `/admin/users` | Users |
| `/admin/reports` | Platform reports |
| `/admin/settings` | Settings |

### Salon Admin / Front Desk
| Route | Roles | Purpose |
|---|---|---|
| `/dashboard` | Owner, Manager, Receptionist | Home |
| `/appointments` | O,M,R | List |
| `/appointments/calendar` | O,M,R | Calendar |
| `/appointments/create` | O,M,R | Create |
| `/appointments/[id]` | O,M,R | Detail |
| `/customers` | O,M,R | CRM list |
| `/customers/[id]` | O,M,R | CRM detail |
| `/services` | O (M read) | Services |
| `/categories` | O | Categories |
| `/staff` | O,M | Employees |
| `/staff/[id]` | O,M | Employee detail |
| `/attendance` | O,M | Attendance admin |
| `/pos` | O,M,R | Checkout |
| `/transactions` | O,M,R | Payment/invoice history |
| `/invoices/[id]` | O,M,R | Invoice detail |
| `/inventory` | O (M?) | Stock |
| `/suppliers` | O | Suppliers |
| `/expenses` | O,M | Expenses |
| `/memberships` | O | Plans & members |
| `/loyalty` | O | Loyalty program |
| `/reports` | O,M | Reports hub |
| `/reports/[type]` | O,M | Report view/export |
| `/branches` | O | Branch mgmt |
| `/branches/[id]` | O | Branch detail |
| `/notifications` | O | Notification center/config |
| `/settings` | O | Salon settings |

### Staff
| Route | Purpose |
|---|---|
| `/staff/dashboard` | Home |
| `/staff/appointments` | My appointments |
| `/staff/schedule` | My schedule |
| `/staff/customers/[id]` | Customer details (assigned) |
| `/staff/attendance` | Attendance |
| `/staff/commissions` | My commissions |
| `/staff/performance` | My performance |
| `/staff/profile` | Profile |

### Customer
| Route | Purpose |
|---|---|
| `/` or `/home` | Home |
| `/services` | Browse services |
| `/select-salon` | Select salon/branch context |
| `/book` | Book appointment |
| `/account/appointments` | My appointments |
| `/account/history` | Booking history |
| `/account/memberships` | Memberships |
| `/account/loyalty` | Loyalty points |
| `/account/offers` | Offers |
| `/account/profile` | Profile |

---

## 7. Reusable Components

- `AppShell`, `Sidebar`, `TopBar`, `BranchSwitcher`  
- `DataTable`, `FilterBar`, `DateRangePicker`  
- `Calendar` (day/week/month)  
- `StatusBadge` (appointment/invoice)  
- `MoneyInput`, `PhoneInput`  
- `CustomerPicker`, `ServicePicker`, `StaffPicker`  
- `InvoicePreview`, `PaymentMethodForm`  
- `EmptyState`, `ErrorState`, `LoadingSkeleton`  
- `PermissionGate`, `ConfirmDialog`  
- `FileUpload` (service images, logo)

---

## 8. Forms & Validation

- Client schema validation (recommend Zod — T).  
- Mirror API validation messages.  
- Dirty-form navigation guards on POS and booking.  
- Accessibility: labeled inputs, focus states.

---

## 9. State Management

| Concern | Approach (T) |
|---|---|
| Server data | React Query / SWR |
| Auth session | Cookie + context |
| POS draft cart | Local component state / lightweight store |
| UI prefs | Local storage |
| Avoid | Global Redux for everything |

---

## 10. API Integration

- Typed API client wrapping `/api/v1`.  
- Attach Bearer token.  
- Central error toast mapping (`APPOINTMENT_CONFLICT`, etc.).  
- Optimistic UI only where safe (not payments).

---

## 11. Loading / Empty / Error States

| State | Pattern |
|---|---|
| Loading | Skeletons for dashboards/tables; button spinners on submit |
| Empty | Illustration + CTA (e.g., “Create first appointment”) |
| Error | Inline alert + retry; 403 dedicated “no access” |
| Offline (R) | Banner |

---

## 12. Responsive Behavior (REQ-NFR-013)

- Desktop: sidebar + multi-column calendar/POS.  
- Tablet: collapsible sidebar; POS usable.  
- Mobile: bottom nav for Staff/Customer; stacked POS steps.  
- Touch targets adequate for front-desk use.

---

## 13. Design System Notes

- Consistent spacing/typography via Tailwind tokens.  
- Appointment status colors shared across calendar/list.  
- Keep salon branding (logo/colors from settings) on customer booking (R).  
- Follow existing brand if/when design system is introduced; PRD asks for clear, consistent UI.
