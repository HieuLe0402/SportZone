import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import { itemsController } from './items.controller.js';
import { listQuerySchema, idParamsSchema, createItemSchema, updateItemSchema } from './items.schema.js';

const router = Router();
router.use(requireAuth);

router.get('/', validate({ query: listQuerySchema }), asyncHandler(itemsController.list));
router.get('/:id', validate({ params: idParamsSchema }), asyncHandler(itemsController.get));
router.post('/', validate({ body: createItemSchema }), asyncHandler(itemsController.create));
router.patch('/:id', validate({ params: idParamsSchema, body: updateItemSchema }), asyncHandler(itemsController.update));
router.delete('/:id', validate({ params: idParamsSchema }), asyncHandler(itemsController.remove));

export default router;
