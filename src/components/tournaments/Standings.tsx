"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Hand, Scale, Trophy, Zap } from "lucide-react";
import { Avatar, Card, CardHeader, Segmented, StatTile, TeamMark } from "@/components/ui";
import { leaders } from "@/lib/stats";
import { PageHeader } from "./Console";
import { useTournament, type Group } from "./TournamentStore";

/** Knockout seed (1-based) of each team in the first round, by team id. */
function useSeeds() {
  const { rounds } = useTournament();
  return new Map((rounds[0] ?? []).flatMap((m) => [m.a, m.b]).flatMap((x, i) => (x ? [[x.id, i + 1] as const] : [])));
}

export function GroupTable({ group, full = false, highlightId }: { group: Group; full?: boolean; highlightId?: string }) {
  const seeds = useSeeds();
  const head = "py-2 text-center font-semibold";
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-[11px] ${full ? "min-w-[480px]" : ""}`}>
        <thead className="text-[10px] tracking-wide text-slate-400 uppercase">
          <tr>
            <th className="w-7 py-2 font-semibold">{full ? "Pos" : ""}</th>
            <th className="py-2 font-semibold">{full ? "Club" : "Team"}</th>
            <th className={head}>P</th>
            <th className={head}>W</th>
            <th className={head}>D</th>
            <th className={head}>L</th>
            <th className={head}>GD</th>
            <th className={`${head} text-slate-600`}>Pts</th>
            {full && <th className="py-2 text-right font-semibold">Status</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {group.table.map((r, i) => {
            const through = i < 2;
            const gd = r.gf - r.ga;
            const dim = group.complete && !through ? "text-slate-400" : "text-slate-700";
            return (
              <tr key={r.team.id} className={r.team.id === highlightId ? "bg-brand-orange/5" : ""}>
                <td className="py-2 text-slate-400">{full ? i + 1 : <span className={`ml-1 inline-block h-1.5 w-1.5 rounded-full ${through ? "bg-emerald-500" : "bg-slate-200"}`} />}</td>
                <td className="py-2 pr-2">
                  <span className="flex items-center gap-2">
                    {full && <TeamMark name={r.team.name} accent={r.team.id === highlightId} />}
                    <span className={`truncate font-medium ${group.complete && !through ? "text-slate-400" : "text-slate-900"}`}>{r.team.name}</span>
                    {!full && group.complete && through && <span className="rounded bg-emerald-50 px-1 text-[9px] font-bold text-emerald-700">Q</span>}
                  </span>
                </td>
                {[r.p, r.w, r.d, r.l].map((v, k) => (
                  <td key={k} className={`py-2 text-center tabular-nums ${dim}`}>
                    {v}
                  </td>
                ))}
                <td className={`py-2 text-center tabular-nums ${gd > 0 ? "text-emerald-700" : gd < 0 ? "text-red-600" : dim}`}>{gd > 0 ? `+${gd}` : gd}</td>
                <td className="py-2 text-center font-bold text-slate-900 tabular-nums">{r.pts}</td>
                {full && (
                  <td className="py-2 text-right">
                    {group.complete ? (
                      through ? (
                        <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">Q-Seed #{seeds.get(r.team.id)}</span>
                      ) : (
                        <span className="text-[10px] text-slate-400">Eliminated</span>
                      )
                    ) : (
                      <span className="text-[10px] text-slate-500">{through ? "On course" : "Chasing"}</span>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Top scorers by the tournament's first (scoring) stat. */
export function ScorersCard({ n = 3 }: { n?: number }) {
  const { t, records } = useTournament();
  const [main, second] = t.stats;
  const top = leaders([...records.values()].filter((r) => r.team.status === "approved"), main.key, n);
  return (
    <Card className="p-4">
      <CardHeader
        title={main.key === "goals" ? "Golden Boot Race" : `Top ${main.label}`}
        sub={`Tournament leaders • ${main.label.toLowerCase()}`}
        action={
          <Link href={`/tournaments/${t.id}/players`} className="flex items-center text-[11px] font-semibold text-brand-orange">
            All <ChevronRight size={13} />
          </Link>
        }
      />
      {top.length === 0 ? (
        <p className="mt-3 text-xs text-slate-500">No {main.label.toLowerCase()} recorded yet.</p>
      ) : (
        <ol className="mt-3 space-y-1">
          {top.map((r, i) => (
            <li key={r.player.id}>
              <Link
                href={`/tournaments/${t.id}/players/${r.player.id}`}
                className={`flex items-center gap-2.5 rounded-lg px-2 py-2 ${i === 0 ? "bg-amber-50/70" : "hover:bg-slate-50"}`}
              >
                <span className={`w-3 text-[11px] font-bold ${i === 0 ? "text-amber-700" : "text-slate-400"}`}>{i + 1}</span>
                <Avatar name={r.player.name} accent={i === 0} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-slate-900">{r.player.name}</span>
                  <span className="block truncate text-[10px] text-slate-500">
                    {r.team.name} • {r.player.position}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-slate-900 tabular-nums">{r.totals[main.key]}</span>
                  {second && (
                    <span className="block text-[10px] text-slate-400">
                      {r.totals[second.key]} {second.short}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

export default function Standings() {
  const { t, groups, slots, records } = useTournament();
  const [show, setShow] = useState("all");
  const base = `/tournaments/${t.id}`;
  const groupSlots = slots.filter((s) => s.group !== undefined);
  const groupGoals = groupSlots.reduce((n, s) => n + (s.m.score ? s.m.score[0] + s.m.score[1] : 0), 0);
  const playedGroup = groupSlots.filter((s) => s.m.score).length;
  const allDone = groups.length > 0 && groups.every((g) => g.complete);

  const approved = [...records.values()].filter((r) => r.team.status === "approved");
  const keepers = approved
    .filter((r) => r.player.position === "Goalkeeper" && r.played)
    .map((r) => ({ r, clean: r.games.filter((g) => g.score[1] === 0).length, conceded: r.games.reduce((n, g) => n + g.score[1], 0) }))
    .sort((a, b) => b.clean - a.clean || a.conceded - b.conceded)
    .slice(0, 3);

  const cards = t.stats.some((s) => s.key === "yellow") && t.stats.some((s) => s.key === "red");
  const sum = (k: string) => approved.reduce((n, r) => n + r.totals[k], 0);
  const played = slots.filter((s) => s.m.score);
  const cleanMatches = played.filter((s) => !Object.values(t.matchStats[s.key] ?? {}).some((l) => l.yellow || l.red)).length;
  const teamCards = new Map<string, number>();
  for (const r of approved) teamCards.set(r.team.name, (teamCards.get(r.team.name) ?? 0) + r.totals.yellow + 3 * r.totals.red);
  const leastBooked = [...teamCards].sort((a, b) => a[1] - b[1])[0];

  if (groups.length === 0) {
    return (
      <>
        <PageHeader title="Standings" sub="This tournament is a straight knockout — there is no group stage." />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card className="p-5">
            <p className="text-xs text-slate-600">Follow every tie on the bracket.</p>
            <Link href={`${base}/fixtures`} className="mt-2 inline-flex items-center text-xs font-semibold text-brand-orange">
              Open fixtures & bracket <ChevronRight size={13} />
            </Link>
          </Card>
          <ScorersCard n={5} />
        </div>
      </>
    );
  }

  const shown = show === "all" ? groups : groups.filter((g) => g.letter === show);

  return (
    <>
      <PageHeader
        eyebrow={allDone ? "Stage completed • knockouts seeded" : "Group stage in progress"}
        title="Group Stage Standings"
        sub="Top 2 of each group advance to the quarter-finals. Ties split on goal difference, then goals scored."
        actions={
          <>
            <Segmented
              label="Groups"
              value={show}
              onChange={setShow}
              options={[{ value: "all", label: "All groups" }, ...groups.map((g) => ({ value: g.letter, label: `Group ${g.letter}` }))]}
            />
            <Link href={`${base}/rules`} className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-slate-300">
              <Scale size={12} /> Tie-breaker rules
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total group goals" value={groupGoals} unit="goals" icon={<Zap size={14} />} note={`${(groupGoals / Math.max(1, playedGroup)).toFixed(2)} per match`} />
        <StatTile label="Group matches" value={playedGroup} unit={`/ ${groupSlots.length}`} progress={playedGroup / Math.max(1, groupSlots.length)} />
        <StatTile
          label="Qualified"
          value={groups.filter((g) => g.complete).length * 2}
          unit={`/ ${groups.length * 2}`}
          note="Top 2 per group"
          bar="bg-emerald-500"
          progress={groups.filter((g) => g.complete).length / groups.length}
        />
        <StatTile label="Groups" value={groups.length} unit={`× ${groups[0].teams.length} teams`} note={`${groups[0].teams.length - 1} matches per team`} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {shown.map((g) => (
          <Card key={g.letter} className="p-4">
            <CardHeader
              icon={<span className="text-[10px] font-bold">G{g.letter}</span>}
              title={`Group ${g.letter}`}
              sub={`${t.venue} • ${g.teams.length * (g.teams.length - 1) / 2} fixtures`}
              action={
                <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${g.complete ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                  {g.complete ? `2 / ${g.teams.length} advanced` : "In progress"}
                </span>
              }
            />
            <div className="mt-3">
              <GroupTable group={g} full />
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ScorersCard n={5} />
        {keepers.length > 0 && (
          <Card className="p-4">
            <CardHeader title="Golden Glove" sub="Clean sheets by goalkeeper" icon={<Hand size={14} />} />
            <ol className="mt-3 space-y-1">
              {keepers.map(({ r, clean, conceded }, i) => (
                <li key={r.player.id} className="flex items-center gap-2.5 rounded-lg px-2 py-2">
                  <span className="w-3 text-[11px] font-bold text-slate-400">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-slate-900">{r.player.name}</span>
                    <span className="block truncate text-[10px] text-slate-500">
                      {r.team.name} • {r.played} matches
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block text-xs font-bold text-slate-900">{clean} clean</span>
                    <span className="block text-[10px] text-slate-400">{conceded} conceded</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
        )}
        {cards && (
          <Card className="p-4">
            <CardHeader title="Fair Play Index" sub="Discipline across all matches" icon={<Trophy size={14} />} />
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {[
                ["Yellows", sum("yellow"), "text-amber-600"],
                ["Reds", sum("red"), "text-red-600"],
                ["Clean matches", cleanMatches, "text-emerald-700"],
              ].map(([label, v, cls]) => (
                <div key={label} className="rounded-lg border border-slate-100 py-3">
                  <div className="text-[9px] font-semibold tracking-wide text-slate-400 uppercase">{label}</div>
                  <div className={`mt-1 text-lg font-bold tabular-nums ${cls}`}>{v}</div>
                </div>
              ))}
            </div>
            {leastBooked && (
              <div className="mt-3 flex justify-between text-[11px] text-slate-500">
                Least booked club <span className="font-semibold text-emerald-700">{leastBooked[0]}</span>
              </div>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
