import { useEffect, useMemo, useState } from 'react';
import api from '../lib/api';
import { Course, SyllabusSection } from '../types';

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const fallbackApi = window.location.origin.includes('localhost:5173')
    ? 'http://localhost:5000/api'
    : `${window.location.origin}/api`;
  const apiBase = import.meta.env.VITE_API_BASE_URL || fallbackApi;
  const assetBase = apiBase.replace(/\/api\/?$/, '');

  const normalizeUrl = (value?: string) => {
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    const pathValue = value.startsWith('/') ? value : `/${value}`;
    return `${assetBase}${pathValue}`;
  };

  const getSyllabusSections = (course: Course): SyllabusSection[] => {
    const raw = course.syllabus;
    if (Array.isArray(raw) && raw.length && typeof raw[0] === 'string') {
      return [{ subject: 'General', topics: (raw as string[]).filter(Boolean) }];
    }
    return (raw as SyllabusSection[]).map((s) => ({ subject: s.subject, topics: s.topics || [] }));
  };

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data));
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="section-title mb-6">Courses</h1>
      <div className="grid gap-4 md:grid-cols-2">
        {courses.map((course) => (
          <div key={course._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-surface">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="h-16 w-20 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  {course.posterUrl ? (
                    <img src={normalizeUrl(course.posterUrl)} alt={`${course.title} poster`} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No poster</div>
                  )}
                </div>
                <p className="text-xl font-semibold text-slate-900 dark:text-white">{course.title}</p>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">{course.duration}</span>
            </div>
            <p className={`mt-2 text-sm text-slate-600 dark:text-slate-300 ${expanded[course._id] ? '' : 'line-clamp-2'}`}>
              {course.description}
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Eligibility: {course.eligibility}</p>
            <p className="mt-2 text-lg font-bold text-primary">Fee: ₹{course.fees.toLocaleString('en-IN')}</p>
            <div className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200">
              {expanded[course._id] ? (
                getSyllabusSections(course).map((section, idx) => (
                  <div key={`${section.subject}-${idx}`}>
                    <p className="font-semibold text-slate-900 dark:text-white">{section.subject}</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-600 dark:text-slate-300">
                      {section.topics.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="flex flex-wrap gap-2">
                  {getSyllabusSections(course)
                    .map((s) => s.subject)
                    .filter(Boolean)
                    .slice(0, 6)
                    .map((subject) => (
                      <span
                        key={subject}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {subject}
                      </span>
                    ))}
                  {getSyllabusSections(course).length > 6 && (
                    <span className="text-xs text-slate-500">…more subjects</span>
                  )}
                </div>
              )}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => setExpanded((prev) => ({ ...prev, [course._id]: !prev[course._id] }))}
                className="text-sm font-semibold text-primary hover:underline"
              >
                {expanded[course._id] ? 'Show less' : 'Show more'}
              </button>
              <div className="flex flex-wrap gap-2">
                <a
                  href="/admission"
                  className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft"
                >
                  Apply Now
                </a>
                <a
                  href={`/courses#${course._id}`}
                  className="rounded-full border border-primary px-4 py-2 text-sm font-semibold text-primary shadow-soft hover:bg-primary/10"
                >
                  View course
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
