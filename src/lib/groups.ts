// Group-stage logic: round-robin fixtures, league tables, knockout seeding.
// Pure + type-only imports so `npm run check` can run it.
import type { Match, Score } from "./bracket";

/** Round-robin pairings (circle method) in matchday order: n / 2 matches per matchday. */
export function roundRobin(n: number): [number, number][] {
  const ids = Array.from({ length: n + (n % 2) }, (_, i) => i); // odd n: id `n` is the bye
  const out: [number, number][] = [];
  for (let r = 0; r < ids.length - 1; r++) {
    for (let i = 0; i < ids.length / 2; i++) {
      const [a, b] = [ids[i], ids[ids.length - 1 - i]];
      if (a < n && b < n) out.push([a, b]);
    }
    ids.splice(1, 0, ids.pop()!);
  }
  return out;
}

/** Matchday (0-based) of fixture `f` in a group of `n` teams. */
export const matchday = (n: number, f: number) => Math.floor(f / Math.max(1, Math.floor(n / 2)));

/** One group's fixtures; results[f] lines up with roundRobin order. Draws have no winner. */
export function groupMatches<T>(teams: T[], results: Score[]): Match<T>[] {
  return roundRobin(teams.length).map(([i, j], f) => {
    const [a, b] = [teams[i], teams[j]];
    const score = results[f] ?? null;
    return { a, b, score, winner: score && score[0] !== score[1] ? (score[0] > score[1] ? a : b) : null };
  });
}

export type Row<T> = { team: T; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number };

/** League table: 3 points a win, 1 a draw; ties on goal difference, then goals scored. */
export function standings<T>(teams: T[], matches: Match<T>[]): Row<T>[] {
  const rows = new Map(teams.map((team) => [team, { team, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }]));
  for (const { a, b, score } of matches) {
    if (!score || !a || !b) continue;
    for (const [team, us, them] of [
      [a, score[0], score[1]],
      [b, score[1], score[0]],
    ] as const) {
      const r = rows.get(team);
      if (!r) continue;
      r.p++;
      r.gf += us;
      r.ga += them;
      if (us > them) {
        r.w++;
        r.pts += 3;
      } else if (us === them) {
        r.d++;
        r.pts++;
      } else r.l++;
    }
  }
  return [...rows.values()].sort((x, y) => y.pts - x.pts || y.gf - y.ga - (x.gf - x.ga) || y.gf - x.gf);
}

/**
 * Knockout seeds from group tables (group count must be a power of two ≥ 2).
 * Winners meet the neighbouring group's runner-up — A1 v B2, C1 v D2, B1 v A2, D1 v C2 —
 * so group-mates land in opposite halves. A group's slots stay TBD until it is complete.
 */
export function groupSeeds<T>(tables: Row<T>[][], complete: boolean[]): (T | null)[] {
  const at = (g: number, pos: number) => (complete[g] ? (tables[g][pos]?.team ?? null) : null);
  const seeds: (T | null)[] = [];
  for (let g = 0; g < tables.length; g += 2) seeds.push(at(g, 0), at(g + 1, 1));
  for (let g = 0; g < tables.length; g += 2) seeds.push(at(g + 1, 0), at(g, 1));
  return seeds;
}

export const groupLetter = (g: number) => String.fromCharCode(65 + g);
