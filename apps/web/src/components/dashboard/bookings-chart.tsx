'use client';

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DashboardSummary } from '@/lib/api';
import { formatINR } from '@/lib/format';

type Props = {
  data: DashboardSummary['bookingsOverview'];
};

export function BookingsChart({ data }: Props) {
  return (
    <article className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="font-display text-xl text-glam-ink">Bookings Overview</h3>
          <p className="text-sm text-glam-muted">Revenue trend · Last 7 Days</p>
        </div>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="goldFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C9A227" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#C9A227" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#EFE7DC" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8A8580', fontSize: 12 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#8A8580', fontSize: 12 }}
              tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
              width={42}
            />
            <Tooltip
              formatter={(value: number) => [formatINR(value), 'Revenue']}
              contentStyle={{
                borderRadius: 12,
                borderColor: '#E6DFD6',
                boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              }}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#C9A227"
              strokeWidth={2.5}
              fill="url(#goldFill)"
              dot={{ r: 3, fill: '#C9A227', strokeWidth: 0 }}
              activeDot={{ r: 5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </article>
  );
}
