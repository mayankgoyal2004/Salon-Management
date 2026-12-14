import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createStaffSchema,
  idParamsSchema,
  listStaffQuerySchema,
  updateStaffSchema,
} from './staff.schemas';
import * as service from './staff.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/',
  requirePermission('employee.read'),
  validate(listStaffQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listStaff(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  requirePermission('employee.manage'),
  validate(createStaffSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.createStaff(req.user!.salonId, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  requirePermission('employee.read'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getStaff(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  '/:id',
  requirePermission('employee.manage'),
  validate(idParamsSchema, 'params'),
  validate(updateStaffSchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateStaff(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  requirePermission('employee.manage'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.deactivateStaff(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
