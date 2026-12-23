import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import multer from 'multer';
import { Router } from 'express';
import { AppError } from '../../utils/AppError.js';
import { requireAuth } from '../../middlewares/auth.js';
import { requireActiveUser } from '../../middlewares/requireActiveUser.js';
import { requireRole } from '../../middlewares/requireRole.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.resolve(here, '../../../uploads/products');
fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIMES = new Map([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['image/svg+xml', '.svg'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIMES.get(file.mimetype) || '.png';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new AppError(400, 'INVALID_FILE_TYPE', 'Chỉ hỗ trợ ảnh JPG, PNG, WEBP, GIF hoặc SVG'));
    }
    cb(null, true);
  },
});

const router = Router();

router.post(
  '/image',
  requireAuth,
  requireActiveUser,
  requireRole('admin'),
  (req, res, next) => {
    upload.single('image')(req, res, (err) => {
      if (!err) return next();
      if (err instanceof multer.MulterError) {
        return next(new AppError(400, 'UPLOAD_ERROR', err.code === 'LIMIT_FILE_SIZE' ? 'Ảnh tối đa 5MB' : err.message));
      }
      next(err);
    });
  },
  (req, res, next) => {
    if (!req.file) {
      return next(new AppError(400, 'FILE_REQUIRED', 'Vui lòng chọn tệp ảnh để tải lên'));
    }
    res.status(201).json({
      url: `/uploads/products/${req.file.filename}`,
      filename: req.file.filename,
      size: req.file.size,
    });
  },
);

export default router;
