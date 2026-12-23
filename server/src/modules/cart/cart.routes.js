import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { cartController } from './cart.controller.js';
import { addCartItemSchema, updateCartItemSchema, variantParamsSchema } from './cart.schema.js';

const router = Router();
router.use(requireAuth, requireActiveUser);

router.get('/', asyncHandler(cartController.get));
router.post('/items', validate({ body: addCartItemSchema }), asyncHandler(cartController.addItem));
router.patch('/items/:variantId', validate({ params: variantParamsSchema, body: updateCartItemSchema }), asyncHandler(cartController.updateItem));
router.delete('/items/:variantId', validate({ params: variantParamsSchema }), asyncHandler(cartController.removeItem));
router.delete('/', asyncHandler(cartController.clear));

export default router;
