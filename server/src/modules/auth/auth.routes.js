import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { authController } from './auth.controller.js';
import { registerSchema, loginSchema, updateProfileSchema } from './auth.schema.js';

const router = Router();

router.post('/register', validate({ body: registerSchema }), asyncHandler(authController.register));
router.post('/login', validate({ body: loginSchema }), asyncHandler(authController.login));
router.get('/me', requireAuth, requireActiveUser, asyncHandler(authController.me));
router.patch('/me', requireAuth, requireActiveUser, validate({ body: updateProfileSchema }), asyncHandler(authController.updateProfile));

export default router;
