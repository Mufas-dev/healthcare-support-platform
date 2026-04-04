import axios from 'axios';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Activity, Clock3, Filter, Mail, Phone } from 'lucide-react';
import type { Role } from '../components/SupportForm';
import { API_BASE } from '../config/api';
import { sortByPriorityThenDate, type TriagePriority } from '../types/triage';

interface RequestEntry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  message: string;
  summary?: string;
  priority?: TriagePriority;
  createdAt: string;
}

type FilterRole = 'all' | Role;

const FALLBACK_ID_PREFIX = 'fallback-';

/** Shown when the API errors or returns no rows so the dashboard is never empty or stuck. */
const FALLBACK_REQUESTS: RequestEntry[] = sortByPriorityThenDate([
  {
    id: `${FALLBACK_ID_PREFIX}john-doe`,
    name: 'John Doe',
    email: 'john@email.com',
    phone: '+91 98765 41101',
    role: 'patient',
    message: 'I need help with fever',
    summary: 'Patient reports health symptoms and may need medical guidance.',
    priority: 'MEDIUM',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: `${FALLBACK_ID_PREFIX}jane-smith`,
    name: 'Jane Smith',
    email: 'jane.smith@email.com',
    phone: '+91 98765 41102',
    role: 'volunteer',
    message: 'I want to volunteer for weekend check-in calls for elderly patients in my area.',
    summary: 'Volunteer is offering help and support.',
    priority: 'LOW',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: `${FALLBACK_ID_PREFIX}community-group`,
    name: 'Community Care Group',
    email: 'contact@communitycare.example.org',
    phone: '',
    role: 'volunteer',
    message: 'We can organize medicine pickup in the downtown area for patients who cannot travel.',
    summary: 'General support request submitted.',
    priority: 'LOW',
    createdAt: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
]);

function isFallbackEntry(entry: RequestEntry) {
  return entry.id.startsWith(FALLBACK_ID_PREFIX);
}

function fallbackForFilter(role: FilterRole): RequestEntry[] {
  if (role === 'all') return FALLBACK_REQUESTS;
  return FALLBACK_REQUESTS.filter((r) => r.role === role);
}

/** Legacy rows may lack `priority`; infer from message for badge + sort. */
function entryPriority(e: RequestEntry): TriagePriority {
  if (e.priority === 'HIGH' || e.priority === 'MEDIUM' || e.priority === 'LOW') {
    return e.priority;
  }
  const m = e.message || '';
  if (/\b(emergency|urgent)\b/i.test(m)) return 'HIGH';
  if (/\b(fever|pain)\b/i.test(m)) return 'MEDIUM';
  return 'LOW';
}

function priorityBadgeClass(p: TriagePriority) {
  switch (p) {
    case 'HIGH':
      return 'bg-red-500/25 text-red-200 ring-1 ring-red-400/50';
    case 'MEDIUM':
      return 'bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/45';
    case 'LOW':
    default:
      return 'bg-emerald-500/15 text-emerald-200 ring-1 ring-emerald-400/35';
  }
}

export default function DashboardPage() {
  const [requests, setRequests] = useState<RequestEntry[]>([]);
  const [filterRole, setFilterRole] = useState<FilterRole>('all');
  /** true until the latest in-flight /api/requests call finishes (success or error). */
  const [loading, setLoading] = useState(true);
  const [showingSampleData, setShowingSampleData] = useState(false);

  /** Ignores stale responses when the user changes filter or refreshes before a prior fetch completes. */
  const fetchGenerationRef = useRef(0);

  /**
   * Must be stable per filterRole only. A non-memoized fetchData changes every render, so
   * useEffect([fetchData]) would re-run forever and keep setLoading(true) — skeleton never stops.
   *
   * Loading: set true when a fetch starts; set false only in finally, and only for the newest fetch.
   */
  const fetchData = useCallback(
    async (role: FilterRole = filterRole) => {
      const params = role === 'all' ? {} : { role };
      const url = `${API_BASE}/api/requests`;
      const generation = ++fetchGenerationRef.current;

      console.log('[Dashboard] fetching requests', { url, params, apiBase: API_BASE });

      setLoading(true);

      try {
        const { data } = await axios.get<RequestEntry[]>(url, { params });
        if (generation !== fetchGenerationRef.current) return;

        const list = Array.isArray(data) ? data : [];
        console.log('[Dashboard] response OK', {
          count: list.length,
          sample: list[0],
        });
        if (list.length > 0) {
          setRequests(sortByPriorityThenDate(list));
          setShowingSampleData(false);
        } else {
          const demo = sortByPriorityThenDate(fallbackForFilter(role));
          setRequests(demo);
          setShowingSampleData(true);
          console.warn('[Dashboard] empty response — showing sample submissions');
        }
      } catch (error) {
        if (generation !== fetchGenerationRef.current) return;

        console.error('[Dashboard] fetch failed', error);
        if (axios.isAxiosError(error)) {
          console.error('[Dashboard] axios details', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
          });
        }
        const demo = sortByPriorityThenDate(fallbackForFilter(role));
        setRequests(demo);
        setShowingSampleData(true);
        console.warn('[Dashboard] API error — showing sample submissions');
      } finally {
        if (generation === fetchGenerationRef.current) {
          setLoading(false);
        }
      }
    },
    [filterRole],
  );

  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // When a new request is created anywhere in the app, refresh
  // the current list so the dashboard stays in sync.
  useEffect(() => {
    const handleCreated = (event: Event) => {
      const custom = event as CustomEvent<RequestEntry>;
      const created = custom.detail;

      // If a role filter is active, ignore entries that don't match.
      if (filterRole !== 'all' && created.role !== filterRole) {
        return;
      }

      setRequests((prev) => {
        if (prev.some((r) => r.id === created.id)) {
          return prev;
        }
        const withoutDemo = prev.filter((r) => !isFallbackEntry(r));
        return sortByPriorityThenDate([created, ...withoutDemo]);
      });
      setShowingSampleData(false);
    };

    window.addEventListener('mh-request-created', handleCreated as EventListener);
    return () => {
      window.removeEventListener('mh-request-created', handleCreated as EventListener);
    };
  }, [filterRole]);

  return (
    <div className="space-y-6 lg:space-y-7">
      <section className="glass-panel card-hover rounded-3xl p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/90">
              Coordination view
            </p>
            <h1 className="mt-1 text-balance text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl lg:text-3xl">
              Live intake dashboard
            </h1>
            <p className="mt-2 max-w-xl text-xs text-slate-300 sm:text-sm">
              Quickly scan who needs support, who is volunteering, and what kind of help is being
              requested. <strong className="text-slate-200">HIGH</strong> priority (urgent/emergency)
              appears first, then <strong className="text-slate-200">MEDIUM</strong>, then{' '}
              <strong className="text-slate-200">LOW</strong>, newest first within each band.
            </p>
            {showingSampleData && (
              <p
                className="mt-3 max-w-xl rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] leading-relaxed text-amber-100 sm:text-xs"
                role="status"
              >
                Showing <strong>sample submissions</strong> — the API returned no data or could not
                be reached. Submit a real request from the home page after the backend is running to
                replace these rows.
              </p>
            )}
          </div>
          <div className="flex flex-col items-end gap-2 text-xs text-slate-300">
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1">
              <Activity className="h-3.5 w-3.5 text-emerald-300" />
              <span>{requests.length} total submissions</span>
            </div>
            <button
              type="button"
              onClick={() => fetchData()}
              className="btn-outline inline-flex items-center gap-1 text-[11px] transition-transform duration-200 hover:-translate-y-0.5"
            >
              Refresh data
            </button>
          </div>
        </div>
      </section>

      <section className="glass-panel rounded-3xl p-3 sm:p-5 lg:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
            <Filter className="h-3.5 w-3.5 text-sky-400" />
            <span>Filter by role</span>
          </div>
          <div className="inline-flex gap-1 rounded-full border border-slate-700/70 bg-slate-950/60 p-1 text-xs font-medium text-slate-300">
            {(['all', 'patient', 'volunteer'] as FilterRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => setFilterRole(role)}
                className={`rounded-full px-3 py-1.5 capitalize transition ${
                  filterRole === role
                    ? role === 'patient'
                      ? 'bg-sky-500 text-white shadow-sm shadow-sky-500/40'
                      : role === 'volunteer'
                      ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-500/40'
                      : 'bg-slate-100 text-slate-900'
                    : 'hover:bg-slate-800/70'
                }`}
              >
                {role === 'all' ? 'All' : role}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-950/70">
          <div className="hidden border-b border-slate-800/80 bg-slate-900/80 px-4 py-3 text-xs font-semibold text-slate-300 sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,2.5fr)_minmax(0,1.3fr)] sm:gap-4">
            <span>Person</span>
            <span>Contact</span>
            <span>Message</span>
            <span className="text-right">Created</span>
          </div>

          {loading ? (
            <div className="px-2 py-3 sm:px-4 sm:py-4" aria-busy="true" aria-label="Loading submissions">
              <div className="mb-3 flex items-center justify-between gap-2 text-xs text-slate-400">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-sky-400" />
                  Loading requests...
                </span>
                <span className="hidden sm:inline">Fetching latest submissions</span>
              </div>
              <ul className="divide-y divide-slate-800/80">
                {Array.from({ length: 5 }).map((_, i) => (
                  <li
                    key={i}
                    className="grid gap-3 px-4 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,2.5fr)_minmax(0,1.3fr)] sm:gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mh-skeleton h-8 w-8 rounded-full" />
                      <div className="space-y-2">
                        <div className="mh-skeleton h-4 w-36 rounded-lg" />
                        <div className="mh-skeleton h-3 w-24 rounded-lg" />
                      </div>
                    </div>
                    <div className="space-y-2 text-[11px] text-slate-300 sm:text-xs">
                      <div className="mh-skeleton h-3.5 w-44 rounded-lg" />
                      <div className="mh-skeleton h-3.5 w-28 rounded-lg" />
                    </div>
                    <div className="hidden sm:block">
                      <div className="mh-skeleton h-8 w-full rounded-lg" />
                    </div>
                    <div className="flex justify-end">
                      <div className="mh-skeleton h-12 w-28 rounded-xl" />
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : requests.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-slate-400 sm:text-sm">
              No entries to show for this filter. Try another filter or submit from the home page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <ul className="min-w-[640px] divide-y divide-slate-800/80 mh-animate-in">
                {requests.map((item) => (
                  <li
                    key={item.id}
                    className="group grid gap-3 px-4 py-4 text-xs text-slate-200 transition hover:bg-slate-900/70 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_minmax(0,2.5fr)_minmax(0,1.3fr)] sm:gap-4 sm:text-sm"
                  >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold uppercase text-slate-200 ring-1 ring-slate-700/80">
                      {item.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold">{item.name}</span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            item.role === 'patient'
                              ? 'bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/40'
                              : 'bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-500/40'
                          }`}
                        >
                          {item.role}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${priorityBadgeClass(entryPriority(item))}`}
                        >
                          {entryPriority(item)}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-400 sm:hidden">
                        {item.summary ?? item.message}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-300 sm:text-xs">
                    <div className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-slate-400" />
                      <span className="truncate">{item.email}</span>
                    </div>
                    {item.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                        <span>{item.phone}</span>
                      </div>
                    )}
                  </div>

                  <div className="hidden text-xs text-slate-200 sm:block">
                    {item.summary ? (
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wide text-sky-300/90">
                            AI Generated Summary
                          </p>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${priorityBadgeClass(entryPriority(item))}`}
                          >
                            Priority: {entryPriority(item)}
                          </span>
                        </div>
                        <p
                          className={`line-clamp-3 whitespace-pre-line leading-relaxed ${
                            entryPriority(item) === 'HIGH'
                              ? 'font-semibold text-red-200'
                              : entryPriority(item) === 'MEDIUM'
                                ? 'text-amber-100'
                                : 'text-slate-200'
                          }`}
                        >
                          {item.summary}
                        </p>
                        <p className="line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                          Full message: {item.message}
                        </p>
                      </div>
                    ) : (
                      <p className="line-clamp-2 leading-relaxed text-slate-200">{item.message}</p>
                    )}
                  </div>

                  <div className="flex items-start justify-end text-right text-[11px] text-slate-400 sm:text-xs">
                    <div className="inline-flex flex-col items-end gap-1 rounded-xl bg-slate-900/70 px-2.5 py-1.5 text-[11px] text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3.5 w-3.5 text-slate-400" />
                        {new Date(item.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

