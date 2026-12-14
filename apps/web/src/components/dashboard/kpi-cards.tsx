import { formatINR, formatNumber, trendLabel } from '@/lib/format';
import type { DashboardSummary } from '@/lib/api';

type Props = {
  kpis: DashboardSummary['kpis'];
};

const ICONS = {
  appointments: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  ),
  customers: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.8-3 2.7-4.5 5.5-4.5s4.7 1.5 5.5 4.5" />
    </svg>
  ),
  staff: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5 20c1.2-3.8 3.5-5.5 7-5.5s5.8 1.7 7 5.5" />
    </svg>
  ),
  revenue: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 3v18M17 8c0-1.7-2.2-3-5-3s-5 1.3-5 3 2.2 3 5 3 5 1.3 5 3-2.2 3-5 3-5-1.3-5-3" />
    </svg>
  ),
};

export function KpiCards({ kpis }: Props) {
  const cards = [
    {
      label: "Today's Appointments",
      value: formatNumber(kpis.todaysAppointments.value),
      change: kpis.todaysAppointments.changePercent,
      icon: ICONS.appointments,
    },
    {
      label: 'Total Customers',
      value: formatNumber(kpis.totalCustomers.value),
      change: kpis.totalCustomers.changePercent,
      icon: ICONS.customers,
    },
    {
      label: 'Active Staff',
      value: formatNumber(kpis.activeStaff.value),
      change: kpis.activeStaff.changePercent,
      icon: ICONS.staff,
    },
    {
      label: 'Total Revenue',
      value: formatINR(kpis.totalRevenue.value),
      change: kpis.totalRevenue.changePercent,
      icon: ICONS.revenue,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <article
          key={card.label}
          className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-glam-muted">{card.label}</p>
              <p className="mt-2 font-display text-3xl tracking-tight text-glam-ink">{card.value}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-glam-peach text-glam-ink">
              {card.icon}
            </div>
          </div>
          <p
            className={`mt-3 text-sm font-medium ${
              card.change >= 0 ? 'text-glam-success' : 'text-red-600'
            }`}
          >
            {trendLabel(card.change)}{' '}
            <span className="font-normal text-glam-muted">vs yesterday</span>
          </p>
        </article>
      ))}
    </div>
  );
}
