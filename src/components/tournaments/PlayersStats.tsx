"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, Search, Users } from "lucide-react";
import { Avatar, Card, SectionHeader, fieldClass, tableBody, tableHead } from "@/components/ui";
import type { PlayerRecord } from "@/lib/stats";
import { useTournament } from "./TournamentStore";

/** Searchable, sortable table of every player in a confirmed squad. */
export default function PlayersStats() {
  const { t, records, me } = useTournament();
  const [query, setQuery] = useState("");
  const [teamId, setTeamId] = useState("all");
  const [sortKey, setSortKey] = useState(t.stats[0].key);

  const base = `/tournaments/${t.id}`;
  // Only confirmed squads appear publicly.
  const all = [...records.values()].filter((r) => r.team.status === "approved");
  const q = query.trim().toLowerCase();
  const rows = all
    .filter((r) => teamId === "all" || r.team.id === teamId)
    .filter((r) => !q || [r.player.name, r.player.rollNo, r.team.name].some((s) => s.toLowerCase().includes(q)))
    .sort((a, b) => value(b, sortKey) - value(a, sortKey) || a.player.name.localeCompare(b.player.name));

  const columns = [{ key: "played", short: "P", label: "Matches played" }, { key: "won", short: "W", label: "Wins" }, ...t.stats];

  return (
    <div id="players" className="scroll-mt-20">
      <div>
        <SectionHeader
          title="All Players"
          icon={<Users size={20} />}
          action={<span className="text-sm text-subtle">{all.length} players in confirmed teams</span>}
        />
        <Card className="p-4 sm:p-5">
          <div className="flex flex-wrap gap-3">
            <label className="relative min-w-48 flex-1">
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-subtle" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, roll no. or team"
                aria-label="Search players"
                className={`${fieldClass} pl-9`}
              />
            </label>
            <select value={teamId} onChange={(e) => setTeamId(e.target.value)} aria-label="Filter by team" className={`${fieldClass} sm:w-56`}>
              <option value="all">All teams</option>
              {t.teams
                .filter((x) => x.status === "approved")
                .map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
            </select>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className={tableHead}>
                <tr>
                  <th className="sticky left-0 z-10 bg-surface">Player</th>
                  <th>Team</th>
                  <th>Pos</th>
                  {columns.map((c) => (
                    <th key={c.key} className="text-center" aria-sort={sortKey === c.key ? "descending" : "none"}>
                      <button
                        type="button"
                        title={`Sort by ${c.label}`}
                        onClick={() => setSortKey(c.key)}
                        className={`-mx-1 inline-flex min-h-8 min-w-7 items-center justify-center gap-0.5 rounded-chip px-1 uppercase transition-colors ${sortKey === c.key ? "text-brand-strong" : "hover:text-ink"}`}
                      >
                        {c.short}
                        {sortKey === c.key && <ArrowDown size={12} aria-hidden />}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={tableBody}>
                {rows.map((r) => (
                  <tr key={r.player.id} className={r.player.id === me?.id ? "bg-brand-soft" : "bg-surface"}>
                    <td className="sticky left-0 z-10 bg-inherit pr-3">
                      <Link href={`${base}/players/${r.player.id}`} className="group flex items-center gap-2.5">
                        <Avatar name={r.player.name} accent={r.player.id === me?.id} />
                        <span>
                          <span className="block font-semibold text-ink group-hover:text-brand-strong group-hover:underline">{r.player.name}</span>
                          <span className="block text-xs text-subtle">{r.player.rollNo}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="pr-3 text-body">{r.team.name}</td>
                    <td className="pr-3 text-muted">{r.player.position}</td>
                    {columns.map((c) => (
                      <td key={c.key} className={`text-center tabular-nums ${sortKey === c.key ? "font-bold text-ink" : "text-muted"}`}>
                        {value(r, c.key)}
                      </td>
                    ))}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={3 + columns.length} className="py-6 text-center text-subtle">
                      No players match your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}

const value = (r: PlayerRecord, key: string) => (key === "played" ? r.played : key === "won" ? r.won : r.totals[key]);
