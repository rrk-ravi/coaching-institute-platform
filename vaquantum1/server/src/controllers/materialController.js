import Material from '../models/materialModel.js';

export async function listMaterials(req, res) {
  const query = req.query.course ? { course: req.query.course } : {};
  const materials = await Material.find(query).populate('course', 'title');
  res.json(materials);
}

export async function createMaterial(req, res) {
  const { title, description, courseId, subject, chapter, type, url, textContent } = req.body;

  if (!subject) {
    return res.status(400).json({ message: 'subject is required' });
  }

  if (type === 'text' && !textContent) {
    return res.status(400).json({ message: 'textContent is required for text materials' });
  }

  let fileUrl = url;
  let thumbnailUrl;
  let attachmentFinalUrl = req.body.attachmentUrl; // Updated to include attachmentUrl from request body

  const files = req.files || {};
  const fileUpload = Array.isArray(files.file) ? files.file[0] : null;
  const thumbUpload = Array.isArray(files.thumbnail) ? files.thumbnail[0] : null;
  const attachmentUpload = Array.isArray(files.attachment) ? files.attachment[0] : null; // Added to handle attachment

  if ((type === 'video' || type === 'pdf') && fileUpload) {
    fileUrl = `${req.protocol}://${req.get('host')}/uploads/${fileUpload.filename}`;
  }
  if (thumbUpload) {
    thumbnailUrl = `${req.protocol}://${req.get('host')}/uploads/${thumbUpload.filename}`;
  }
  if (attachmentUpload) {
    attachmentFinalUrl = `${req.protocol}://${req.get('host')}/uploads/${attachmentUpload.filename}`; // Set final URL for attachment
  }

  if ((type === 'video' || type === 'pdf') && !fileUrl) {
    return res.status(400).json({ message: 'Provide a URL or upload a file for video/pdf materials' });
  }
  if (type === 'video' && !thumbnailUrl) {
    return res.status(400).json({ message: 'Thumbnail is required for video materials' }); // Added validation for thumbnail
  }

  const material = await Material.create({
    title,
    description,
    course: courseId,
    subject,
    chapter,
    type,
    url: fileUrl,
    thumbnailUrl,
    attachmentUrl: attachmentFinalUrl, // Include the final attachment URL in the material creation
    textContent,
    uploadedBy: req.user?._id
  });
  res.status(201).json(material);
}

export async function deleteMaterial(req, res) {
  const { id } = req.params;
  const material = await Material.findByIdAndDelete(id);
  if (!material) {
    return res.status(404).json({ message: 'Material not found' });
  }
  res.json({ message: 'Material deleted' });
}
