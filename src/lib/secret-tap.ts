/** Number of taps on the footer corner that opens the admin page. */
export const SECRET_TAP_COUNT = 7;
/** Longest pause allowed between two taps before the count starts over. */
export const SECRET_TAP_GAP_MS = 2000;

export interface TapState {
  count: number;
  last: number;
}

export const initialTapState: TapState = { count: 0, last: 0 };

export function registerTap(prev: TapState, now: number): TapState & { unlocked: boolean } {
  const continuing = prev.count > 0 && now - prev.last <= SECRET_TAP_GAP_MS;
  const count = continuing ? prev.count + 1 : 1;
  if (count >= SECRET_TAP_COUNT) return { count: 0, last: 0, unlocked: true };
  return { count, last: now, unlocked: false };
}
