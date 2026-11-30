// Schedule-time helpers for "Mon, Nov 30 • 7:00 PM" strings. Pure — `npm run check` runs it.

/** Minutes since midnight of the time part, or null if there is none. */
export function minutesOf(when: string): number | null {
  const m = /(\d{1,2}):(\d{2})\s*(AM|PM)/i.exec(when);
  if (!m) return null;
  const h = (+m[1] % 12) + (m[3].toUpperCase() === "PM" ? 12 : 0);
  return h * 60 + +m[2];
}

export function formatTime(minutes: number) {
  // ponytail: wraps past midnight instead of rolling the date — matchdays end well before then.
  const t = ((minutes % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  return `${h % 12 || 12}:${String(t % 60).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** Same schedule string with its time moved by `delta` minutes. */
export function shiftWhen(when: string, delta: number) {
  const start = minutesOf(when);
  if (start === null || !delta) return when;
  return when.replace(/\d{1,2}:\d{2}\s*(AM|PM)/i, formatTime(start + delta));
}

export const dayOf = (when: string) => when.split(" • ")[0];
