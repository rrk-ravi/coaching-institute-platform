import User from '../models/userModel.js';
import Admission from '../models/admissionModel.js';
import Faculty from '../models/facultyModel.js';
import Course from '../models/courseModel.js';
import Material from '../models/materialModel.js';
import mongoose from 'mongoose';

export async function adminStats(_req, res) {
  const [students, faculty, admissions, courses] = await Promise.all([
    User.countDocuments({ role: 'student' }),
    Faculty.countDocuments(),
    Admission.countDocuments(),
    Course.countDocuments()
  ]);

  const now = new Date();
  const startWindow = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [revenue, monthlyRevenueRaw] = await Promise.all([
    Admission.aggregate([
      { $match: { status: 'approved' } },
      {
        $lookup: {
          from: 'courses',
          localField: 'course',
          foreignField: '_id',
          as: 'courseData'
        }
      },
      { $unwind: '$courseData' },
      {
        $group: {
          _id: null,
          total: { $sum: '$courseData.fees' }
        }
      }
    ]),
    Admission.aggregate([
      { $match: { status: 'approved', createdAt: { $gte: startWindow } } },
      {
        $lookup: {
          from: 'courses',
          localField: 'course',
          foreignField: '_id',
          as: 'courseData'
        }
      },
      { $unwind: '$courseData' },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          total: { $sum: '$courseData.fees' }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ])
  ]);

  const monthlyRevenue = monthlyRevenueRaw.map(({ _id, total }) => {
    const label = `${new Date(_id.year, _id.month - 1).toLocaleString('default', {
      month: 'short'
    })} ${_id.year}`;
    return { label, total };
  });

  res.json({
    totalStudents: students,
    totalFaculty: faculty,
    totalAdmissions: admissions,
    totalCourses: courses,
    revenue: revenue[0]?.total || 0,
    monthlyRevenue
  });
}

export async function studentProgress(req, res) {
  const userId = req.user?._id;
  if (!userId) return res.status(401).json({ message: 'Unauthorized' });

  // Courses the student is enrolled in
  const user = await User.findById(userId).select('enrolledCourses');
  const courseIds = (user?.enrolledCourses || []).map((id) => new mongoose.Types.ObjectId(id));
  if (!courseIds.length) return res.json([]);

  // Count materials per course and estimate completion as accessed count / total
  const materialsByCourse = await Material.aggregate([
    { $match: { course: { $in: courseIds } } },
    {
      $group: {
        _id: '$course',
        totalMaterials: { $sum: 1 }
      }
    }
  ]);

  // Placeholder accessed count (could be driven by an access log; for now assume half accessed)
  const progress = materialsByCourse.map((m) => ({
    courseId: m._id.toString(),
    completedMaterials: Math.floor((m.totalMaterials || 0) / 2),
    totalMaterials: m.totalMaterials,
    percentage: m.totalMaterials ? Math.round(((m.totalMaterials / 2) / m.totalMaterials) * 100) : 0
  }));

  res.json(progress);
}
