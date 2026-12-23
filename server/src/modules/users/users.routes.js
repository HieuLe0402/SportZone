import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { validate } from '../../middlewares/validate.js';
import { usersController } from './users.controller.js';
import { idParamsSchema, listUsersQuerySchema, updateUserStatusSchema } from './users.schema.js';

const router = Router();
router.use(requireAuth, requireActiveUser, requireRole('admin'));

router.get('/', validate({ query: listUsersQuerySchema }), asyncHandler(usersController.list));
router.patch('/:id/status', validate({ params: idParamsSchema, body: updateUserStatusSchema }), asyncHandler(usersController.updateStatus));

export default router;
