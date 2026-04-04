/** AI triage band returned by the API (simulated assistant). */
export type TriagePriority = 'HIGH' | 'MEDIUM' | 'LOW';

export function sortByPriorityThenDate<T extends { priority?: TriagePriority; createdAt: string }>(
  rows: T[],
): T[] {
  const order: Record<TriagePriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
  return rows.slice().sort((a, b) => {
    const pa = order[(a.priority ?? 'LOW') as TriagePriority] ?? 2;
    const pb = order[(b.priority ?? 'LOW') as TriagePriority] ?? 2;
    if (pa !== pb) return pa - pb;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
