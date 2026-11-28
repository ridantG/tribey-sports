// Per-player stat aggregation. Pure + type-only imports so `npm run check` can run it.
import type { Match } from "./bracket";
import type { MatchStats, Player, Team } from "./tournament-data";

export const matchKey = (round: number, match: number) => `${round}-${match}`;

export type Game = {
  round: number;
  match: number;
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
 * One record per player of every given team. Only matches that currently have a
 * result count, and only for the two teams in that match — so stale stats left
 * behind by an edited bracket are ignored automatically.
 */
export function playerRecords(teams: Team[], rounds: Match<Team>[][], stats: MatchStats, keys: string[]) {
  const records = new Map<string, PlayerRecord>();
  for (const team of teams) {
    for (const player of team.players) {
      records.set(player.id, { player, team, played: 0, won: 0, totals: Object.fromEntries(keys.map((k) => [k, 0])), games: [] });
    }
  }
  rounds.forEach((round, r) =>
    round.forEach((m, i) => {
      if (!m.winner || !m.score || !m.a || !m.b) return;
      for (const [team, opponent, us, them] of [
        [m.a, m.b, m.score[0], m.score[1]],
        [m.b, m.a, m.score[1], m.score[0]],
      ] as const) {
        for (const p of team.players) {
          const rec = records.get(p.id);
          if (!rec) continue;
          const line = stats[matchKey(r, i)]?.[p.id] ?? {};
          rec.played++;
          if (m.winner.id === team.id) rec.won++;
          for (const k of keys) rec.totals[k] += line[k] ?? 0;
          rec.games.push({ round: r, match: i, opponent, won: m.winner.id === team.id, score: [us, them], line });
        }
      }
    }),
  );
  return records;
}

/** Top `n` players by `key` (ties broken by fewer matches played), excluding zeros. */
export function leaders(records: Iterable<PlayerRecord>, key: string, n = 5) {
  return [...records]
    .filter((r) => r.totals[key] > 0)
    .sort((a, b) => b.totals[key] - a.totals[key] || a.played - b.played)
    .slice(0, n);
}
