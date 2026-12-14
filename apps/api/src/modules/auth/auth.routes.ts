import { Router } from 'express';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { loginSchema } from './auth.schemas';
import { getMe, loginWithPassword } from './auth.service';

const router = Router();

router.post('/login', validate(loginSchema), async (req, res, next) => {
  try {
    const result = await loginWithPassword(req.body.emailOrPhone, req.body.password);
    if (result.error) {
      return res.status(result.error.status).json({
        code: result.error.code,
        message: result.error.message,
      });
    }
    return res.json(result.data);
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const me = await getMe(req.user!.id, req.user!.salonId);
    if (!me) {
      return res.status(404).json({ code: 'NOT_FOUND', message: 'User not found' });
    }
    return res.json({
      ...me,
      role: req.user!.role,
      permissions: req.user!.permissions,
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
