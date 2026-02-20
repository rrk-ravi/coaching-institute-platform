import Admission from '../models/admissionModel.js';
import Course from '../models/courseModel.js';
import { sendEmail } from '../utils/sendEmail.js';

export async function createAdmission(req, res) {
  const { name, phone, email, courseId, classLevel, previousSchool, parentDetails } = req.body;
  const course = await Course.findById(courseId);
  if (!course) return res.status(400).json({ message: 'Invalid course' });

  const admission = await Admission.create({
    name,
    phone,
    email,
    course: courseId,
    classLevel,
    previousSchool,
    parentDetails
  });

  await sendEmail({
    to: email,
    subject: 'QA Quantum Institute - Admission Received',
    text: `Hi ${name}, your admission request for ${course.title} is received. Our team will contact you soon.`,
    html: `<p>Hi ${name},</p><p>Your admission request for <strong>${course.title}</strong> is received.</p><p>Our team will contact you soon.</p>`
  });

  res.status(201).json({ message: 'Admission submitted', admission });
}

export async function listAdmissions(req, res) {
  const admissions = await Admission.find({})
    .populate('course', 'title fees')
    .sort({ createdAt: -1 });
  res.json(admissions);
}

export async function updateAdmissionStatus(req, res) {
  const admission = await Admission.findById(req.params.id);
  if (!admission) return res.status(404).json({ message: 'Admission not found' });
  admission.status = req.body.status || admission.status;
  await admission.save();
  res.json(admission);
}
