'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { login } from '@/lib/api';
import { saveSession } from '@/lib/auth-storage';
import {
  validateEmailOrPhone,
  validateLoginForm,
  validatePassword,
  type LoginErrors,
  type LoginField,
} from '@/lib/login-validation';
import { LotusLogo } from '@/components/icons';
import { Spinner } from '@/components/ui/spinner';

const FEATURES = [
  {
    title: 'Appointments & Scheduling',
    detail: 'Conflict-free calendar for every stylist',
  },
  {
    title: 'Billing & POS',
    detail: 'Fast checkout with GST-ready invoices',
  },
  {
    title: 'Customer Management',
    detail: 'History, preferences, and loyalty in one place',
  },
  {
    title: 'Staff & Performance',
    detail: 'Track attendance, commissions, and sales',
  },
];

const HIGHLIGHTS = [
  { label: 'Live bookings', value: 'Today' },
  { label: 'Secure access', value: 'Owner' },
  { label: 'Branch-ready', value: 'Schema' },
];

export default function LoginPage() {
  const router = useRouter();
  const [emailOrPhone, setEmailOrPhone] = useState('salonowner@glamora.com');
  const [password, setPassword] = useState('Owner@123');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<LoginField, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);

  const errors: LoginErrors = useMemo(
    () => ({
      emailOrPhone: validateEmailOrPhone(emailOrPhone),
      password: validatePassword(password),
    }),
    [emailOrPhone, password],
  );

  function showError(field: LoginField) {
    return Boolean((touched[field] || submitted) && errors[field]);
  }

  function markTouched(field: LoginField) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function onEmailChange(value: string) {
    setEmailOrPhone(value);
    setTouched((prev) => ({ ...prev, emailOrPhone: true }));
  }

  function onPasswordChange(value: string) {
    setPassword(value);
    setTouched((prev) => ({ ...prev, password: true }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;

    setSubmitted(true);
    setTouched({ emailOrPhone: true, password: true });

    const formErrors = validateLoginForm({ emailOrPhone, password });
    if (formErrors.emailOrPhone || formErrors.password) {
      toast.error('Please fix the highlighted fields');
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Signing you in…');

    try {
      const result = await login(emailOrPhone.trim(), password);
      saveSession(result.accessToken, result.user);
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('glamora_remember', rememberMe ? '1' : '0');
      }

      toast.success(`Welcome back, ${result.user.fullName.split(' ')[0]}!`, { id: toastId });
      router.replace('/dashboard');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Login failed';
      toast.error(message, { id: toastId });
      setLoading(false);
    }
  }

  return (
    <main className="relative flex h-[100dvh] min-h-screen w-full overflow-hidden bg-glam-cream">
      {loading && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-glam-ink/35 backdrop-blur-[2px]"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-glam-gold/40 bg-glam-ink px-5 py-4 text-sm text-glam-cream shadow-card">
            <Spinner className="text-glam-gold" label="Signing in" />
            <span>Preparing your salon dashboard…</span>
          </div>
        </div>
      )}

      <div className="grid h-full w-full lg:grid-cols-2">
        <section className="relative hidden h-full overflow-hidden lg:flex">
          <div
            className="absolute inset-0 scale-105 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1633681926022-84c23e8cb2d6?w=1600&h=1200&fit=crop')",
            }}
          />
          <div className="absolute inset-0 bg-glam-ink/70" />
          <div className="absolute inset-0 bg-gradient-to-t from-glam-ink via-glam-ink/55 to-glam-ink/25" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(201,162,39,0.28),transparent_42%)]" />
          <div className="pointer-events-none absolute inset-6 rounded-[28px] border border-white/10" />
          <div className="pointer-events-none absolute inset-x-10 top-24 h-px bg-gradient-to-r from-transparent via-glam-gold/50 to-transparent" />

          <div className="relative z-10 flex h-full w-full flex-col justify-between p-10 xl:p-14">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-glam-gold">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-glam-gold/15 ring-1 ring-glam-gold/45 backdrop-blur-sm">
                  <LotusLogo className="h-7 w-7" />
                </div>
                <div>
                  <p className="text-3xl font-semibold leading-none tracking-tight">Glamora</p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.22em] text-white/55">
                    Salon Management
                  </p>
                </div>
              </div>
              <span className="rounded-full border border-glam-gold/35 bg-glam-gold/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-glam-gold backdrop-blur-sm">
                Owner Suite
              </span>
            </div>

            <div className="max-w-xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-glam-gold backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-glam-gold" />
                Salon Owner Panel
              </p>

              <h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-tight text-white xl:text-[3.4rem]">
                Run every chair, booking & bill from one elegant desk.
              </h1>
              <p className="mt-5 max-w-md text-base leading-relaxed text-white">
                Glamora keeps appointments, customers, staff, and payments in sync — so your salon
                feels calm even on the busiest days.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-3">
                {HIGHLIGHTS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-white/12 bg-white/8 px-3 py-3 backdrop-blur-md"
                  >
                    <p className="text-[10px] uppercase tracking-[0.14em] text-white/55">{item.label}</p>
                    <p className="mt-1 text-xl font-semibold text-glam-gold">{item.value}</p>
                  </div>
                ))}
              </div>

              <ul className="mt-8 space-y-3">
                {FEATURES.map((item) => (
                  <li
                    key={item.title}
                    className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3 backdrop-blur-sm"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-glam-gold text-glam-ink">
                      <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor" aria-hidden>
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-7.25 7.25a1 1 0 01-1.414 0l-3-3a1 1 0 011.414-1.414L8.5 11.586l6.543-6.543a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-white/60">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-between gap-4 text-sm text-white/45">
              <p>Phase 1 · Salon Owner Dashboard</p>
              <p className="hidden xl:block">Secure JWT access · Branch-ready schema</p>
            </div>
          </div>
        </section>

        <section className="relative flex h-full w-full items-center justify-center overflow-y-auto px-6 py-10 sm:px-10">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(232,213,196,0.55),transparent_40%)]" />

          <div className="relative z-10 w-full max-w-md">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-glam-ink text-glam-gold">
                <LotusLogo className="h-6 w-6" />
              </div>
              <div>
                <p className="text-2xl font-semibold text-glam-ink">Glamora</p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-glam-muted">
                  Salon Management
                </p>
              </div>
            </div>

            <h2 className="text-4xl font-semibold tracking-tight text-glam-ink">Welcome back</h2>
            <p className="mt-2 text-sm text-glam-muted">
              Sign in to your Glamora salon owner panel
            </p>

            <form onSubmit={onSubmit} className="mt-8 space-y-5" noValidate>
              <div>
                <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium text-glam-ink">
                  Email or phone
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-glam-muted">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M4 6h16v12H4z" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                  </span>
                  <input
                    id="login-email"
                    value={emailOrPhone}
                    onChange={(e) => onEmailChange(e.target.value)}
                    onBlur={() => markTouched('emailOrPhone')}
                    disabled={loading}
                    aria-invalid={showError('emailOrPhone')}
                    aria-describedby={showError('emailOrPhone') ? 'login-email-error' : undefined}
                    className={clsx(
                      'w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-glam-muted disabled:opacity-60',
                      showError('emailOrPhone')
                        ? 'border-glam-danger focus:border-glam-danger focus:ring-2 focus:ring-red-200'
                        : 'border-glam-line focus:border-glam-gold focus:ring-2 focus:ring-glam-gold/20',
                    )}
                    placeholder="salonowner@glamora.com"
                    autoComplete="username"
                  />
                </div>
                {showError('emailOrPhone') && (
                  <p id="login-email-error" className="mt-1.5 text-sm text-glam-danger">
                    {errors.emailOrPhone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="login-password" className="mb-1.5 block text-sm font-medium text-glam-ink">
                  Password
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-glam-muted">
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <rect x="5" y="11" width="14" height="9" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                  </span>
                  <input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    onBlur={() => markTouched('password')}
                    disabled={loading}
                    aria-invalid={showError('password')}
                    aria-describedby={showError('password') ? 'login-password-error' : undefined}
                    className={clsx(
                      'w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-sm outline-none transition placeholder:text-glam-muted disabled:opacity-60',
                      showError('password')
                        ? 'border-glam-danger focus:border-glam-danger focus:ring-2 focus:ring-red-200'
                        : 'border-glam-line focus:border-glam-gold focus:ring-2 focus:ring-glam-gold/20',
                    )}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                </div>
                {showError('password') && (
                  <p id="login-password-error" className="mt-1.5 text-sm text-glam-danger">
                    {errors.password}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="inline-flex cursor-pointer items-center gap-2 text-glam-ink">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                    className="h-4 w-4 rounded border-glam-line text-glam-gold focus:ring-glam-gold/30"
                  />
                  Remember me
                </label>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => toast('Password reset will be available soon', { icon: '🔐' })}
                  className="font-medium text-glam-gold transition hover:text-glam-ink disabled:opacity-50"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-glam-gold py-3.5 text-sm font-semibold text-glam-ink shadow-soft transition hover:bg-glam-gold-soft disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? (
                  <>
                    <Spinner className="text-glam-ink" />
                    Signing in…
                  </>
                ) : (
                  'Sign in'
                )}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-glam-line bg-white/80 px-4 py-3 text-xs text-glam-muted">
              Demo credentials:{' '}
              <strong className="text-glam-ink">salonowner@glamora.com</strong> /{' '}
              <strong className="text-glam-ink">Owner@123</strong>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
