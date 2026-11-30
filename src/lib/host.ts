// Host-wizard maths. Pure, no imports — `npm run check` runs it.

export type Format = "knockout" | "groups" | "league";

const pow2 = (n: number) => n >= 2 && (n & (n - 1)) === 0;

/** Why `n` squads can't run in `format`, or null if they can. Groups are groups of 4, top 2 advance. */
export function formatError(format: Format, n: number): string | null {
  if (format === "knockout") return pow2(n) && n >= 4 ? null : "Knockout needs 4, 8, 16, 32 or 64 squads.";
  if (format === "groups") return pow2(n) && n >= 8 ? null : "Groups of 4 need 8, 16, 32 or 64 squads.";
  return n >= 3 && n <= 20 ? null : "A round-robin league needs 3–20 squads.";
}

export function matchCount(format: Format, n: number) {
  if (format === "knockout") return n - 1;
  if (format === "league") return (n * (n - 1)) / 2;
  return (n / 4) * 6 + (n / 2 - 1); // 6 matches per group of 4, then a knockout of n/2
}

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** Pitch time needed vs available across the event's play windows (minutes). */
export function capacity(o: { matches: number; pitches: number; matchMins: number; bufferMins: number; start: string; end: string; from: string; to: string }) {
  const days = Math.round((Date.parse(o.end) - Date.parse(o.start)) / 864e5) + 1;
  const daily = minutes(o.to) - minutes(o.from);
  const available = days > 0 && daily > 0 ? days * daily : 0;
  const needed = Math.ceil(o.matches / Math.max(1, o.pitches)) * (o.matchMins + o.bufferMins);
  return { days: Math.max(0, days), needed, available, fits: available > 0 && needed <= available };
}

/** Podium payout: 60 / 30 / 10 of the prize pool, rounded to the rupee. */
export const payouts = (prize: number) => [0.6, 0.3, 0.1].map((x) => Math.round(prize * x));
