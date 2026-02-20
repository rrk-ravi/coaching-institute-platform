import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';
import Course from '../src/models/courseModel.js';
import Faculty from '../src/models/facultyModel.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function connect() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI missing');
  }
  await mongoose.connect(process.env.MONGO_URI);
}

async function seed() {
  await connect();
  await Course.deleteMany({});
  await Faculty.deleteMany({});

  const courses = [
    {
      title: 'IIT-JEE (JEE Advanced)',
      description: 'Advanced problem-solving, weekly tests, and mentoring for IIT aspirants.',
      duration: '2 Years',
      fees: 250000,
      syllabus: ['Physics: Mechanics to Modern Physics', 'Chemistry: Physical/Organic/Inorganic', 'Maths: Algebra to Calculus'],
      eligibility: 'Class 10 completed or above'
    },
    {
      title: 'NEET',
      description: 'Concept mastery with NEET-pattern tests and bio-intensive practice.',
      duration: '2 Years',
      fees: 220000,
      syllabus: ['Physics: NCERT to Advanced', 'Chemistry: NCERT + PYQ focus', 'Biology: NCERT line-by-line'],
      eligibility: 'Class 10 completed or above'
    }
  ];

  const faculty = [
    {
      name: 'Dr. Kavita Mehra',
      subject: 'Physics',
      qualification: 'Ph.D. (IIT Bombay)',
      experience: '12 years',
      photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1'
    },
    {
      name: 'Anand Kulkarni',
      subject: 'Mathematics',
      qualification: 'M.Sc. (IISc)',
      experience: '10 years',
      photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1'
    }
  ];

  await Course.insertMany(courses);
  await Faculty.insertMany(faculty);
  console.log('Seed completed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
