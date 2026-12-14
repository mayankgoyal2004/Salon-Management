import type { DashboardSummary } from '@/lib/api';
import { formatRelativeTime } from '@/lib/format';

type Props = {
  items: DashboardSummary['recentActivity'];
};

function activityIcon(type: string) {
  if (type.includes('payment')) return '₹';
  if (type.includes('customer')) return '✦';
  return '◎';
}

export function RecentActivity({ items }: Props) {
  return (
    <article className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft">
      <h3 className="mb-4 font-display text-xl text-glam-ink">Recent Activity</h3>
      <ul className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-glam-peach text-sm text-glam-ink">
              {activityIcon(item.type)}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-glam-ink">{item.title}</p>
              <p className="text-xs text-glam-muted">{formatRelativeTime(item.createdAt)}</p>
            </div>
          </li>
        ))}
      </ul>
    </article>
  );
}
