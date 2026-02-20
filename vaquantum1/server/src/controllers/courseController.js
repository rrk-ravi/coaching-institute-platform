import Course from '../models/courseModel.js';

export async function listCourses(req, res) {
  const assetBase = `${req.protocol}://${req.get('host')}`;
  const courses = await Course.find({}).sort({ createdAt: -1 });
  const normalized = courses.map((course) => normalizeCourse(course, assetBase));
  res.json(normalized);
}

export async function getCourse(req, res) {
  const assetBase = `${req.protocol}://${req.get('host')}`;
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json(normalizeCourse(course, assetBase));
}

export async function createCourse(req, res) {
  const assetBase = `${req.protocol}://${req.get('host')}`;
  const { title, description, duration, fees, eligibility, syllabus, posterUrl } = req.body;

  const posterUpload = req.file;
  const finalPosterUrl = posterUpload ? `/uploads/${posterUpload.filename}` : normalizePosterInput(posterUrl);

  const normalizedSyllabus = normalizeSyllabusInput(syllabus);

  if (!normalizedSyllabus.length) {
    return res.status(400).json({ message: 'Syllabus must include at least one subject with topics' });
  }

  try {
    const course = await Course.create({
      title,
      description,
      duration,
      fees,
      eligibility,
      posterUrl: finalPosterUrl,
      syllabus: normalizedSyllabus
    });
    res.status(201).json(normalizeCourse(course, assetBase));
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(400).json({ message: 'A course with this title already exists' });
    }
    return res.status(500).json({ message: 'Failed to create course' });
  }
}

export async function updateCourse(req, res) {
  const assetBase = `${req.protocol}://${req.get('host')}`;
  const payload = { ...req.body };
  if (req.body.syllabus) {
    payload.syllabus = normalizeSyllabusInput(req.body.syllabus);
  }
  if (req.file) {
    payload.posterUrl = `/uploads/${req.file.filename}`;
  } else if (payload.posterUrl) {
    payload.posterUrl = normalizePosterInput(payload.posterUrl);
  }
  const course = await Course.findByIdAndUpdate(req.params.id, payload, { new: true });
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json(normalizeCourse(course, assetBase));
}

function normalizeSyllabusInput(raw) {
  let input = raw;
  if (typeof raw === 'string') {
    try {
      input = JSON.parse(raw);
    } catch (_err) {
      input = raw;
    }
  }

  // Old flat array fallback
  if (Array.isArray(input) && input.every((s) => typeof s === 'string')) {
    const topics = input.map((s) => s.trim()).filter(Boolean);
    return topics.length ? [{ subject: 'General', topics }] : [];
  }

  if (Array.isArray(input)) {
    return input
      .map((entry) => {
        if (!entry) return null;
        const subject = (entry.subject || '').trim();
        const topicsSource = Array.isArray(entry.topics) ? entry.topics : [];
        const topics = topicsSource.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean);
        if (!subject || !topics.length) return null;
        return { subject, topics };
      })
      .filter(Boolean);
  }

  return [];
}

function normalizePosterInput(value) {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  const withoutLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withoutLeading;
}

function normalizeCourse(course, assetBase) {
  const plain = course.toObject();

  if (plain.syllabus && plain.syllabus.length && typeof plain.syllabus[0] === 'string') {
    plain.syllabus = [
      {
        subject: 'General',
        topics: plain.syllabus.filter((item) => typeof item === 'string')
      }
    ];
  }

  if (plain.posterUrl && !/^https?:\/\//i.test(plain.posterUrl)) {
    const pathValue = plain.posterUrl.startsWith('/') ? plain.posterUrl : `/${plain.posterUrl}`;
    plain.posterUrl = `${assetBase}${pathValue}`;
  }

  return plain;
}

export async function deleteCourse(req, res) {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ message: 'Course not found' });
  res.json({ message: 'Course deleted' });
}
