import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    duration: { type: String, required: true },
    fees: { type: Number, required: true },
    posterUrl: { type: String },
    syllabus: [
      {
        subject: { type: String, required: true },
        topics: [{ type: String, required: true }]
      }
    ],
    eligibility: { type: String, required: true }
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);
export default Course;
