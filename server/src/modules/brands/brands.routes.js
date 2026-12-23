import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth, optionalAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { brandsController } from './brands.controller.js';
import { listBrandsQuerySchema, idParamsSchema, createBrandSchema, updateBrandSchema } from './brands.schema.js';

const router = Router();

router.get('/', optionalAuth, validate({ query: listBrandsQuerySchema }), asyncHandler(brandsController.list));
router.get('/:id', validate({ params: idParamsSchema }), asyncHandler(brandsController.get));

router.post(
  '/',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ body: createBrandSchema }),
  asyncHandler(brandsController.create),
);
router.patch(
  '/:id',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ params: idParamsSchema, body: updateBrandSchema }),
  asyncHandler(brandsController.update),
);
router.delete(
  '/:id',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ params: idParamsSchema }),
  asyncHandler(brandsController.remove),
);

export default router;
