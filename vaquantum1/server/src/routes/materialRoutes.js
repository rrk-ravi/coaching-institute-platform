import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { listMaterials, createMaterial, deleteMaterial } from '../controllers/materialController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedFiles = ['application/pdf', 'video/mp4', 'video/webm', 'video/ogg'];
    const allowedThumbs = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (allowedFiles.includes(file.mimetype) || allowedThumbs.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Only PDF, video, or image thumbnails are allowed'));
  }
});

router.get('/', protect, listMaterials);
router.post(
  '/',
  protect,
  authorize(['admin']),
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 },
    { name: 'attachment', maxCount: 1 }
  ]),
  [
    body('title').notEmpty(),
    body('courseId').notEmpty(),
    body('type').isIn(['video', 'pdf', 'text']),
    body('url').optional().isURL(),
    body('attachmentUrl').optional().isURL(),
    body('chapter').optional().isString(),
    body('textContent').optional().isString()
  ],
  validate,
  createMaterial
);
router.delete('/:id', protect, authorize(['admin']), deleteMaterial);

export default router;
