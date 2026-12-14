import type { DashboardSummary } from '@/lib/api';
import { formatNumber } from '@/lib/format';

type Props = {
  performance: DashboardSummary['performance'];
};

export function PerformanceGauge({ performance }: Props) {
  const pct = performance.occupancyPercent;
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <article className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft">
      <h3 className="mb-4 font-display text-xl text-glam-ink">Salon Performance</h3>

      <div className="flex flex-col items-center">
        <div className="relative h-36 w-36">
          <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#F0E7DC"
              strokeWidth="12"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#C9A227"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="font-display text-3xl text-glam-ink">{pct}%</p>
            <p className="text-[11px] uppercase tracking-wider text-glam-muted">Occupancy</p>
          </div>
        </div>

        <dl className="mt-5 grid w-full grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-glam-cream px-2 py-3">
            <dt className="text-[11px] uppercase tracking-wide text-glam-muted">Appointments</dt>
            <dd className="mt-1 text-sm font-semibold text-glam-ink">
              {formatNumber(performance.appointments)}
            </dd>
          </div>
          <div className="rounded-xl bg-glam-cream px-2 py-3">
            <dt className="text-[11px] uppercase tracking-wide text-glam-muted">Walk-ins</dt>
            <dd className="mt-1 text-sm font-semibold text-glam-ink">
              {formatNumber(performance.walkIns)}
            </dd>
          </div>
          <div className="rounded-xl bg-glam-cream px-2 py-3">
            <dt className="text-[11px] uppercase tracking-wide text-glam-muted">Cancelled</dt>
            <dd className="mt-1 text-sm font-semibold text-glam-ink">
              {formatNumber(performance.cancellations)}
            </dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
