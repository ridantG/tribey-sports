"use client";

import Link from "next/link";
import { ChevronLeft, GraduationCap, Hash, Shirt } from "lucide-react";
import { Avatar, Badge, Card, Empty, labelClass, tableBody, tableHead } from "@/components/ui";
import { leaders } from "@/lib/stats";
import { useTournament } from "./TournamentStore";

export default function PlayerProfile({ playerId }: { playerId: string }) {
  const { t, records, me } = useTournament();
  const base = `/tournaments/${t.id}`;
  const rec = records.get(playerId);

  const back = (
    <Link href={`${base}/standings#players`} className="-ml-2 inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-sm font-semibold text-muted transition-colors hover:bg-well-strong hover:text-ink">
      <ChevronLeft size={16} /> All players
    </Link>
  );

  if (!rec) {
    return (
      <div className="space-y-3">
        {back}
        <Empty>This player isn&apos;t registered in {t.name}.</Empty>
      </div>
    );
  }

  const { player: p, team } = rec;
  const primary = t.stats[0];
  const confirmed = [...records.values()].filter((r) => r.team.status === "approved");
  const rank = leaders(confirmed, primary.key, Infinity).findIndex((r) => r.player.id === p.id) + 1;
  const tiles = [
    { label: "Matches", value: rec.played },
    { label: "Wins", value: rec.won },
    { label: "Win rate", value: rec.played ? `${Math.round((rec.won / rec.played) * 100)}%` : "–" },
    ...t.stats.map((s) => ({ label: s.label, value: rec.totals[s.key] })),
  ];

  return (
    <div className="space-y-4">
      {back}

      <Card className="flex flex-wrap items-center gap-4 p-5 sm:gap-5 sm:p-6">
        <Avatar name={p.name} accent className="h-16 w-16 text-xl sm:h-20 sm:w-20 sm:text-2xl" />
        <div className="min-w-0 flex-1 basis-52">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-3xl leading-tight font-bold text-ink sm:text-4xl">{p.name}</h1>
            {p.id === me?.id && <Badge tone="solid">You</Badge>}
            {p.id === team.captainId && <Badge>Captain</Badge>}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <span className="flex items-center gap-1.5">
              <Hash size={13} className="text-brand" /> {p.rollNo}
            </span>
            <span className="flex items-center gap-1.5">
              <GraduationCap size={13} className="text-brand" /> {p.department} • Year {p.year}
            </span>
            <span className="flex items-center gap-1.5">
              <Shirt size={13} className="text-brand" /> {p.position} • {team.name}
            </span>
          </div>
        </div>
        {rank > 0 && (
          <div className="flex w-full items-center justify-between gap-3 border-t border-line-soft pt-4 sm:block sm:w-auto sm:border-0 sm:pt-0 sm:text-right">
            <div className={labelClass}>{primary.label} rank</div>
            <div className="font-display text-5xl leading-none font-bold text-brand">#{rank}</div>
            <div className="text-xs text-subtle">of {confirmed.length} players</div>
          </div>
        )}
      </Card>

      {team.status !== "approved" && (
        <Card className="p-4 text-sm text-muted sm:p-5">
          {team.name} is <b>{team.status}</b> — stats start counting once the team is confirmed and plays its first match.
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {tiles.map((tile, i) => (
          <div
            key={tile.label}
            className={`rounded-card border p-3 sm:p-4 ${i === 3 ? "border-brand-line bg-brand-soft" : "border-line bg-surface shadow-card"}`}
          >
            <div className={`text-label font-semibold uppercase ${i === 3 ? "text-brand-strong" : "text-subtle"}`}>{tile.label}</div>
            <div className={`mt-1 font-display text-display font-bold tabular-nums ${i === 3 ? "text-brand-strong" : "text-ink"}`}>{tile.value}</div>
          </div>
        ))}
      </div>

      <Card className="p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-ink">Match log</h2>
        {rec.games.length === 0 ? (
          <div className="mt-3">
            <Empty>No matches played yet.</Empty>
          </div>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className={tableHead}>
                <tr>
                  <th>Stage</th>
                  <th>Opponent</th>
                  <th>Result</th>
                  {t.stats.map((s) => (
                    <th key={s.key} title={s.label} className="text-center">
                      {s.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className={tableBody}>
                {rec.games.map((g) => (
                  <tr key={g.key}>
                    <td className="pr-3 text-muted">{g.stage}</td>
                    <td className="pr-3 font-medium text-ink">{g.opponent.name}</td>
                    <td className="pr-3">
                      <Badge tone={g.won ? "success" : "neutral"}>
                        {g.won ? "W" : g.score[0] === g.score[1] ? "D" : "L"} {g.score[0]}–{g.score[1]}
                      </Badge>
                    </td>
                    {t.stats.map((s) => (
                      <td key={s.key} className={`text-center tabular-nums ${g.line[s.key] ? "font-bold text-ink" : "text-subtle"}`}>
                        {g.line[s.key] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
