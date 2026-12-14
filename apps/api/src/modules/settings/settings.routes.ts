import { Router } from 'express';
import { requireAuth, requirePermission } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateSalonProfileSchema, updateSettingsSchema } from './settings.schemas';
import * as service from './settings.service';

const router = Router();
router.use(requireAuth);

router.get('/salon', requirePermission('settings.manage', 'dashboard.read'), async (req, res, next) => {
  try {
    // Owner has settings.manage; allow dashboard.read as soft read for managers later
    const perms = req.user!.permissions;
    if (!perms.includes('settings.manage') && !perms.includes('dashboard.read')) {
      return res.status(403).json({ code: 'FORBIDDEN', message: 'Forbidden' });
    }
    res.json(await service.getSalonProfile(req.user!.salonId));
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/salon',
  requirePermission('settings.manage'),
  validate(updateSalonProfileSchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateSalonProfile(req.user!.salonId, req.body));
    } catch (err) {
      next(err);
    }
  },
);

router.get('/settings', requirePermission('settings.manage'), async (req, res, next) => {
  try {
    res.json(await service.getSettings(req.user!.salonId));
  } catch (err) {
    next(err);
  }
});

router.patch(
  '/settings',
  requirePermission('settings.manage'),
  validate(updateSettingsSchema),
  async (req, res, next) => {
    try {
      res.json(await service.updateSettings(req.user!.salonId, req.body));
    } catch (err) {
      next(err);
    }
  },
);

export default router;
