import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import {
  createCategorySchema,
  createServiceSchema,
  idParamsSchema,
  listServicesQuerySchema,
  updateCategorySchema,
  updateServiceSchema,
} from './services.schemas';
import * as service from './services.service';

const router = Router();
router.use(requireAuth);

router.get('/categories', requirePermission('service.read'), async (req, res, next) => {
  try {
    res.json({ data: await service.listCategories(req.user!.salonId) });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/categories',
  requirePermission('service.manage'),
  validate(createCategorySchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.createCategory(req.user!.salonId, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  '/categories/:id',
  requirePermission('service.manage'),
  validate(idParamsSchema, 'params'),
  validate(updateCategorySchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateCategory(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/categories/:id',
  requirePermission('service.manage'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.deleteCategory(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/',
  requirePermission('service.read'),
  validate(listServicesQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      res.json(await service.listServices(req.user!.salonId, req.query as never));
    } catch (err) {
      next(err);
    }
  },
);

router.post(
  '/',
  requirePermission('service.manage'),
  validate(createServiceSchema),
  async (req, res, next) => {
    try {
      res.status(201).json(await service.createService(req.user!.salonId, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.get(
  '/:id',
  requirePermission('service.read'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.getService(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

router.patch(
  '/:id',
  requirePermission('service.manage'),
  validate(idParamsSchema, 'params'),
  validate(updateServiceSchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateService(req.user!.salonId, req.params.id, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.delete(
  '/:id',
  requirePermission('service.manage'),
  validate(idParamsSchema, 'params'),
  async (req, res, next) => {
    try {
      res.json(await service.deactivateService(req.user!.salonId, req.params.id));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
