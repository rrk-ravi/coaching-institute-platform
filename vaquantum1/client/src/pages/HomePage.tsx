import { motion } from 'framer-motion';
import { ArrowRight, Shield, Sparkles, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const courses = [
  'IIT-JEE (JEE Advanced)',
  'NEET',
  'MHT-CET',
  'Board Examinations',
  'Pre-Foundation',
  'KVPY',
  'Olympiad'
];

const highlights = [
  { icon: <Shield />, title: 'Top-tier mentors', desc: 'IITians & Doctors with 10+ years experience.' },
  { icon: <Sparkles />, title: 'AI-driven insights', desc: 'Smart analytics and personalized study plans.' },
  { icon: <Users />, title: 'Doubt-first culture', desc: 'Daily doubt clinics and dedicated support.' }
];

const testimonials = [
  {
    name: 'Aarav Sharma',
    result: 'JEE Advanced AIR 112',
    quote: 'Mentors pushed me to think deeper. Tests mirrored the real exam.'
  },
  {
    name: 'Ishita Nair',
    result: 'NEET 675/720',
    quote: 'Structured study plan, rapid feedback, and motivating environment.'
  }
];

export default function HomePage() {
  return (
    <div className="bg-gradient-to-b from-white via-slate-50 to-white dark:from-surface dark:via-surface/90 dark:to-surface">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-gradient opacity-90" />
        <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-4 py-16 md:flex-row md:items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 md:w-1/2">
            <p className="text-sm font-semibold text-primary">Premium Coaching • Shaping Future Toppers</p>
            <h1 className="text-4xl font-bold leading-tight text-slate-900 dark:text-white md:text-5xl">
              QA Quantum Institute
              <span className="block text-2xl font-semibold text-primary md:text-3xl">Shaping Future Toppers</span>
            </h1>
            <p className="text-lg text-slate-700 dark:text-slate-300">
              Elite mentors, rigorous testing, and data-driven insights for IIT-JEE, NEET, MHT-CET, Boards, and Olympiads.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/admission"
                className="rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:scale-[1.02] hover:shadow-glass"
              >
                Apply Now
              </Link>
              <a
                href="/brochure.pdf"
                className="rounded-full border border-primary px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary/10"
              >
                Download Brochure
              </a>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="md:w-1/2"
          >
            <div className="glass rounded-2xl border border-white/30 bg-white/30 p-6 shadow-glass dark:bg-white/5">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Our Programs</p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {courses.map((course) => (
                  <div
                    key={course}
                    className="rounded-xl border border-white/40 bg-white/60 px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-glass dark:bg-surface/70 dark:text-slate-100"
                  >
                    {course}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="section-title">Why Choose QA Quantum?</h2>
          <Link to="/courses" className="text-sm font-semibold text-primary flex items-center gap-1">
            Explore Courses <ArrowRight size={16} />
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-surface">
              <div className="mb-3 inline-flex rounded-full bg-primary/10 p-3 text-primary">{item.icon}</div>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-900 py-14 text-white dark:bg-slate-900/90">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="section-title text-white">Top Results</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              { label: 'IIT-JEE Selections', value: '450+' },
              { label: 'NEET > 650 scores', value: '320+' },
              { label: 'State Toppers', value: '50+' }
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-white/10 p-5 shadow-glass">
                <p className="text-3xl font-bold text-secondary">{stat.value}</p>
                <p className="text-sm text-slate-200">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="section-title">Testimonials</h2>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {testimonials.map((t) => (
            <div key={t.name} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700 dark:bg-surface">
              <p className="text-sm text-slate-500">{t.result}</p>
              <p className="mt-2 text-lg font-semibold text-slate-900 dark:text-white">{t.name}</p>
              <p className="text-sm text-slate-600 dark:text-slate-300">“{t.quote}”</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
