// Per-player stat aggregation. Pure + type-only imports so `npm run check` can run it.
import type { Match } from "./bracket";
import type { MatchStats, Player, Team } from "./tournament-data";

/** Knockout match key; group matches use `g{group}-{fixture}`. */
export const matchKey = (round: number, match: number) => `${round}-${match}`;
export const groupKey = (group: number, fixture: number) => `g${group}-${fixture}`;

/** Any played-or-not match with its stats key and a display label ("Group A", "Semi-finals"). */
export type Fixture = { key: string; stage: string; m: Match<Team> };

export type Game = {
  key: string;
  stage: string;
  opponent: Team;
  won: boolean;
  score: [us: number, them: number];
  line: Record<string, number>;
};

export type PlayerRecord = {
  player: Player;
  team: Team;
  played: number;
  won: number;
  totals: Record<string, number>;
  games: Game[];
};

/**
 * One record per player of every given team. Only fixtures that currently have a
 * score count, and only for the two teams in them — so stale stats left behind
 * by an edited result are ignored automatically.
 */
export function playerRecords(teams: Team[], fixtures: Fixture[], stats: MatchStats, keys: string[]) {
  const records = new Map<string, PlayerRecord>();
  for (const team of teams) {
    for (const player of team.players) {
      records.set(player.id, { player, team, played: 0, won: 0, totals: Object.fromEntries(keys.map((k) => [k, 0])), games: [] });
    }
  }
  for (const { key, stage, m } of fixtures) {
    if (!m.score || !m.a || !m.b) continue;
    for (const [team, opponent, us, them] of [
      [m.a, m.b, m.score[0], m.score[1]],
      [m.b, m.a, m.score[1], m.score[0]],
    ] as const) {
      const won = m.winner?.id === team.id;
      for (const p of team.players) {
        const rec = records.get(p.id);
        if (!rec) continue;
        const line = stats[key]?.[p.id] ?? {};
        rec.played++;
        if (won) rec.won++;
        for (const k of keys) rec.totals[k] += line[k] ?? 0;
        rec.games.push({ key, stage, opponent, won, score: [us, them], line });
      }
    }
  }
  return records;
}

/** Top `n` players by `key` (ties broken by fewer matches played), excluding zeros. */
export function leaders(records: Iterable<PlayerRecord>, key: string, n = 5) {
  return [...records]
    .filter((r) => r.totals[key] > 0)
    .sort((a, b) => b.totals[key] - a.totals[key] || a.played - b.played)
    .slice(0, n);
}
