"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Medal, Network, Scale, Swords, Trophy, Users, Zap } from "lucide-react";
import { Avatar, Badge, Card, CardHeader, Empty, SectionHeader, Segmented, StatTile, TeamMark, btn, linkClass, tableBody, tableHead } from "@/components/ui";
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
  // Full tables drop W/D/L and Status on phones so P, GD and Pts always fit.
  const wdl = full ? "hidden text-center sm:table-cell" : "text-center";
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className={tableHead}>
          <tr>
            <th className="w-8">{full ? <abbr title="Position">Pos</abbr> : <span className="sr-only">Qualifying</span>}</th>
            <th>{full ? "Club" : "Team"}</th>
            <th className="w-9 text-center">
              <abbr title="Played">P</abbr>
            </th>
            <th className={`w-9 ${wdl}`}>
              <abbr title="Won">W</abbr>
            </th>
            <th className={`w-9 ${wdl}`}>
              <abbr title="Drawn">D</abbr>
            </th>
            <th className={`w-9 ${wdl}`}>
              <abbr title="Lost">L</abbr>
            </th>
            <th className="w-10 text-center">
              <abbr title="Goal difference">GD</abbr>
            </th>
            <th className="w-10 text-center text-ink">
              <abbr title="Points">Pts</abbr>
            </th>
            {full && <th className="hidden text-right sm:table-cell">Status</th>}
          </tr>
        </thead>
        <tbody className={tableBody}>
          {group.table.map((r, i) => {
            const dq = out.has(r.team.id);
            const through = i < advance && !dq;
            const gd = r.gf - r.ga;
            const faded = dq || (group.complete && !through);
            const dim = faded ? "text-subtle" : "text-body";
            const qualified = group.complete && through;
            return (
              <tr key={r.team.id} className={r.team.id === highlightId ? "bg-brand-soft" : ""}>
                <td className="pl-1 text-subtle tabular-nums">
                  {full ? i + 1 : <span className={`ml-1 inline-block h-2 w-2 rounded-full ${through ? "bg-success-solid" : "bg-line"}`} />}
                </td>
                <td className="pr-2">
                  <span className="flex items-center gap-2">
                    {full && <TeamMark name={r.team.name} accent={r.team.id === highlightId} />}
                    <span className={`truncate ${faded ? "text-subtle" : "font-medium text-ink"} ${dq ? "line-through" : ""}`}>{r.team.name}</span>
                    {dq && <Badge tone="danger">DQ</Badge>}
                    {qualified && (
                      <Badge tone="success" className={full ? "sm:hidden" : ""}>
                        {league ? "C" : "Q"}
                        <span className="sr-only">{league ? "Champions" : "Qualified"}</span>
                      </Badge>
                    )}
                  </span>
                </td>
                <td className={`text-center tabular-nums ${dim}`}>{r.p}</td>
                {[r.w, r.d, r.l].map((v, k) => (
                  <td key={k} className={`tabular-nums ${wdl} ${dim}`}>
                    {v}
                  </td>
                ))}
                <td className={`text-center tabular-nums ${gd > 0 ? "text-success" : gd < 0 ? "text-danger" : dim}`}>{gd > 0 ? `+${gd}` : gd}</td>
                <td className="text-center font-bold text-ink tabular-nums">{r.pts}</td>
                {full && (
                  <td className="hidden text-right sm:table-cell">
                    {dq ? (
                      <Badge tone="danger">Disqualified</Badge>
                    ) : group.complete ? (
                      through ? (
                        <Badge tone="success">{league ? "Champions" : `Q-Seed #${seeds.get(r.team.id)}`}</Badge>
                      ) : (
                        <span className="text-xs text-subtle">{league ? `${i + 1}${["st", "nd", "rd"][i] ?? "th"} place` : "Eliminated"}</span>
                      )
                    ) : (
                      <span className="text-xs text-subtle">{through ? (league ? "Leading" : "On course") : "Chasing"}</span>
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
    <Card className="p-4 sm:p-5">
      <CardHeader title={title ?? `Most ${stat.label}`} sub={`Tournament leaders • ${stat.label.toLowerCase()}`} icon={<Medal size={14} />} />
      {top.length === 0 ? (
        <div className="mt-3">
          <Empty>No {stat.label.toLowerCase()} recorded yet.</Empty>
        </div>
      ) : (
        <ol className="mt-3 space-y-1">
          {top.map((r, i) => (
            <li key={r.player.id}>
              <Link
                href={`/tournaments/${t.id}/players/${r.player.id}`}
                className={`flex min-h-12 items-center gap-3 rounded-control px-2.5 py-2 transition-colors ${i === 0 ? "bg-gold-soft hover:bg-warning-muted" : "hover:bg-well"}`}
              >
                <span className={`w-4 text-center text-sm font-bold tabular-nums ${i === 0 ? "text-gold" : "text-subtle"}`}>{i + 1}</span>
                <Avatar name={r.player.name} accent={i === 0} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-ink">
                    {r.player.name}
                    {r.player.id === me?.id && <span className="text-brand-strong"> (You)</span>}
                  </span>
                  <span className="block truncate text-xs text-subtle">
                    {r.team.name} • {r.player.position}
                  </span>
                </span>
                <span className="text-right">
                  <span className="block font-display text-2xl leading-none font-bold text-ink tabular-nums">{r.totals[stat.key]}</span>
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
            <Link href={`${base}/rules`} className={btn("outline", "sm")}>
              <Scale /> Tie-breaker rules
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
            <Card key={g.letter} className="p-4 sm:p-5">
              <CardHeader
                icon={<span className="text-xs font-bold">{league ? "L" : `G${g.letter}`}</span>}
                title={league ? "League Table" : `Group ${g.letter}`}
                sub={`${t.venue} • ${(g.teams.length * (g.teams.length - 1)) / 2} fixtures`}
                action={
                  <Badge tone={g.complete ? "success" : "neutral"}>{g.complete ? (league ? "Final table" : `2 / ${g.teams.length} advanced`) : "In progress"}</Badge>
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
            <Network size={18} className="shrink-0 text-brand" /> Knockout only — there is no table. Every tie is on the bracket.
          </span>
          <Link href={`${base}/fixtures`} className={linkClass}>
            Open bracket <ChevronRight size={16} />
          </Link>
        </Card>
      )}

      <div className="mt-8">
        <SectionHeader title="Achievements" icon={<Trophy size={20} />} action={<span className="text-sm text-subtle">From match scoresheets</span>} />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {achievements.map((s, i) => (
          <Leaderboard key={s.key} stat={s} title={i === 0 && s.key === "goals" ? "Golden Boot" : undefined} />
        ))}
      </div>

      <div className="mt-8">
        <PlayersStats />
      </div>
    </>
  );
}
