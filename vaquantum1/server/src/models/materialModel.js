import mongoose from 'mongoose';

const materialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    subject: { type: String, required: true },
    chapter: { type: String },
    type: { type: String, enum: ['video', 'pdf', 'text'], required: true },
    url: { type: String },
    thumbnailUrl: { type: String },
    attachmentUrl: { type: String },
    textContent: { type: String },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  },
  { timestamps: true }
);

const Material = mongoose.model('Material', materialSchema);
export default Material;
