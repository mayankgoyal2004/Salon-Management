import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { dashboardSummaryQuerySchema } from './dashboard.schemas';
import { getDashboardSummary } from './dashboard.service';

const router = Router();

router.get(
  '/summary',
  requireAuth,
  requirePermission('dashboard.read'),
  validate(dashboardSummaryQuerySchema, 'query'),
  async (req, res, next) => {
    try {
      const branchId = (req.query as { branchId?: string }).branchId;

      if (
        branchId &&
        req.user!.role !== 'SALON_OWNER' &&
        !req.user!.branchIds.includes(branchId)
      ) {
        return res.status(403).json({
          code: 'FORBIDDEN',
          message: 'Branch not in your scope',
        });
      }

      const summary = await getDashboardSummary(req.user!.salonId, branchId);
      return res.json(summary);
    } catch (err) {
      return next(err);
    }
  },
);

export default router;
