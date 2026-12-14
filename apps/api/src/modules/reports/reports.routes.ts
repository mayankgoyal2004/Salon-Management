import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { reportQuerySchema, reportTypeParamsSchema } from './reports.schemas';
import * as service from './reports.service';

const router = Router();
router.use(requireAuth);

router.get(
  '/:type',
  requirePermission('report.read'),
  validate(reportTypeParamsSchema, 'params'),
  validate(reportQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      const q = req.query as { from: string; to: string; branchId?: string };
      res.json(
        await service.runReport(
          req.user!.salonId,
          req.params.type,
          q.from,
          q.to,
          q.branchId,
        ),
      );
    } catch (err) {
      next(err);
    }
  },
);

export default router;
