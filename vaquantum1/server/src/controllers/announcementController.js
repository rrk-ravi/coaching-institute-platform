import Announcement from '../models/announcementModel.js';

export async function listAnnouncements(_req, res) {
  const announcements = await Announcement.find({}).sort({ date: -1 });
  res.json(announcements);
}

export async function createAnnouncement(req, res) {
  const announcement = await Announcement.create(req.body);
  res.status(201).json(announcement);
}
