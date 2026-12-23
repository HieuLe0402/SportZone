import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth, optionalAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { categoriesController } from './categories.controller.js';
import {
  listCategoriesQuerySchema,
  idParamsSchema,
  createCategorySchema,
  updateCategorySchema,
} from './categories.schema.js';

const router = Router();

router.get('/', optionalAuth, validate({ query: listCategoriesQuerySchema }), asyncHandler(categoriesController.list));
router.get('/:id', validate({ params: idParamsSchema }), asyncHandler(categoriesController.get));

router.post(
  '/',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ body: createCategorySchema }),
  asyncHandler(categoriesController.create),
);
router.patch(
  '/:id',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ params: idParamsSchema, body: updateCategorySchema }),
  asyncHandler(categoriesController.update),
);
router.delete(
  '/:id',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  validate({ params: idParamsSchema }),
  asyncHandler(categoriesController.remove),
);

export default router;
