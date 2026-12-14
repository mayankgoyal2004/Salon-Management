const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

export type DashboardSummary = {
  welcome: {
    firstName: string;
    salonName: string;
    headline: string;
    tagline: string;
  };
  kpis: {
    todaysAppointments: { value: number; changePercent: number };
    totalCustomers: { value: number; changePercent: number };
    activeStaff: { value: number; changePercent: number };
    totalRevenue: { value: number; changePercent: number; currency: string };
  };
  bookingsOverview: Array<{ date: string; label: string; revenue: number }>;
  upcomingAppointments: Array<{
    id: string;
    customerName: string;
    services: string;
    time: string;
    scheduledStart: string;
    status: string;
  }>;
  popularServices: Array<{
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    bookings: number;
  }>;
  recentActivity: Array<{
    id: string;
    type: string;
    title: string;
    createdAt: string;
  }>;
  performance: {
    occupancyPercent: number;
    appointments: number;
    walkIns: number;
    cancellations: number;
  };
  meta: {
    generatedAt: string;
    branchId: string | null;
    cache: 'HIT' | 'MISS';
  };
};

export type AuthUser = {
  id: string;
  email: string | null;
  fullName: string;
  role: string;
  salonId: string;
  salonName: string;
  salonSlug: string;
  permissions: string[];
};

export type LoginResponse = {
  accessToken: string;
  user: AuthUser;
};

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };
  if (token) {
    (headers as Record<string, string>).Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    cache: 'no-store',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message ?? `Request failed (${res.status})`);
  }
  return data as T;
}

export function login(emailOrPhone: string, password: string) {
  return request<LoginResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ emailOrPhone, password }),
  });
}

export function fetchDashboard(token: string) {
  return request<DashboardSummary>('/dashboard/summary', {}, token);
}

export function fetchMe(token: string) {
  return request<AuthUser>('/auth/me', {}, token);
}
