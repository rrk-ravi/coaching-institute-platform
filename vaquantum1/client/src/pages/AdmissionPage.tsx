import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../lib/api';
import { AdmissionForm, Course } from '../types';

export default function AdmissionPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [message, setMessage] = useState('');
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<AdmissionForm>();

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data));
  }, []);

  const onSubmit = async (values: AdmissionForm) => {
    setMessage('');
    await api.post('/admissions', values);
    setMessage('Application submitted. Check your email for confirmation.');
    reset();
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="section-title">Admission Form</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">Fill the form and our team will reach out.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-surface">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-semibold">Name</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('name', { required: true })}
            />
            {errors.name && <p className="text-xs text-red-500">Name is required</p>}
          </div>
          <div>
            <label className="text-sm font-semibold">Phone</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('phone', { required: true })}
            />
            {errors.phone && <p className="text-xs text-red-500">Phone is required</p>}
          </div>
          <div>
            <label className="text-sm font-semibold">Email</label>
            <input
              type="email"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('email', { required: true })}
            />
            {errors.email && <p className="text-xs text-red-500">Valid email is required</p>}
          </div>
          <div>
            <label className="text-sm font-semibold">Course</label>
            <select
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('courseId', { required: true })}
            >
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
            {errors.courseId && <p className="text-xs text-red-500">Course is required</p>}
          </div>
          <div>
            <label className="text-sm font-semibold">Class</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('classLevel', { required: true })}
            />
            {errors.classLevel && <p className="text-xs text-red-500">Class is required</p>}
          </div>
          <div>
            <label className="text-sm font-semibold">Previous School</label>
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
              {...register('previousSchool')}
            />
          </div>
        </div>
        <div>
          <label className="text-sm font-semibold">Parent Details</label>
          <textarea
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            rows={3}
            {...register('parentDetails')}
          />
        </div>
        {message && <p className="text-sm text-green-600">{message}</p>}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:opacity-90 disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}
