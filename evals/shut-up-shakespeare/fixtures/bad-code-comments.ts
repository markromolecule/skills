/**
 * Leverage this helper to streamline retry timing — it is worth noting
 * that this function acts as a robust guard for transient faults.
 */
export function computeBackoffMs(attempt: number): number {
  const safeAttempt = Math.max(0, attempt);
  // Seamless exponential delay prevents hammering the upstream API.
  return Math.min(30_000, 200 * 2 ** safeAttempt);
}
