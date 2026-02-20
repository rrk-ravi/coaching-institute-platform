import mongoose from 'mongoose';

const admissionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    classLevel: { type: String },
    previousSchool: { type: String },
    parentDetails: { type: String },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
  },
  { timestamps: true }
);

const Admission = mongoose.model('Admission', admissionSchema);
export default Admission;
