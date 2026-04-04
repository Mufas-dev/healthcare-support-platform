import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { HeartHandshake, LayoutDashboard, Moon, SunMedium, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';

type Theme = 'light' | 'dark';

function AppShell() {
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'dark';
    const stored = window.localStorage.getItem('mh-theme') as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    return stored ?? (prefersDark ? 'dark' : 'light');
  });
  const location = useLocation();

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('mh-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 gradient-bg dark:bg-slate-950 dark:text-slate-50">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-3 pb-8 pt-3 sm:px-6 sm:pb-10 sm:pt-4 lg:px-8">
        <header className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/90 px-3 py-3 shadow-lg shadow-slate-900/5 backdrop-blur-xl dark:border-slate-800/70 dark:bg-slate-950/60 dark:shadow-sky-900/30 sm:mb-6 sm:gap-2 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white shadow-lg shadow-sky-500/35 transition-transform duration-200 hover:scale-[1.04] dark:bg-sky-500/90">
              <HeartHandshake className="h-5 w-5" />
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-base">
                Healthcare Support Platform
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">
                Connecting patients with volunteers
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="hidden items-center gap-1 rounded-full border border-slate-200 bg-slate-100/80 px-1 py-1 text-xs font-medium text-slate-600 shadow-sm dark:border-slate-800/80 dark:bg-slate-900/70 dark:text-slate-300 sm:flex">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm shadow-sky-500/40 dark:bg-sky-500'
                      : 'hover:bg-slate-200/80 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Users className="h-3.5 w-3.5" />
                <span>Support form</span>
              </NavLink>
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `inline-flex items-center gap-1 rounded-full px-3 py-1.5 transition ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/40 dark:bg-emerald-500'
                      : 'hover:bg-slate-200/80 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                <span>Dashboard</span>
              </NavLink>
            </nav>

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:border-sky-400 hover:text-sky-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-slate-100 dark:hover:border-sky-500 dark:hover:text-sky-300"
              aria-label="Toggle dark mode"
            >
              {theme === 'dark' ? (
                <SunMedium className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="flex-1 pt-3 sm:pt-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
            >
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="mt-10 flex flex-col items-center gap-1 text-[11px] text-slate-500 dark:text-slate-500 sm:flex-row sm:justify-between">
          <p>Concept demo for mini healthcare support – internship assignment.</p>
          <p className="flex items-center gap-1">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Built with React, Tailwind & Express
          </p>
        </footer>
      </div>

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

