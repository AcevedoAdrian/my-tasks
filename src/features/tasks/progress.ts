export interface Progress {
  completed: number;
  total: number;
  /** A whole number, rounded down: it only reaches 100 when nothing is pending. */
  percent: number;
}

/** `null` when there are no tasks. */
export function progress(pending: number, completed: number): Progress | null {
  const total = pending + completed;
  if (total === 0) return null;
  // Multiplying first keeps it exact: (29 / 100) * 100 is 28.999…
  return { completed, total, percent: Math.floor((completed * 100) / total) };
}
