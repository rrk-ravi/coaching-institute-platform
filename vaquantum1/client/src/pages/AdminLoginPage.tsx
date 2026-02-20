import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';

interface AdminLoginForm {
  email: string;
  password: string;
}

export default function AdminLoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { isSubmitting }
  } = useForm<AdminLoginForm>({
    defaultValues: { email: 'admin@qaquantum.com', password: '' }
  });

  const onSubmit = async (values: AdminLoginForm) => {
    await login(values.email, values.password);
    navigate('/admin');
  };

  return (
    <div className="mx-auto grid min-h-[70vh] max-w-5xl gap-6 px-4 py-10 md:grid-cols-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-surface">
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">Admin Login</p>
        <p className="text-sm text-slate-500">Access the admin console for courses, faculty, materials, and admissions.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-3">
          <div>
            <label htmlFor="admin-email" className="text-sm font-semibold">Email</label>
            <input
              id="admin-email"
              className="input mt-1"
              type="email"
              placeholder="admin@qaquantum.com"
              {...register('email', { required: true })}
            />
          </div>
          <div>
            <label htmlFor="admin-password" className="text-sm font-semibold">Password</label>
            <input
              id="admin-password"
              className="input mt-1"
              type="password"
              placeholder="Enter password"
              {...register('password', { required: true })}
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:opacity-90 disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Login as Admin'}
          </button>
        </form>
        <p className="mt-3 text-xs text-slate-500">
          Tip: default admin is admin@qaquantum.com / admin123 (change in DB for production).
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-surface">
        <p className="text-2xl font-semibold text-slate-900 dark:text-white">Student Access</p>
        <p className="text-sm text-slate-500">Student login and signup are available in the student portal.</p>
        <div className="mt-6 space-y-3">
          <Link
            to="/portal"
            className="block w-full rounded-full bg-primary px-4 py-2 text-center text-sm font-semibold text-white shadow-soft transition hover:opacity-90"
          >
            Go to Student Login / Signup
          </Link>
          <p className="text-xs text-slate-500">
            Use this if you are a student. Admin users should sign in from the left panel.
          </p>
        </div>
      </div>
    </div>
  );
}
