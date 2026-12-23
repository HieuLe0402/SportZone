import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { env } from './config/env.js';
import { pingDb } from './config/db.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './modules/auth/auth.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import categoriesRoutes from './modules/categories/categories.routes.js';
import brandsRoutes from './modules/brands/brands.routes.js';
import productsRoutes from './modules/products/products.routes.js';
import cartRoutes from './modules/cart/cart.routes.js';
import { customerOrdersRouter, adminOrdersRouter } from './modules/orders/orders.routes.js';
import statsRoutes from './modules/stats/stats.routes.js';
import uploadsRoutes from './modules/uploads/uploads.routes.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(here, '../uploads');

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: env.clientOrigin }));
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));
  app.use(express.json({ limit: '1mb' }));

  app.use('/uploads', express.static(uploadsDir));

  app.get('/api/health', async (_req, res) => {
    if (await pingDb()) return res.json({ status: 'ok', db: true });
    res.status(503).json({ error: { code: 'DB_UNAVAILABLE', message: 'Không kết nối được database' } });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/categories', categoriesRoutes);
  app.use('/api/brands', brandsRoutes);
  app.use('/api/products', productsRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api/orders', customerOrdersRouter);
  app.use('/api/uploads', uploadsRoutes);

  app.use('/api/admin/users', usersRoutes);
  app.use('/api/admin/orders', adminOrdersRouter);
  app.use('/api/admin/stats', statsRoutes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
}
