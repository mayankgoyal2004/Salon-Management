import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  availabilityQuerySchema,
  calendarQuerySchema,
  cancelAppointmentSchema,
  createAppointmentSchema,
  idParamsSchema,
  listAppointmentsQuerySchema,
  rescheduleAppointmentSchema,
} from './appointments.schemas';
import * as service from './appointments.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  requirePermission('appointment.read'),
  validate(listAppointmentsQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listAppointments(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/calendar',
  requirePermission('appointment.read'),
  validate(calendarQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      const q = req.query as { from: string; to: string; branchId?: string };
      res.json({
        data: await service.calendarFeed(req.user!.salonId, q.from, q.to, q.branchId),
      });
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/availability',
  requirePermission('appointment.read'),
  validate(availabilityQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(
        await service.availability(req.user!.salonId, req.query as never),
      );
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  requirePermission('appointment.create'),
  validate(createAppointmentSchema),
  async (req, res, next) => {
    try {
      const appointment = await service.createAppointment(
        req.user!.salonId,
        req.user!.id,
        req.body,
      );
      res.status(201).json(appointment);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  requirePermission('appointment.read'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getAppointment(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/reschedule',
  requirePermission('appointment.update'),
  validate(idParamsSchema, 'params'),
  validate(rescheduleAppointmentSchema),
  async (req, res, next) => {
    try {
      res.json(await service.rescheduleAppointment(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/cancel',
  requirePermission('appointment.cancel'),
  validate(idParamsSchema, 'params'),
  validate(cancelAppointmentSchema),
  async (req, res, next) => {
    try {
      res.json(await service.cancelAppointment(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/check-in',
  requirePermission('appointment.update'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.transitionAppointment(req.user!.salonId, req.params.id, 'checked_in'));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/start',
  requirePermission('appointment.update'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.transitionAppointment(req.user!.salonId, req.params.id, 'in_progress'));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/complete',
  requirePermission('appointment.update'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.transitionAppointment(req.user!.salonId, req.params.id, 'completed'));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/no-show',
  requirePermission('appointment.update'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.transitionAppointment(req.user!.salonId, req.params.id, 'no_show'));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
