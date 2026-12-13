/** Count only visible activity, capped at the 60-second idle boundary. */
export function activeMilliseconds(
  previous: number,
  now: number,
  lastActivity: number,
  visible: boolean,
): number {
  if (!visible) return 0;
  return Math.max(0, Math.min(now, lastActivity + 60_000) - previous);
}
