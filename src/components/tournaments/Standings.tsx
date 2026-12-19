"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Medal, Network, Scale, Swords, Trophy, Users, Zap } from "lucide-react";
import { Avatar, Card, CardHeader, Segmented, StatTile, TeamMark } from "@/components/ui";
import { leaders } from "@/lib/stats";
import type { StatDef } from "@/lib/tournament-data";
import { PageHeader } from "./Console";
import PlayersStats from "./PlayersStats";
import { useTournament, type Group } from "./TournamentStore";

/** Knockout seed (1-based) of each team in the first round, by team id. */
function useSeeds() {
  const { rounds } = useTournament();
  return new Map((rounds[0] ?? []).flatMap((m) => [m.a, m.b]).flatMap((x, i) => (x ? [[x.id, i + 1] as const] : [])));
}

/** Group or league table. Groups send their top 2 to the knockouts; a league crowns its leader. */
export function GroupTable({ group, full = false, highlightId }: { group: Group; full?: boolean; highlightId?: string }) {
  const { t, out } = useTournament();
  const seeds = useSeeds();
  const league = t.format === "league";
  const advance = league ? 1 : 2;
  const head = "py-2 text-center font-semibold";
  return (
    <div className="overflow-x-auto">
      <table className={`w-full text-left text-xs ${full ? "min-w-[480px]" : ""}`}>
        <thead className="text-label text-subtle uppercase">
          <tr>
            <th className="w-7 py-2 font-semibold">{full ? "Pos" : ""}</th>
            <th className="py-2 font-semibold">{full ? "Club" : "Team"}</th>
            <th className={head}>P</th>
            <th className={head}>W</th>
            <th className={head}>D</th>
            <th className={head}>L</th>
            <th className={head}>GD</th>
            <th className={`${head} text-muted`}>Pts</th>
            {full && <th className="py-2 text-right font-semibold">Status</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-line-soft">
          {group.table.map((r, i) => {
            const dq = out.has(r.team.id);
            const through = i < advance && !dq;
            const gd = r.gf - r.ga;
            const faded = dq || (group.complete && !through);
            const dim = faded ? "text-subtle" : "text-body";
            return (
              <tr key={r.team.id} className={r.team.id === highlightId ? "bg-brand-soft" : ""}>
                <td className="py-2 text-subtle">
                  {full ? i + 1 : <span className={`ml-1 inline-block h-1.5 w-1.5 rounded-full ${through ? "bg-success-solid" : "bg-line"}`} />}
                </td>
                <td className="py-2 pr-2">
                  <span className="flex items-center gap-2">
                    {full && <TeamMark name={r.team.name} accent={r.team.id === highlightId} />}
                    <span className={`truncate font-medium ${faded ? "text-subtle" : "text-ink"} ${dq ? "line-through" : ""}`}>{r.team.name}</span>
                    {dq && <span className="rounded-chip bg-danger-soft px-1 text-xs font-bold text-danger">DQ</span>}
                    {!full && group.complete && through && <span className="rounded-chip bg-success-soft px-1 text-xs font-bold text-success">{league ? "C" : "Q"}</span>}
                  </span>
                </td>
                {[r.p, r.w, r.d, r.l].map((v, k) => (
                  <td key={k} className={`py-2 text-center tabular-nums ${dim}`}>
                    {v}
                  </td>
                ))}
                <td className={`py-2 text-center tabular-nums ${gd > 0 ? "text-success" : gd < 0 ? "text-danger" : dim}`}>{gd > 0 ? `+${gd}` : gd}</td>
                <td className="py-2 text-center font-bold text-ink tabular-nums">{r.pts}</td>
                {full && (
                  <td className="py-2 text-right text-xs">
                    {dq ? (
                      <span className="font-semibold text-danger">Disqualified</span>
                    ) : group.complete ? (
                      through ? (
                        <span className="rounded-chip bg-success-soft px-1.5 py-0.5 font-semibold text-success">{league ? "Champions" : `Q-Seed #${seeds.get(r.team.id)}`}</span>
                      ) : (
                        <span className="text-subtle">{league ? `${i + 1}${["st", "nd", "rd"][i] ?? "th"} place` : "Eliminated"}</span>
                      )
                    ) : (
                      <span className="text-subtle">{through ? (league ? "Leading" : "On course") : "Chasing"}</span>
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

/** Top `n` players for one recorded stat. */
export function Leaderboard({ stat, n = 5, title }: { stat: StatDef; n?: number; title?: string }) {
  const { t, records, me } = useTournament();
  const top = leaders([...records.values()].filter((r) => r.team.status === "approved"), stat.key, n);
  return (
    <Card className="p-4">
      <CardHeader title={title ?? `Most ${stat.label}`} sub={`Tournament leaders • ${stat.label.toLowerCase()}`} icon={<Medal size={14} />} />
      {top.length === 0 ? (
        <p className="mt-3 text-sm text-subtle">No {stat.label.toLowerCase()} recorded yet.</p>
      ) : (
        <ol className="mt-3 space-y-1">
          {top.map((r, i) => (
            <li key={r.player.id}>
              <Link
                href={`/tournaments/${t.id}/players/${r.player.id}`}
                className={`flex items-center gap-2.5 rounded-control px-2 py-2 ${i === 0 ? "bg-gold-soft" : "hover:bg-well"}`}
              >
                <span className={`w-3 text-xs font-bold ${i === 0 ? "text-gold" : "text-subtle"}`}>{i + 1}</span>
                <Avatar name={r.player.name} accent={i === 0} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {r.player.name}
                    {r.player.id === me?.id && <span className="text-brand"> (You)</span>}
                  </span>
                  <span className="block truncate text-xs text-subtle">
                    {r.team.name} • {r.player.position}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block text-sm font-bold text-ink tabular-nums">{r.totals[stat.key]}</span>
                  <span className="block text-xs text-subtle">in {r.played} matches</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}

/** Top scorers by the tournament's scoring stat — the Overview widget. */
export function ScorersCard({ n = 3 }: { n?: number }) {
  const { t } = useTournament();
  return <Leaderboard stat={t.stats[0]} n={n} title={t.stats[0].key === "goals" ? "Golden Boot Race" : `Top ${t.stats[0].label}`} />;
}

export default function Standings() {
  const { t, groups, slots, out } = useTournament();
  const [show, setShow] = useState("all");
  const base = `/tournaments/${t.id}`;
  const league = t.format === "league";
  const tableSlots = groups.length ? slots.filter((s) => s.group !== undefined) : slots;
  const played = tableSlots.filter((s) => s.m.score);
  const scored = played.filter((s) => !s.forfeit).reduce((n, s) => n + s.m.score![0] + s.m.score![1], 0);
  const approved = t.teams.filter((x) => x.status === "approved");
  const achievements = t.stats.filter((s) => !s.discipline);
  const shown = show === "all" ? groups : groups.filter((g) => g.letter === show);

  return (
    <>
      <PageHeader
        eyebrow={groups.length && groups.every((g) => g.complete) ? (league ? "League complete" : "Group stage complete • knockouts seeded") : `${t.sport} • ${t.college}`}
        title="Standings & Stats"
        sub={
          league
            ? "One table, everyone plays everyone. Ties split on goal difference, then goals scored."
            : groups.length
              ? "Top 2 of each group advance to the quarter-finals. Ties split on goal difference, then goals scored."
              : "A straight knockout — follow the bracket on Fixtures."
        }
        actions={
          <>
            {groups.length > 1 && (
              <Segmented
                label="Groups"
                value={show}
                onChange={setShow}
                options={[{ value: "all", label: "All groups" }, ...groups.map((g) => ({ value: g.letter, label: `Group ${g.letter}` }))]}
              />
            )}
            <Link href={`${base}/rules`} className="flex items-center gap-1 rounded-control border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-muted hover:border-line-strong">
              <Scale size={12} /> Tie-breaker rules
            </Link>
          </>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label={groups.length ? (league ? "League matches" : "Group matches") : "Matches played"}
          icon={<Swords size={14} />}
          value={played.length}
          unit={`/ ${tableSlots.length}`}
          progress={played.length / Math.max(1, tableSlots.length)}
        />
        <StatTile label={`Total ${t.stats[0].label.toLowerCase()}`} icon={<Zap size={14} />} value={scored} note={`${(scored / Math.max(1, played.filter((s) => !s.forfeit).length)).toFixed(2)} per match`} />
        <StatTile
          label={league ? "Leader" : groups.length ? "Qualified" : "Teams"}
          icon={<Trophy size={14} />}
          value={
            league
              ? (groups[0]?.table[0]?.team.name ?? "—")
              : groups.length
                ? groups.filter((g) => g.complete).length * 2
                : approved.length
          }
          unit={!league && groups.length ? `/ ${groups.length * 2}` : undefined}
          note={league ? `${groups[0]?.table[0]?.pts ?? 0} pts` : groups.length ? "Top 2 per group" : `of ${t.slots} slots`}
        />
        <StatTile label="Squads" icon={<Users size={14} />} value={approved.length} note={out.size ? `${out.size} disqualified` : "No disqualifications"} />
      </div>

      {groups.length ? (
        <div className={`grid grid-cols-1 gap-4 ${league ? "" : "xl:grid-cols-2"}`}>
          {shown.map((g) => (
            <Card key={g.letter} className="p-4">
              <CardHeader
                icon={<span className="text-xs font-bold">{league ? "L" : `G${g.letter}`}</span>}
                title={league ? "League Table" : `Group ${g.letter}`}
                sub={`${t.venue} • ${(g.teams.length * (g.teams.length - 1)) / 2} fixtures`}
                action={
                  <span className={`rounded-chip px-1.5 py-0.5 text-xs font-semibold ${g.complete ? "bg-success-soft text-success" : "bg-well-strong text-muted"}`}>
                    {g.complete ? (league ? "Final table" : `2 / ${g.teams.length} advanced`) : "In progress"}
                  </span>
                }
              />
              <div className="mt-3">
                <GroupTable group={g} full />
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex items-center justify-between gap-3 p-4">
          <span className="flex items-center gap-2 text-sm text-muted">
            <Network size={15} className="text-brand" /> Knockout only — there is no table. Every tie is on the bracket.
          </span>
          <Link href={`${base}/fixtures`} className="flex items-center text-sm font-semibold text-brand">
            Open bracket <ChevronRight size={13} />
          </Link>
        </Card>
      )}

      <h2 className="mt-6 mb-3 flex items-center gap-2 text-sm font-semibold text-ink">
        <Trophy size={15} className="text-brand" /> Achievements
        <span className="text-xs font-normal text-subtle">from match scoresheets</span>
      </h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {achievements.map((s, i) => (
          <Leaderboard key={s.key} stat={s} title={i === 0 && s.key === "goals" ? "Golden Boot" : undefined} />
        ))}
      </div>

      <div className="mt-6">
        <PlayersStats />
      </div>
    </>
  );
}
