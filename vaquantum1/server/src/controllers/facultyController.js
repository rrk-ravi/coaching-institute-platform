import Faculty from '../models/facultyModel.js';

export async function listFaculty(_req, res) {
  const faculty = await Faculty.find({}).sort({ createdAt: -1 });
  res.json(faculty);
}

export async function createFaculty(req, res) {
  const faculty = await Faculty.create(req.body);
  res.status(201).json(faculty);
}

export async function updateFaculty(req, res) {
  const faculty = await Faculty.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
  res.json(faculty);
}

export async function deleteFaculty(req, res) {
  const faculty = await Faculty.findByIdAndDelete(req.params.id);
  if (!faculty) return res.status(404).json({ message: 'Faculty not found' });
  res.json({ message: 'Faculty deleted' });
}
