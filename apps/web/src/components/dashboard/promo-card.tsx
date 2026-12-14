import Link from 'next/link';

export function PromoCard() {
  return (
    <article className="relative overflow-hidden rounded-2xl bg-glam-ink p-5 text-white shadow-card">
      <div className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full bg-glam-gold/20" />
      <div className="pointer-events-none absolute -bottom-10 left-10 h-24 w-24 rounded-full bg-glam-gold/10" />

      <p className="text-xs uppercase tracking-[0.2em] text-glam-gold">Featured</p>
      <h3 className="mt-2 font-display text-2xl leading-snug">
        Curate your
        <br />
        service menu
      </h3>
      <p className="mt-2 text-sm text-white/65">
        Keep prices, duration and staff skills ready for every booking.
      </p>
      <Link
        href="/services"
        className="mt-5 inline-flex rounded-full bg-glam-gold px-4 py-2 text-sm font-semibold text-glam-ink"
      >
        Explore Services
      </Link>

      <svg
        viewBox="0 0 120 80"
        className="absolute bottom-3 right-3 h-16 w-24 text-glam-gold/40"
        aria-hidden
      >
        <path d="M20 55c20-30 35-35 55-38" stroke="currentColor" strokeWidth="2" fill="none" />
        <path d="M70 20 95 55M78 18l-8 12" stroke="currentColor" strokeWidth="2" fill="none" />
        <circle cx="28" cy="58" r="4" fill="currentColor" />
      </svg>
    </article>
  );
}
