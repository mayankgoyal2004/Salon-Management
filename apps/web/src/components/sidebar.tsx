'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import clsx from 'clsx';
import {
  IconBookings,
  IconCalendar,
  IconDashboard,
  IconLogout,
  IconPayments,
  IconProducts,
  IconReports,
  IconServices,
  IconSettings,
  IconStaff,
  IconUsers,
  LotusLogo,
} from './icons';
import { clearSession } from '@/lib/auth-storage';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: IconDashboard },
  { href: '/appointments', label: 'Appointments', icon: IconCalendar },
  { href: '/customers', label: 'Customers', icon: IconUsers },
  { href: '/staff', label: 'Staff', icon: IconStaff },
  { href: '/services', label: 'Services', icon: IconServices },
  { href: '/bookings', label: 'Bookings', icon: IconBookings },
  { href: '/payments', label: 'Payments', icon: IconPayments },
  { href: '/products', label: 'Products', icon: IconProducts },
  { href: '/reports', label: 'Reports', icon: IconReports },
  { href: '/settings', label: 'Settings', icon: IconSettings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  function logout() {
    clearSession();
    router.replace('/login');
  }

  return (
    <aside className="flex h-screen w-[250px] shrink-0 flex-col bg-glam-ink text-white">
      <div className="flex items-center gap-3 px-5 pb-6 pt-7">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-glam-gold/15 text-glam-gold">
          <LotusLogo className="h-7 w-7" />
        </div>
        <div>
          <p className="font-display text-xl leading-none tracking-wide text-glam-gold">Glamora</p>
          <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-white/55">
            Salon Management
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {NAV.map((item) => {
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          const comingSoon = item.href !== '/dashboard';

          return (
            <Link
              key={item.href}
              href={comingSoon ? '/dashboard' : item.href}
              title={comingSoon ? 'Coming in next Phase 1 modules' : item.label}
              className={clsx(
                'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition',
                active
                  ? 'bg-glam-gold text-glam-ink shadow-soft'
                  : 'text-white/70 hover:bg-white/5 hover:text-white',
              )}
            >
              <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" />
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="relative mt-auto overflow-hidden px-4 pb-5 pt-8">
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 opacity-20">
          <svg viewBox="0 0 200 160" className="h-full w-full text-glam-gold">
            <path
              d="M40 150c10-40 30-70 55-85 8 18 22 30 40 36-5 20-20 38-40 49-22 5-40 5-55 0Z"
              fill="currentColor"
            />
            <path
              d="M95 55c8-18 24-30 42-34-2 22-12 40-28 52-8-4-12-10-14-18Z"
              fill="currentColor"
              opacity="0.7"
            />
            <circle cx="118" cy="58" r="3" fill="#1A1A1A" />
          </svg>
        </div>

        <button
          type="button"
          onClick={logout}
          className="relative z-10 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/5 hover:text-white"
        >
          <IconLogout className="h-[18px] w-[18px]" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
