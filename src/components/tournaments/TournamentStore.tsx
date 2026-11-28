"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { buildBracket } from "@/lib/bracket";
import { playerRecords } from "@/lib/stats";
import { seeds, type Tournament } from "@/lib/tournament-data";

type Data = Pick<Tournament, "teams" | "results" | "matchStats" | "announcements" | "myPlayerId">;

const pick = ({ teams, results, matchStats, announcements, myPlayerId }: Tournament): Data => ({
  teams,
  results,
  matchStats,
  announcements,
  myPlayerId,
});

function useStoreValue(base: Tournament) {
  // ponytail: localStorage stands in for Supabase so registration → organiser → player stats
  // flows work across pages. Swap `update` for Supabase writes (and the load for a query) later.
  const storageKey = `tribey:tournament:v2:${base.id}`;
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
    const rounds = buildBracket(seeds(t.slots, t.teams), t.results);
    const records = playerRecords(t.teams, rounds, t.matchStats, t.stats.map((s) => s.key));
    const myTeam = t.teams.find((x) => x.players.some((p) => p.id === t.myPlayerId));
    return {
      t,
      rounds,
      records,
      myTeam,
      me: myTeam?.players.find((p) => p.id === t.myPlayerId),
      update: (fn: (d: Data) => Partial<Data>) => setData((d) => ({ ...d, ...fn(d) })),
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
