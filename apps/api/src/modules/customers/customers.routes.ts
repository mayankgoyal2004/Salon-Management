import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createCustomerSchema,
  customerIdParamsSchema,
  listCustomersQuerySchema,
  updateCustomerSchema,
} from './customers.schemas';
import * as service from './customers.service';

const router = Router();

router.use(requireAuth);

router.get(
  '/',
  requirePermission('customer.read'),
  validate(listCustomersQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listCustomers(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  requirePermission('customer.create'),
  validate(createCustomerSchema),
  async (req, res, next) => {
    try {
      const customer = await service.createCustomer(req.user!.salonId, req.body);
      res.status(201).json(customer);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  requirePermission('customer.read'),
  validate(customerIdParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getCustomer(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  '/:id',
  requirePermission('customer.update'),
  validate(customerIdParamsSchema, 'params'),
  validate(updateCustomerSchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateCustomer(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/:id/deactivate',
  requirePermission('customer.update'),
  validate(customerIdParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.deactivateCustomer(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id/history',
  requirePermission('customer.read'),
  validate(customerIdParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getCustomerHistory(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
