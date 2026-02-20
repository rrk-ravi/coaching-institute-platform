import express from 'express';
import { authorize, protect } from '../middleware/authMiddleware.js';
import User from '../models/userModel.js';

const router = express.Router();

router.get('/', protect, authorize(['admin']), async (_req, res) => {
  const users = await User.find({}).select('-password').populate('enrolledCourses', 'title');
  res.json(users);
});

router.put('/:id/fee', protect, authorize(['admin']), async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  user.feeStatus = req.body.feeStatus || user.feeStatus;
  await user.save();
  res.json(user);
});

router.put('/:id/enroll', protect, authorize(['admin']), async (req, res) => {
  const { courseId, feeStatus } = req.body;
  if (!courseId) return res.status(400).json({ message: 'courseId is required' });

  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const already = user.enrolledCourses.some((c) => c.toString() === courseId);
  if (!already) {
    user.enrolledCourses.push(courseId);
  }

  if (feeStatus) {
    user.feeStatus = feeStatus;
  }

  await user.save();
  const populated = await user.populate('enrolledCourses', 'title duration fees');
  res.json(populated);
});

router.delete('/:id', protect, authorize(['admin']), async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  res.json({ message: 'User deleted' });
});

export default router;
