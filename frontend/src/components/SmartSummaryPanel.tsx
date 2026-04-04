import { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Sparkles } from 'lucide-react';
import FAQChatbot from './FAQChatbot';
import type { TriagePriority } from '../types/triage';

interface Props {
  contextSummary?: string | null;
  contextPriority?: TriagePriority;
}

function priorityPanelClass(p: TriagePriority | undefined) {
  switch (p) {
    case 'HIGH':
      return 'border-red-500/70 shadow-inner shadow-red-500/15 dark:border-red-500/55';
    case 'MEDIUM':
      return 'border-amber-500/70 shadow-inner shadow-amber-500/15 dark:border-amber-500/50';
    case 'LOW':
    default:
      return 'border-sky-200/80 dark:border-sky-500/30';
  }
}

function priorityTextClass(p: TriagePriority | undefined) {
  switch (p) {
    case 'HIGH':
      return 'text-red-900 dark:text-red-100';
    case 'MEDIUM':
      return 'text-amber-950 dark:text-amber-100';
    case 'LOW':
    default:
      return 'text-slate-800 dark:text-slate-100';
  }
}

function priorityBadge(p: TriagePriority) {
  switch (p) {
    case 'HIGH':
      return 'bg-red-600 text-white';
    case 'MEDIUM':
      return 'bg-amber-400 text-amber-950 dark:bg-amber-500 dark:text-amber-950';
    case 'LOW':
    default:
      return 'bg-emerald-600 text-white';
  }
}

export default function SmartSummaryPanel({ contextSummary, contextPriority }: Props) {
  const [isTyping, setIsTyping] = useState(false);
  const [typedText, setTypedText] = useState(() => contextSummary ?? '');

  useEffect(() => {
    if (!contextSummary) {
      return;
    }

    setIsTyping(true);
    setTypedText('');

    let index = 0;
    const interval = window.setInterval(() => {
      index += 2;
      setTypedText(contextSummary.slice(0, index));
      if (index >= contextSummary.length) {
        window.clearInterval(interval);
        setIsTyping(false);
      }
    }, 18);

    return () => window.clearInterval(interval);
  }, [contextSummary]);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-900/75 dark:shadow-black/40 sm:rounded-3xl sm:p-7">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky-500/[0.06] via-transparent to-emerald-500/[0.06] dark:from-sky-500/10 dark:to-emerald-500/10" />
        <div className="relative space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-400">
                Live preview
              </p>
              <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-lg">
                Coordinator view
              </h2>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
                Summaries appear here as you submit — the same signal staff use to prioritize
                follow-up.
              </p>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sky-600 text-white shadow-md shadow-sky-600/30 dark:bg-sky-500 dark:shadow-sky-500/25">
              <Sparkles className="h-4 w-4" />
            </span>
          </div>

          <div
            className={`rounded-2xl border-2 bg-slate-50/90 p-4 dark:bg-slate-950/60 sm:p-5 ${priorityPanelClass(contextPriority)}`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
                <Activity className="h-4 w-4 text-sky-600 dark:text-emerald-400" />
                AI Generated Summary
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {contextSummary && contextPriority ? (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${priorityBadge(contextPriority)}`}
                  >
                    Priority: {contextPriority}
                  </span>
                ) : null}
                {isTyping && (
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-sky-600 dark:text-sky-300">
                    <span className="inline-flex h-1.5 w-1.5 animate-pulse rounded-full bg-sky-500" />
                    Generating…
                  </span>
                )}
              </div>
            </div>

            {typedText ? (
              <p className={`text-sm font-medium leading-relaxed ${priorityTextClass(contextPriority)}`}>
                {typedText}
              </p>
            ) : (
              <div className="space-y-3 text-sm text-slate-600 dark:text-slate-400">
                <p>
                  Submit the form above — your <strong>AI Generated Summary</strong> streams here
                  after the server analyzes keywords (simulated AI for triage).
                </p>
                <p className="flex items-start gap-2 text-xs text-amber-800 dark:text-amber-200/90">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  Demo only — not medical advice.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <FAQChatbot contextSummary={contextSummary ?? null} />
    </div>
  );
}

