import express from 'express';
import { body } from 'express-validator';
import multer from 'multer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse
} from '../controllers/courseController.js';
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
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedThumbs = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (allowedThumbs.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Only image files are allowed for course posters'));
  }
});

router.get('/', listCourses);
router.get('/:id', getCourse);
const posterUrlRule = body('posterUrl')
  .optional()
  .custom((value) => {
    if (!value) return true;
    const isHttp = /^https?:\/\//i.test(value);
    const isRelative = /^\/?uploads\//i.test(value) || value.startsWith('/');
    if (isHttp || isRelative) return true;
    throw new Error('Poster URL must be absolute or start with /uploads');
  });

router.post(
  '/',
  protect,
  authorize(['admin']),
  upload.single('poster'),
  [
    body('title').notEmpty(),
    body('description').notEmpty(),
    body('duration').notEmpty(),
    body('fees').isNumeric(),
    posterUrlRule
  ],
  validate,
  createCourse
);
router.put('/:id', protect, authorize(['admin']), upload.single('poster'), [posterUrlRule], validate, updateCourse);
router.delete('/:id', protect, authorize(['admin']), deleteCourse);

export default router;
