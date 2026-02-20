import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useAuth } from '../state/AuthContext';

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Courses', to: '/courses' },
  { label: 'Admission', to: '/admission' },
  { label: 'Faculty', to: '/faculty' },
  { label: 'Student Portal', to: '/portal' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>(() =>
    document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  );
  const { user, logout } = useAuth();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md dark:bg-surface/80 shadow-soft">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="rounded bg-primary px-2 py-1 text-white">QA</span>
          <span className="text-slate-900 dark:text-white">Quantum Institute</span>
        </Link>
        <div className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm font-medium transition hover:text-primary ${isActive ? 'text-primary' : 'text-slate-700 dark:text-slate-200'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          {user ? (
            <button
              onClick={logout}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:opacity-90"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/portal"
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:opacity-90"
            >
              Login
            </Link>
          )}
          <button
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
            className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-primary dark:border-slate-700 dark:bg-surface dark:text-slate-100"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
        <button
          className="md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </nav>
      {open && (
        <div className="md:hidden bg-white dark:bg-surface px-4 pb-4 space-y-2 shadow-lg">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `block rounded px-3 py-2 text-sm font-semibold transition hover:bg-primary/10 ${isActive ? 'text-primary' : 'text-slate-800 dark:text-slate-100'}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="flex items-center gap-3 pt-2">
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/portal"
                onClick={() => setOpen(false)}
                className="flex-1 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white"
              >
                Login
              </Link>
            )}
            <button
              aria-label="Toggle theme"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="rounded-full border border-slate-200 bg-white p-2 text-slate-700 shadow-sm transition hover:border-primary dark:border-slate-700 dark:bg-surface dark:text-slate-100"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
