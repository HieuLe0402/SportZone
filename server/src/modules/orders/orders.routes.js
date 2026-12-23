import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { validate } from '../../middlewares/validate.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';
import { ordersController } from './orders.controller.js';
import {
  idParamsSchema,
  listOrdersQuerySchema,
  createOrderSchema,
  cancelOrderSchema,
  updateOrderStatusSchema,
} from './orders.schema.js';

export const customerOrdersRouter = Router();
customerOrdersRouter.use(requireAuth, requireActiveUser);

customerOrdersRouter.post('/', validate({ body: createOrderSchema }), asyncHandler(ordersController.create));
customerOrdersRouter.get('/', validate({ query: listOrdersQuerySchema }), asyncHandler(ordersController.listMine));
customerOrdersRouter.get('/:id', validate({ params: idParamsSchema }), asyncHandler(ordersController.get));
customerOrdersRouter.patch(
  '/:id/cancel',
  validate({ params: idParamsSchema, body: cancelOrderSchema }),
  asyncHandler(ordersController.cancel),
);

export const adminOrdersRouter = Router();
adminOrdersRouter.use(requireAuth, requireActiveUser, requireRole('admin'));

adminOrdersRouter.get('/', validate({ query: listOrdersQuerySchema }), asyncHandler(ordersController.listAll));
adminOrdersRouter.patch(
  '/:id/status',
  validate({ params: idParamsSchema, body: updateOrderStatusSchema }),
  asyncHandler(ordersController.adminUpdateStatus),
);
