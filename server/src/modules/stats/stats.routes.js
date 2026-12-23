import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { statsController } from './stats.controller.js';

const router = Router();
router.use(requireAuth, requireActiveUser, requireRole('admin'));

router.get('/', asyncHandler(statsController.dashboard));

export default router;
