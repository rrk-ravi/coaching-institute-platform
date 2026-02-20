export type Role = 'admin' | 'student';

export interface Course {
  _id: string;
  title: string;
  description: string;
  duration: string;
  fees: number;
  posterUrl?: string;
  syllabus: SyllabusSection[] | string[];
  eligibility: string;
}

export interface SyllabusSection {
  subject: string;
  topics: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  enrolledCourses?: Course[];
}

export type MaterialType = 'video' | 'pdf' | 'text';

export interface Material {
  _id: string;
  title: string;
  description?: string;
  course: Course;
  subject?: string;
  chapter?: string;
  type: MaterialType;
  url?: string;
   thumbnailUrl?: string;
  attachmentUrl?: string;
  textContent?: string;
}

export interface AdmissionForm {
  name: string;
  phone: string;
  email: string;
  courseId: string;
  classLevel: string;
  previousSchool?: string;
  parentDetails?: string;
}
