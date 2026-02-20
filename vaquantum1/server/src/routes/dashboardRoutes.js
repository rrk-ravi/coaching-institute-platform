import express from 'express';
import { adminStats, studentProgress } from '../controllers/dashboardController.js';
import { authorize, protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/stats', protect, authorize(['admin']), adminStats);
router.get('/progress', protect, authorize(['student', 'admin']), studentProgress);

export default router;
