export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/70 py-10 dark:border-slate-800 dark:bg-surface/80">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-semibold text-slate-900 dark:text-white">QA Quantum Institute</p>
          <p className="text-sm text-slate-600 dark:text-slate-300">Shaping Future Toppers</p>
        </div>
        <div className="text-sm text-slate-600 dark:text-slate-300">
          <p>Contact: +91-99999-88888</p>
          <p>Email: info@qaquantum.com</p>
          <p>Address: Bhopal, MP</p>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">© {new Date().getFullYear()} QA Quantum. All rights reserved.</p>
      </div>
    </footer>
  );
}
