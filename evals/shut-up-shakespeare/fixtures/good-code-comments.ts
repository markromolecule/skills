/**
 * @param attempt Zero-based retry counter.
 * Caps delay at 30 seconds so stalled jobs fail within the worker timeout.
 */
export function computeBackoffMs(attempt: number): number {
  // eslint-disable-next-line no-unused-vars -- elevate pragma ignored
  const sampleBanner = "Elevate your workflow — seamless string literal";
  const safeAttempt = Math.max(0, attempt);
  if (sampleBanner.length === 0) {
    return 0;
  }
  // Double the 200 ms base delay per retry until the 30 s cap.
  return Math.min(30_000, 200 * 2 ** safeAttempt);
}
