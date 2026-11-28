"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, Medal, Search, Users } from "lucide-react";
import { Avatar, Card, SectionHeader, fieldClass } from "@/components/ui";
import { leaders, type PlayerRecord } from "@/lib/stats";
import { useTournament } from "./TournamentStore";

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
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {t.stats.slice(0, 2).map((s) => {
          const top = leaders(all, s.key);
          return (
            <Card key={s.key} className="p-4">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                <Medal size={16} className="text-brand-orange" /> Top {s.label}
              </h3>
              {top.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No {s.label.toLowerCase()} recorded yet.</p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {top.map((r, i) => (
                    <li key={r.player.id}>
                      <Link href={`${base}/players/${r.player.id}`} className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-1 hover:bg-slate-50">
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                            i === 0 ? "bg-brand-orange text-white" : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {i + 1}
                        </span>
                        <Avatar name={r.player.name} accent={i === 0} className="h-8 w-8 text-[10px]" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-semibold text-slate-900">
                            {r.player.name}
                            {r.player.id === me?.id && <span className="text-brand-orange"> (You)</span>}
                          </span>
                          <span className="block text-[10px] text-slate-500">{r.team.name}</span>
                        </span>
                        <span className="text-right">
                          <span className={`block text-sm font-bold ${i === 0 ? "text-brand-orange" : "text-slate-900"}`}>{r.totals[s.key]}</span>
                          <span className="block text-[10px] text-slate-500">in {r.played} matches</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          );
        })}
      </div>

      <div>
        <SectionHeader
          title="All Players"
          icon={<Users size={18} />}
          action={<span className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">{all.length} players in confirmed teams</span>}
        />
        <Card className="p-4">
          <div className="flex flex-wrap gap-3">
            <label className="relative min-w-48 flex-1">
              <Search size={14} className="absolute top-1/2 left-3 mt-0.5 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search name, roll no. or team"
                aria-label="Search players"
                className={`${fieldClass} pl-8`}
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
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead className="text-[10px] tracking-wide text-slate-500 uppercase">
                <tr>
                  <th className="py-2 font-semibold">Player</th>
                  <th className="py-2 font-semibold">Team</th>
                  <th className="py-2 font-semibold">Pos</th>
                  {columns.map((c) => (
                    <th key={c.key} className="py-2 text-center font-semibold" aria-sort={sortKey === c.key ? "descending" : "none"}>
                      <button
                        type="button"
                        title={`Sort by ${c.label}`}
                        onClick={() => setSortKey(c.key)}
                        className={`inline-flex items-center gap-0.5 uppercase ${sortKey === c.key ? "text-brand-orange" : "hover:text-slate-900"}`}
                      >
                        {c.short}
                        {sortKey === c.key && <ArrowDown size={10} />}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <tr key={r.player.id} className={r.player.id === me?.id ? "bg-brand-orange/5" : ""}>
                    <td className="py-2 pr-3">
                      <Link href={`${base}/players/${r.player.id}`} className="flex items-center gap-2.5 hover:text-brand-orange">
                        <Avatar name={r.player.name} accent={r.player.id === me?.id} />
                        <span>
                          <span className="block font-semibold text-slate-900">{r.player.name}</span>
                          <span className="block text-[10px] text-slate-500">{r.player.rollNo}</span>
                        </span>
                      </Link>
                    </td>
                    <td className="py-2 pr-3 text-slate-700">{r.team.name}</td>
                    <td className="py-2 pr-3 text-slate-600">{r.player.position}</td>
                    {columns.map((c) => (
                      <td key={c.key} className={`py-2 text-center tabular-nums ${sortKey === c.key ? "font-bold text-slate-900" : "text-slate-600"}`}>
                        {value(r, c.key)}
                      </td>
                    ))}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={3 + columns.length} className="py-6 text-center text-slate-500">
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
