'use client';

import { IconBell, IconSearch } from './icons';

type Props = {
  userName: string;
  roleLabel?: string;
};

export function Topbar({ userName, roleLabel = 'Admin' }: Props) {
  const initials = userName
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex items-center gap-4 px-6 py-4 lg:px-8">
      <div className="relative flex-1">
        <IconSearch className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-glam-muted" />
        <input
          type="search"
          placeholder="Search anything... (e.g. customer, booking)"
          className="w-full rounded-full border border-glam-line bg-white/80 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-glam-muted focus:border-glam-gold focus:ring-2 focus:ring-glam-gold/20"
        />
      </div>

      <button
        type="button"
        className="relative flex h-11 w-11 items-center justify-center rounded-full border border-glam-line bg-white text-glam-ink shadow-soft"
        aria-label="Notifications"
      >
        <IconBell className="h-5 w-5" />
        <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white" />
      </button>

      <div className="flex items-center gap-3 rounded-full border border-glam-line bg-white py-1.5 pl-1.5 pr-4 shadow-soft">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-glam-ink text-xs font-semibold text-glam-gold">
          {initials}
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold text-glam-ink">{userName}</p>
          <p className="text-[11px] uppercase tracking-wider text-glam-muted">{roleLabel}</p>
        </div>
      </div>
    </header>
  );
}
