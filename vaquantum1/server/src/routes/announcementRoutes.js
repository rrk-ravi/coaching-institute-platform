import express from 'express';
import { body } from 'express-validator';
import { listAnnouncements, createAnnouncement } from '../controllers/announcementController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validate.js';

const router = express.Router();

router.get('/', listAnnouncements);
router.post('/', protect, authorize(['admin']), [body('title').notEmpty(), body('message').notEmpty()], validate, createAnnouncement);

export default router;
