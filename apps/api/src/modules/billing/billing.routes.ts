import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  addPaymentSchema,
  createInvoiceSchema,
  idParamsSchema,
  listInvoicesQuerySchema,
  listPaymentsQuerySchema,
} from './billing.schemas';
import * as service from './billing.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/invoices',
  requirePermission('invoice.read'),
  validate(listInvoicesQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listInvoices(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/invoices',
  requirePermission('invoice.create'),
  validate(createInvoiceSchema),
  async (req, res, next) => {
    try {
      const invoice = await service.createInvoice(req.user!.salonId, req.user!.id, req.body);
      res.status(201).json(invoice);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/invoices/:id',
  requirePermission('invoice.read'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getInvoice(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/invoices/:id/payments',
  requirePermission('payment.create'),
  validate(idParamsSchema, 'params'),
  validate(addPaymentSchema),
  async (req, res, next) => {
    try {
      const payment = await service.addPayment(
        req.user!.salonId,
        req.user!.id,
        req.params.id,
        req.body,
      );
      res.status(201).json(payment);
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/payments',
  requirePermission('payment.read'),
  validate(listPaymentsQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listPayments(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
