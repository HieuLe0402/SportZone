import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth, optionalAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { productsController } from './products.controller.js';
import {
  listProductsQuerySchema,
  idParamsSchema,
  variantParamsSchema,
  createProductSchema,
  updateProductSchema,
  variantInputSchema,
  updateVariantSchema,
} from './products.schema.js';

const router = Router();
const adminOnly = [requireAuth, requireActiveUser, requireRole('admin')];

router.get('/', optionalAuth, validate({ query: listProductsQuerySchema }), asyncHandler(productsController.list));
router.get('/:id', optionalAuth, validate({ params: idParamsSchema }), asyncHandler(productsController.get));

router.post('/', ...adminOnly, validate({ body: createProductSchema }), asyncHandler(productsController.create));
router.patch('/:id', ...adminOnly, validate({ params: idParamsSchema, body: updateProductSchema }), asyncHandler(productsController.update));
router.delete('/:id', ...adminOnly, validate({ params: idParamsSchema }), asyncHandler(productsController.remove));

router.post('/:id/variants', ...adminOnly, validate({ params: idParamsSchema, body: variantInputSchema }), asyncHandler(productsController.createVariant));
router.patch('/:id/variants/:variantId', ...adminOnly, validate({ params: variantParamsSchema, body: updateVariantSchema }), asyncHandler(productsController.updateVariant));
router.delete('/:id/variants/:variantId', ...adminOnly, validate({ params: variantParamsSchema }), asyncHandler(productsController.removeVariant));

export default router;
