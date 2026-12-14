import type { DashboardSummary } from '@/lib/api';

type Props = {
  items: DashboardSummary['upcomingAppointments'];
};

export function UpcomingList({ items }: Props) {
  return (
    <article className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-xl text-glam-ink">Upcoming Appointments</h3>
        <span className="text-xs uppercase tracking-wider text-glam-muted">Today</span>
      </div>

      <ul className="space-y-3">
        {items.length === 0 && (
          <li className="rounded-xl bg-glam-cream px-4 py-6 text-center text-sm text-glam-muted">
            No upcoming appointments
          </li>
        )}
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-glam-cream/70 px-3.5 py-3"
          >
            <div className="min-w-0">
              <p className="truncate font-medium text-glam-ink">{item.customerName}</p>
              <p className="truncate text-sm text-glam-muted">{item.services}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-glam-ink">{item.time}</p>
              <p className="text-[11px] uppercase tracking-wide text-glam-gold">{item.status}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
