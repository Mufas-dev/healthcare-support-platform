import { useState } from 'react';
import SupportForm from '../components/SupportForm';
import SmartSummaryPanel from '../components/SmartSummaryPanel';

export default function LandingPage() {
  const [liveSummary, setLiveSummary] = useState<{
    text: string | null;
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
  }>({ text: null, priority: 'LOW' });

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-1 sm:px-2">
      <header className="mb-8 w-full text-center sm:mb-10">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
          Intake &amp; coordination
        </p>
        <h1 className="text-balance text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
          Healthcare Support Platform
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-400 sm:text-base">
          Connecting patients with volunteers
        </p>
      </header>

      <div className="w-full rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-900/75 dark:shadow-black/40 sm:p-8 sm:rounded-3xl">
        <SupportForm
          onSummaryReceived={({ summary, priority }) =>
            setLiveSummary({ text: summary, priority })
          }
        />
      </div>

      <div className="mt-10 w-full max-w-2xl">
        <SmartSummaryPanel
          contextSummary={liveSummary.text}
          contextPriority={liveSummary.priority}
        />
      </div>
    </div>
  );
}
