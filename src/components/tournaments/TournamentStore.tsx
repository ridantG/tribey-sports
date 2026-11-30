"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildBracket, roundName, setResult, type Score } from "@/lib/bracket";
import { groupLetter, groupMatches, groupSeeds, matchday, standings, type Row } from "@/lib/groups";
import { groupKey, matchKey, playerRecords, type Fixture } from "@/lib/stats";
import { seeds, type Team, type Tournament } from "@/lib/tournament-data";

type Data = Pick<Tournament, "teams" | "groupResults" | "results" | "matchStats" | "announcements" | "myPlayerId">;

const pick = ({ teams, groupResults, results, matchStats, announcements, myPlayerId }: Tournament): Data => ({
  teams,
  groupResults,
  results,
  matchStats,
  announcements,
  myPlayerId,
});

/** A fixture with its schedule slot. `group` is set for group-stage matches. */
export type Slot = Fixture & { when: string; pitch: number; group?: number };
export type Group = { letter: string; teams: Team[]; table: Row<Team>[]; complete: boolean };

const dayOf = (when: string) => when.split(" • ")[0];

function useStoreValue(base: Tournament) {
  // ponytail: localStorage stands in for Supabase so registration → organiser → player stats
  // flows work across pages. Swap `update` for Supabase writes (and the load for a query) later.
  const storageKey = `tribey:tournament:v3:${base.id}`;
  const [data, setData] = useState(() => pick(base));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Read after mount so server HTML and first client render match.
    const load = () => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) setData(JSON.parse(saved));
      } catch {
        localStorage.removeItem(storageKey); // corrupt entry — fall back to mock data
      }
      setLoaded(true);
    };
    load();
  }, [storageKey]);

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, loaded, storageKey]);

  return useMemo(() => {
    const t: Tournament = { ...base, ...data };
    const byId = new Map(t.teams.map((x) => [x.id, x]));

    const groupFixtures = (t.groups ?? []).map((ids, g) => {
      const teams = ids.flatMap((id) => byId.get(id) ?? []);
      return { teams, matches: groupMatches(teams, t.groupResults[g] ?? []) };
    });
    const groups: Group[] = groupFixtures.map(({ teams, matches }, g) => ({
      letter: groupLetter(g),
      teams,
      table: standings(teams, matches),
      complete: matches.every((m) => m.score),
    }));
    const rounds = buildBracket(
      t.groups ? groupSeeds(groups.map((x) => x.table), groups.map((x) => x.complete)) : seeds(t.slots, t.teams),
      t.results,
    );

    // Every fixture in schedule order: group matchdays first, then knockout rounds.
    let n = 0;
    const pitch = () => (n++ % t.pitches) + 1;
    const matchdays = Math.max(0, ...groupFixtures.map((g) => matchday(g.teams.length, g.matches.length - 1) + 1));
    const slots: Slot[] = [
      ...Array.from({ length: matchdays }, (_, day) =>
        groupFixtures.flatMap(({ teams, matches }, g) =>
          matches.flatMap((m, f) =>
            matchday(teams.length, f) === day
              ? [{ key: groupKey(g, f), stage: `Group ${groupLetter(g)}`, m, group: g, when: t.groupTimes?.[day] ?? "", pitch: pitch() }]
              : [],
          ),
        ),
      ).flat(),
      ...rounds.flatMap((round, r) =>
        round.map((m, i) => ({ key: matchKey(r, i), stage: roundName(round.length), m, when: t.roundTimes[r] ?? "", pitch: pitch() })),
      ),
    ];

    const records = playerRecords(t.teams, slots, t.matchStats, t.stats.map((s) => s.key));
    const myTeam = t.teams.find((x) => x.players.some((p) => p.id === t.myPlayerId));
    // First match that is ready to play; "today" is everything scheduled on its day.
    const next = slots.find((s) => s.m.a && s.m.b && !s.m.score);
    const today = next ? slots.filter((s) => dayOf(s.when) === dayOf(next.when)) : [];
    // Once a knockout result exists, group results are final (they decide the bracket).
    const groupsLocked = t.results.flat().some(Boolean);

    return {
      t,
      groups,
      rounds,
      slots,
      today,
      next,
      records,
      myTeam,
      groupsLocked,
      champion: rounds.at(-1)?.[0].winner ?? null,
      me: myTeam?.players.find((p) => p.id === t.myPlayerId),
      update: (fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })),
      saveScore: (key: string, score: Score) =>
        setData((d) => {
          const g = /^g(\d+)-(\d+)$/.exec(key);
          if (g) {
            const groupResults = d.groupResults.map((r) => [...r]);
            (groupResults[+g[1]] ??= [])[+g[2]] = score;
            return { ...d, groupResults };
          }
          const [r, i] = key.split("-").map(Number);
          return { ...d, results: setResult(d.results, r, i, score) };
        }),
      reset: () => setData(pick(base)),
    };
  }, [base, data]);
}

type Store = ReturnType<typeof useStoreValue>;
const Ctx = createContext<Store | null>(null);

export function TournamentProvider({ tournament, children }: { tournament: Tournament; children: ReactNode }) {
  return <Ctx.Provider value={useStoreValue(tournament)}>{children}</Ctx.Provider>;
}

export function useTournament() {
  const store = useContext(Ctx);
  if (!store) throw new Error("useTournament must be used inside <TournamentProvider>");
  return store;
}
