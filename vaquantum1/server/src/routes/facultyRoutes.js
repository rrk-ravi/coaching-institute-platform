import express from 'express';
import { body } from 'express-validator';
import { listFaculty, createFaculty, updateFaculty, deleteFaculty } from '../controllers/facultyController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', listFaculty);
router.post(
  '/',
  protect,
  authorize(['admin']),
  [body('name').notEmpty(), body('subject').notEmpty(), body('qualification').notEmpty(), body('experience').notEmpty()],
  validate,
  createFaculty
);
router.put('/:id', protect, authorize(['admin']), updateFaculty);
router.delete('/:id', protect, authorize(['admin']), deleteFaculty);

export default router;
