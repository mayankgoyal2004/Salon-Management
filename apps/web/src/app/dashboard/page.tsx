'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchDashboard, type DashboardSummary } from '@/lib/api';
import { getToken } from '@/lib/auth-storage';
import { HeroBanner } from '@/components/dashboard/hero-banner';
import { KpiCards } from '@/components/dashboard/kpi-cards';
import { BookingsChart } from '@/components/dashboard/bookings-chart';
import { UpcomingList } from '@/components/dashboard/upcoming-list';
import { PromoCard } from '@/components/dashboard/promo-card';
import { PopularServices } from '@/components/dashboard/popular-services';
import { RecentActivity } from '@/components/dashboard/recent-activity';
import { PerformanceGauge } from '@/components/dashboard/performance-gauge';

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }

    fetchDashboard(token)
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-3xl bg-white/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/70" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-red-700">
        {error ?? 'Dashboard unavailable'}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <HeroBanner welcome={data.welcome} />
      <KpiCards kpis={data.kpis} />

      <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr_0.85fr]">
        <BookingsChart data={data.bookingsOverview} />
        <UpcomingList items={data.upcomingAppointments} />
        <PromoCard />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_1fr_0.9fr]">
        <PopularServices services={data.popularServices} />
        <RecentActivity items={data.recentActivity} />
        <PerformanceGauge performance={data.performance} />
      </div>

      <p className="text-right text-[11px] text-glam-muted">
        Cache {data.meta.cache} · refreshed {new Date(data.meta.generatedAt).toLocaleTimeString('en-IN')}
      </p>
    </div>
  );
}
