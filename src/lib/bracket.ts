// Single-elimination bracket logic. Pure functions, no React — kept import-free so
// `node scripts/check-bracket.mjs` can run it directly.

export type Score = [number, number] | null;
/** results[round][match] — missing/null means not played yet. */
export type Results = Score[][];
export type Match<T> = { a: T | null; b: T | null; score: Score; winner: T | null };

/** seeds.length must be a power of two; null = empty slot (TBD). */
export function buildBracket<T>(seeds: (T | null)[], results: Results): Match<T>[][] {
  const rounds: Match<T>[][] = [];
  let entrants = seeds;
  for (let r = 0; entrants.length > 1; r++) {
    const round: Match<T>[] = [];
    for (let i = 0; i < entrants.length; i += 2) {
      const a = entrants[i];
      const b = entrants[i + 1];
      const score = a && b ? (results[r]?.[i / 2] ?? null) : null;
      const winner = score && score[0] !== score[1] ? (score[0] > score[1] ? a : b) : null;
      round.push({ a, b, score, winner });
    }
    rounds.push(round);
    entrants = round.map((m) => m.winner);
  }
  return rounds;
}

/** Sets one result and clears every later match the old winner fed into. */
export function setResult(results: Results, round: number, match: number, score: Score): Results {
  const next = results.map((r) => [...r]);
  (next[round] ??= [])[match] = score;
  for (let r = round + 1, m = match >> 1; r < next.length; r++, m >>= 1) {
    if (next[r]) next[r][m] = null;
  }
  return next;
}

export function roundName(matches: number) {
  return matches === 1 ? "Final" : matches === 2 ? "Semi-finals" : matches === 4 ? "Quarter-finals" : `Round of ${matches * 2}`;
}
