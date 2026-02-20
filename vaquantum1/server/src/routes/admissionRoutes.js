import express from 'express';
import { body } from 'express-validator';
import { createAdmission, listAdmissions, updateAdmissionStatus } from '../controllers/admissionController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.post(
  '/',
  [
    body('name').notEmpty(),
    body('phone').notEmpty(),
    body('email').isEmail(),
    body('courseId').notEmpty()
  ],
  validate,
  createAdmission
);

router.get('/', protect, authorize(['admin']), listAdmissions);
router.put('/:id/status', protect, authorize(['admin']), updateAdmissionStatus);

export default router;
