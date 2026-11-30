// Walkovers and disqualifications. Pure — `npm run check` runs it.
import { buildBracket, type Results, type Score } from "./bracket.ts";
import { roundRobin } from "./groups.ts";

type Id = { id: string };

/** Score for a forfeit: the absent side gets 0, the other `pts`. */
export const forfeitScore = (absent: 0 | 1, pts: number): [number, number] => (absent ? [pts, 0] : [0, pts]);

/** The side (0/1) that forfeits because exactly one of two known teams is out. */
function outSide(a: Id | null, b: Id | null, out: Set<string>): 0 | 1 | null {
  if (!a || !b) return null; // opponent not decided yet — award once it is
  const [A, B] = [out.has(a.id), out.has(b.id)];
  return A === B ? null : A ? 0 : 1; // ponytail: both out → tie stays unplayed
}

/** Group results with every unplayed fixture against a disqualified team awarded to the opponent. */
export function groupForfeits<T extends Id>(teams: T[], results: Score[], out: Set<string>, pts: number) {
  const auto: number[] = [];
  const next = roundRobin(teams.length).map(([i, j], f): Score => {
    const side = results[f] ? null : outSide(teams[i], teams[j], out);
    if (side === null) return results[f] ?? null;
    auto.push(f);
    return forfeitScore(side, pts);
  });
  return { results: next, auto };
}

/**
 * Knockout results with unplayed ties against a disqualified team awarded to the opponent.
 * Repeats until stable, so a team that advances on a forfeit has its next tie resolved
 * as soon as that opponent is known.
 */
export function bracketForfeits<T extends Id>(seeds: (T | null)[], results: Results, out: Set<string>, pts: number) {
  const next = results.map((r) => [...r]);
  const auto: [round: number, match: number][] = [];
  for (;;) {
    const rounds = buildBracket(seeds, next);
    const hit = rounds
      .flatMap((round, r) => round.map((m, i) => ({ m, r, i })))
      .find(({ m }) => !m.score && outSide(m.a, m.b, out) !== null);
    if (!hit) return { rounds, results: next, auto };
    (next[hit.r] ??= [])[hit.i] = forfeitScore(outSide(hit.m.a, hit.m.b, out)!, pts);
    auto.push([hit.r, hit.i]);
  }
}
