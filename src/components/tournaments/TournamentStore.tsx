"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { roundName, setResult, type Score } from "@/lib/bracket";
import { bracketForfeits, forfeitScore, groupForfeits } from "@/lib/forfeits";
import { groupLetter, groupMatches, groupSeeds, matchday, standings, type Row } from "@/lib/groups";
import { dayOf, formatTime, minutesOf, shiftWhen } from "@/lib/schedule";
import { groupKey, matchKey, playerRecords, type Fixture } from "@/lib/stats";
import { seeds, type Team, type Tournament } from "@/lib/tournament-data";

type Data = Pick<
  Tournament,
  "teams" | "groupResults" | "results" | "matchStats" | "announcements" | "myPlayerId" | "delayMins" | "walkovers" | "disqualified"
>;

const pick = (t: Tournament): Data => ({
  teams: t.teams,
  groupResults: t.groupResults,
  results: t.results,
  matchStats: t.matchStats,
  announcements: t.announcements,
  myPlayerId: t.myPlayerId,
  delayMins: t.delayMins,
  walkovers: t.walkovers,
  disqualified: t.disqualified,
});

/**
 * A fixture with its schedule slot. `group` is set for group/league matches, `day` is their matchday.
 * `forfeit` is the id of the team that didn't show or was disqualified.
 */
export type Slot = Fixture & { when: string; pitch: number; group?: number; day?: number; forfeit?: string; delayed?: boolean };
export type Group = { letter: string; teams: Team[]; table: Row<Team>[]; complete: boolean };

