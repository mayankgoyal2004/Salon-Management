import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { requestLogger } from './middleware/request-logger';
import { isRedisReady } from './lib/redis';
import authRoutes from './modules/auth/auth.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import customersRoutes from './modules/customers/customers.routes';
import servicesRoutes from './modules/services/services.routes';
import staffRoutes from './modules/staff/staff.routes';
import appointmentsRoutes from './modules/appointments/appointments.routes';
import billingRoutes from './modules/billing/billing.routes';
import reportsRoutes from './modules/reports/reports.routes';
import settingsRoutes from './modules/settings/settings.routes';

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.corsOrigin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '1mb' }));
  app.use(requestLogger);

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'salon-api',
      phase: 1,
      redis: isRedisReady() ? 'up' : 'down',
      time: new Date().toISOString(),
    });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/dashboard', dashboardRoutes);
  app.use('/api/v1/customers', customersRoutes);
  app.use('/api/v1/services', servicesRoutes);
  app.use('/api/v1/staff', staffRoutes);
  app.use('/api/v1/appointments', appointmentsRoutes);
  app.use('/api/v1/billing', billingRoutes);
  app.use('/api/v1/reports', reportsRoutes);
  app.use('/api/v1', settingsRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
