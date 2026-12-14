import Image from 'next/image';
import type { DashboardSummary } from '@/lib/api';
import { formatINR } from '@/lib/format';

type Props = {
  services: DashboardSummary['popularServices'];
};

export function PopularServices({ services }: Props) {
  return (
    <article className="rounded-2xl border border-glam-line bg-white p-5 shadow-soft">
      <h3 className="mb-4 font-display text-xl text-glam-ink">Popular Services</h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {services.map((service) => (
          <div key={service.id} className="overflow-hidden rounded-xl border border-glam-line">
            <div className="relative h-28 w-full bg-glam-peach">
              {service.imageUrl ? (
                <Image
                  src={service.imageUrl}
                  alt={service.name}
                  fill
                  className="object-cover"
                  sizes="180px"
                />
              ) : null}
            </div>
            <div className="px-3 py-3">
              <p className="font-medium text-glam-ink">{service.name}</p>
              <p className="text-sm text-glam-gold">{formatINR(service.price)}</p>
            </div>
          </div>
        ))}
      </div>
    </article>
  );
}