function useStoreValue(base: Tournament) {
  // ponytail: localStorage stands in for Supabase so registration → organiser → player stats
  // flows work across pages. Swap `update` for Supabase writes (and the load for a query) later.
  const storageKey = `tribey:tournament:v4:${base.id}`;
  const [data, setData] = useState(() => pick(base));
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    // Read after mount so server HTML and first client render match.
    const load = () => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) setData({ ...pick(base), ...JSON.parse(saved) });
      } catch {
        localStorage.removeItem(storageKey); // corrupt entry — fall back to mock data
      }
      setLoaded(true);
    };
    load();
  }, [storageKey, base]);

  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(data));
  }, [data, loaded, storageKey]);

  return useMemo(() => {
    const t: Tournament = { ...base, ...data };
    const byId = new Map(t.teams.map((x) => [x.id, x]));
    const out = new Set(t.disqualified);
    // Once a knockout result exists, group results are final (they decide the bracket).
    const groupsLocked = t.results.flat().some(Boolean);

    const autoKeys = new Map<string, string>(); // fixture key → disqualified team that forfeited it
    const groupFixtures = (t.groups ?? []).map((ids, g) => {
      const teams = ids.flatMap((id) => byId.get(id) ?? []);
      const { results, auto } = groupForfeits(teams, t.groupResults[g] ?? [], out, t.walkoverScore);
      const matches = groupMatches(teams, results);
      for (const f of auto) autoKeys.set(groupKey(g, f), [matches[f].a, matches[f].b].find((x) => x && out.has(x.id))!.id);
      return { teams, matches };
    });
    const groups: Group[] = groupFixtures.map(({ teams, matches }, g) => {
      const table = standings(teams, matches);
      return {
        letter: groupLetter(g),
        teams,
        // Disqualified teams finish last — unless the knockouts already used this table.
        table: groupsLocked ? table : [...table.filter((r) => !out.has(r.team.id)), ...table.filter((r) => out.has(r.team.id))],
        complete: matches.every((m) => m.score),
      };
    });

    const koSeeds =
      t.format === "groups" ? groupSeeds(groups.map((x) => x.table), groups.map((x) => x.complete)) : t.format === "knockout" ? seeds(t.slots, t.teams) : [];
    const bracket = bracketForfeits(koSeeds, t.results, out, t.walkoverScore);
    const rounds = koSeeds.length ? bracket.rounds : [];
    for (const [r, i] of bracket.auto) {
      const m = rounds[r][i];
      autoKeys.set(matchKey(r, i), (out.has(m.a!.id) ? m.a : m.b)!.id);
    }

    // Every fixture in schedule order: group / league matchdays first, then knockout rounds.
    let n = 0;
    const pitch = () => (n++ % t.pitches) + 1;
    const matchdays = Math.max(0, ...groupFixtures.map((g) => matchday(g.teams.length, g.matches.length - 1) + 1));
    const league = t.format === "league";
    const forfeitOf = (key: string, m: Slot["m"]) => {
      const absent = t.walkovers[key];
      if (m.score && absent && (m.a?.id === absent || m.b?.id === absent)) return absent;
      return autoKeys.get(key);
    };
    const planned: Slot[] = [
      ...Array.from({ length: matchdays }, (_, day) =>
        groupFixtures.flatMap(({ teams, matches }, g) =>
          matches.flatMap((m, f) => {
            if (matchday(teams.length, f) !== day) return [];
            const key = groupKey(g, f);
            const stage = league ? `Matchday ${day + 1}` : `Group ${groupLetter(g)}`;
            return [{ key, stage, m, group: g, day, when: t.groupTimes?.[day] ?? "", pitch: pitch(), forfeit: forfeitOf(key, m) }];
          }),
        ),
      ).flat(),
      ...rounds.flatMap((round, r) =>
        round.map((m, i) => {
          const key = matchKey(r, i);
          return { key, stage: roundName(round.length), m, when: t.roundTimes[r] ?? "", pitch: pitch(), forfeit: forfeitOf(key, m) };
        }),
      ),
    ];

    // First match ready to play; "today" is everything scheduled on its day.
    // Today's unplayed matches run `delayMins` late.
    const firstOpen = planned.find((s) => s.m.a && s.m.b && !s.m.score);
    const todayKey = firstOpen && dayOf(firstOpen.when);
    const slots = planned.map((s) =>
      t.delayMins && !s.m.score && dayOf(s.when) === todayKey ? { ...s, when: shiftWhen(s.when, t.delayMins), delayed: true } : s,
    );
    const today = todayKey ? slots.filter((s) => dayOf(s.when) === todayKey) : [];
    const next = slots.find((s) => s.key === firstOpen?.key);
    const starts = today.flatMap((s) => minutesOf(s.when) ?? []);
    const dayEnd = starts.length ? formatTime(Math.max(...starts) + t.matchMins) : null;

    // Walkovers aren't real games — players get no appearance or stats from them.
    const records = playerRecords(t.teams, slots.filter((s) => !s.forfeit), t.matchStats, t.stats.map((s) => s.key));
    const myTeam = t.teams.find((x) => x.players.some((p) => p.id === t.myPlayerId));
    const champion = league ? (groups[0]?.complete ? (groups[0].table[0]?.team ?? null) : null) : (rounds.at(-1)?.[0].winner ?? null);

    const announce = (text: string) => ({ id: crypto.randomUUID(), text, at: "Just now" });
    const store = (d: Data, key: string, score: Score): Data => {
      const g = /^g(\d+)-(\d+)$/.exec(key);
      if (g) {
        const groupResults = d.groupResults.map((r) => [...r]);
        (groupResults[+g[1]] ??= [])[+g[2]] = score;
        return { ...d, groupResults };
      }
      const [r, i] = key.split("-").map(Number);
      return { ...d, results: setResult(d.results, r, i, score) };
    };

    return {
      t,
      groups,
      rounds,
      slots,
      today,
      next,
      dayEnd,
      records,
      myTeam,
      groupsLocked,
      champion,
      out,
      me: myTeam?.players.find((p) => p.id === t.myPlayerId),
      update: (fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })),
      saveScore: (key: string, score: Score) =>
        setData((d) => {
          const walkovers = { ...d.walkovers };
          delete walkovers[key]; // a real score replaces a walkover
          return { ...store(d, key, score), walkovers };
        }),
      /** `absentId` didn't show: the opponent wins by the walkover score. */
      walkover: (slot: Slot, absentId: string) =>
        setData((d) => ({
          ...store(d, slot.key, forfeitScore(slot.m.a?.id === absentId ? 0 : 1, t.walkoverScore)),
          walkovers: { ...d.walkovers, [slot.key]: absentId },
        })),
      disqualify: (team: Team, reason: string) =>
        setData((d) => ({
          ...d,
          disqualified: [...d.disqualified, team.id],
          announcements: [announce(`${team.name} have been disqualified${reason ? ` (${reason})` : ""}. Their remaining fixtures are awarded to the opponents.`), ...d.announcements],
        })),
      /** Push today's remaining matches back; posts an announcement when a reason is given. */
      delay: (mins: number, reason?: string) =>
        setData((d) => ({
          ...d,
          delayMins: Math.max(0, d.delayMins + mins),
          announcements: reason
            ? [announce(`Today's remaining matches are delayed by ${mins} min (${reason}). Check the fixtures for new kick-off times.`), ...d.announcements]
            : d.announcements,
        })),
      onSchedule: () => setData((d) => ({ ...d, delayMins: 0 })),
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
