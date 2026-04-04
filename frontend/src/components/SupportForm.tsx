import axios from 'axios';
import { CheckCircle2, Loader2, Mail, Phone, Sparkles, User } from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import toast from 'react-hot-toast';

export type Role = 'patient' | 'volunteer';

export interface SupportRequestPayload {
  name: string;
  email: string;
  phone?: string;
  role: Role;
  message: string;
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

interface ApiResponse {
  entry: {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: Role;
    message: string;
    summary?: string;
    createdAt: string;
  };
  summary: string;
}

interface Props {
  onSummaryReceived?: (summary: string) => void;
}

export default function SupportForm({ onSummaryReceived }: Props) {
  const [form, setForm] = useState<SupportRequestPayload>({
    name: '',
    email: '',
    phone: '',
    role: 'patient',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmission, setLastSubmission] = useState<ApiResponse['entry'] | null>(null);
  const [lastSummaryText, setLastSummaryText] = useState<string | null>(null);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in name, email and your message.');
      return;
    }

    try {
      setSubmitting(true);
      const { data } = await axios.post<ApiResponse>(`${API_BASE}/api/requests`, form);
      toast.success('Support request captured');
      setLastSubmission(data.entry);
      setLastSummaryText(data.summary);
      if (onSummaryReceived) {
        onSummaryReceived(data.summary);
      }
      window.dispatchEvent(
        new CustomEvent('mh-request-created', {
          detail: data.entry,
        }),
      );
      setForm((prev) => ({
        ...prev,
        message: '',
      }));
    } catch (error) {
      console.error(error);
      toast.error('Unable to submit right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const isPrioritySummary = lastSummaryText?.includes('PRIORITY') ?? false;

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-1 border-b border-slate-200 pb-6 text-center dark:border-slate-700/80 sm:flex-row sm:items-end sm:justify-between sm:text-left">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50 sm:text-xl">
            Submit a request
          </h2>
          <p className="mt-1.5 max-w-md text-sm text-slate-600 dark:text-slate-400">
            We route your details to coordinators. Fields marked with * are required.
          </p>
        </div>
        <span className="shrink-0 self-center rounded-full bg-emerald-500/10 px-3 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300 dark:ring-emerald-400/40 sm:self-auto">
          Typical reply within 24h (demo)
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-5">
          <div className="space-y-2 sm:col-span-1">
            <label
              htmlFor="support-name"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <User className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
              Full name <span className="text-red-500 dark:text-red-400">*</span>
            </label>
            <input
              id="support-name"
              name="name"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
              placeholder="e.g. Priya Sharma"
              className="input-mh"
            />
          </div>

          <div className="space-y-2 sm:col-span-1">
            <label
              htmlFor="support-email"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <Mail className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
              Email <span className="text-red-500 dark:text-red-400">*</span>
            </label>
            <input
              id="support-email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              autoComplete="email"
              placeholder="name@example.com"
              className="input-mh"
            />
          </div>

          <div className="space-y-2 sm:col-span-1">
            <label
              htmlFor="support-phone"
              className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              <Phone className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" aria-hidden />
              Phone <span className="font-normal text-slate-500 dark:text-slate-500">(optional)</span>
            </label>
            <input
              id="support-phone"
              name="phone"
              type="tel"
              value={form.phone}
              onChange={handleChange}
              autoComplete="tel"
              placeholder="+91 98765 43210"
              className="input-mh"
            />
          </div>

          <div className="space-y-2 sm:col-span-1">
            <label
              htmlFor="support-role"
              className="text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              I am a <span className="text-red-500 dark:text-red-400">*</span>
            </label>
            <select
              id="support-role"
              name="role"
              value={form.role}
              onChange={handleChange}
              className="input-mh cursor-pointer"
            >
              <option value="patient">Patient — I need support</option>
              <option value="volunteer">Volunteer — I can help</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="support-message"
            className="flex flex-col gap-0.5 text-xs font-medium text-slate-700 dark:text-slate-200 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              Message <span className="text-red-500 dark:text-red-400">*</span>
            </span>
            <span className="font-normal text-slate-500 dark:text-slate-500">
              Symptoms, location, or how you&apos;d like to contribute
            </span>
          </label>
          <textarea
            id="support-message"
            name="message"
            value={form.message}
            onChange={handleChange}
            rows={5}
            placeholder="Describe what you need or how you can help. For urgent situations, include words like urgent or emergency so we can prioritize."
            className="input-mh resize-none leading-relaxed"
          />
        </div>

        <div className="flex flex-col-reverse gap-4 border-t border-slate-200 pt-6 dark:border-slate-700/80 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-[11px] leading-relaxed text-slate-500 dark:text-slate-500 sm:max-w-xs sm:text-left">
            Demo only — not for medical emergencies. In production, crisis lines would be linked
            here.
          </p>
          <button type="submit" disabled={submitting} className="btn-submit">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                Submitting…
              </>
            ) : (
              <>
                Submit request
                <Sparkles className="h-4 w-4 opacity-90" aria-hidden />
              </>
            )}
          </button>
        </div>
      </form>

      {lastSubmission && lastSummaryText && (
        <div
          className="space-y-5 border-t border-slate-200 pt-8 dark:border-slate-700/80"
          aria-live="polite"
        >
          <div className="flex items-center justify-center gap-2 text-emerald-600 dark:text-emerald-400 sm:justify-start">
            <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Submission received
            </span>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-5 dark:border-slate-700/80 dark:bg-slate-950/50 sm:p-6">
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                  Name
                </dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {lastSubmission.name}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                  Email
                </dt>
                <dd className="mt-1 break-all font-medium text-slate-900 dark:text-slate-100">
                  {lastSubmission.email}
                </dd>
              </div>
              {lastSubmission.phone ? (
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                    Phone
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                    {lastSubmission.phone}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                  Role
                </dt>
                <dd className="mt-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      lastSubmission.role === 'patient'
                        ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200'
                        : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                    }`}
                  >
                    {lastSubmission.role}
                  </span>
                </dd>
              </div>
            </dl>

            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700/80 dark:bg-slate-900/60">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-500">
                Your message
              </dt>
              <dd className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {lastSubmission.message}
              </dd>
            </div>
          </div>

          <div
            className={`relative overflow-hidden rounded-2xl p-[1px] ${
              isPrioritySummary
                ? 'bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 shadow-lg shadow-amber-500/15'
                : 'bg-gradient-to-br from-sky-500 via-sky-400 to-emerald-500 shadow-lg shadow-sky-500/10'
            }`}
          >
            <div
              className={`rounded-[15px] p-5 sm:p-6 ${
                isPrioritySummary
                  ? 'bg-amber-50/95 dark:bg-slate-950/95'
                  : 'bg-white/95 dark:bg-slate-950/95'
              }`}
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white shadow-md dark:bg-sky-500">
                  <Sparkles className="h-4 w-4" aria-hidden />
                </span>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-sky-700 dark:text-sky-300">
                    AI Generated Summary
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-500">
                    Same briefing your coordinator sees for faster triage
                  </p>
                </div>
              </div>
              <p
                className={`whitespace-pre-line text-sm font-medium leading-relaxed ${
                  isPrioritySummary
                    ? 'text-amber-950 dark:text-amber-100'
                    : 'text-slate-900 dark:text-slate-100'
                }`}
              >
                {lastSummaryText}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
