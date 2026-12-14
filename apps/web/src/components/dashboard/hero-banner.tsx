import Link from 'next/link';
import type { DashboardSummary } from '@/lib/api';
import { IconArrow } from '../icons';

type Props = {
  welcome: DashboardSummary['welcome'];
};

export function HeroBanner({ welcome }: Props) {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-glam-line bg-hero-wash shadow-card">
      <div className="grid items-center gap-6 px-6 py-7 md:grid-cols-[1.2fr_0.8fr] lg:px-8">
        <div className="relative z-10 max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-glam-gold">
            Welcome back, {welcome.firstName}!
          </p>
          <h1 className="mt-3 font-display text-3xl leading-tight text-glam-ink md:text-4xl">
            {welcome.headline}
          </h1>
          <p className="mt-3 text-base text-glam-muted">{welcome.tagline}</p>
          <Link
            href="/appointments"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-glam-gold px-5 py-2.5 text-sm font-semibold text-glam-ink transition hover:bg-glam-gold-soft"
          >
            View Appointments
            <IconArrow className="h-4 w-4" />
          </Link>
        </div>

        <div className="relative hidden h-48 md:block">
          <div
            className="absolute inset-0 rounded-2xl bg-cover bg-center shadow-card"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1522337660859-02fbefca4702?w=800&h=600&fit=crop')",
            }}
          />
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-l from-transparent via-transparent to-[#F3E6D8]/70" />
        </div>
      </div>
    </section>
  );
}
