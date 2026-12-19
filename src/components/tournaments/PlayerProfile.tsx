"use client";

import Link from "next/link";
import { ChevronLeft, GraduationCap, Hash, Shirt } from "lucide-react";
import { Avatar, Badge, Card } from "@/components/ui";
import { leaders } from "@/lib/stats";
import { useTournament } from "./TournamentStore";

export default function PlayerProfile({ playerId }: { playerId: string }) {
  const { t, records, me } = useTournament();
  const base = `/tournaments/${t.id}`;
  const rec = records.get(playerId);

  const back = (
    <Link href={`${base}/standings#players`} className="inline-flex items-center gap-1 text-sm font-semibold text-subtle hover:text-ink">
      <ChevronLeft size={14} /> All players
    </Link>
  );

  if (!rec) {
    return (
      <div className="space-y-3">
        {back}
        <Card className="p-6 text-center text-sm text-subtle">This player isn&apos;t registered in {t.name}.</Card>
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

      <Card className="flex flex-wrap items-center gap-4 p-5">
        <Avatar name={p.name} accent className="h-16 w-16 text-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-2xl font-semibold text-ink">{p.name}</h2>
            {p.id === me?.id && <Badge tone="solid">You</Badge>}
            {p.id === team.captainId && <Badge>Captain</Badge>}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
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
          <div className="text-right">
            <div className="text-label font-semibold text-muted uppercase">{primary.label} rank</div>
            <div className="text-3xl font-semibold text-brand">#{rank}</div>
            <div className="text-xs text-subtle">of {confirmed.length} players</div>
          </div>
        )}
      </Card>

      {team.status !== "approved" && (
        <Card className="p-4 text-sm text-muted">
          {team.name} is <b>{team.status}</b> — stats start counting once the team is confirmed and plays its first match.
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {tiles.map((tile, i) => (
          <div
            key={tile.label}
            className={`rounded-card border p-3 ${i === 3 ? "border-brand-line bg-brand-soft" : "border-line-soft bg-surface"}`}
          >
            <div className={`text-label font-semibold uppercase ${i === 3 ? "text-brand" : "text-subtle"}`}>{tile.label}</div>
            <div className={`mt-1 text-2xl leading-tight font-semibold ${i === 3 ? "text-brand" : "text-ink"}`}>{tile.value}</div>
          </div>
        ))}
      </div>

      <Card className="p-4">
        <h3 className="font-semibold text-ink">Match log</h3>
        {rec.games.length === 0 ? (
          <p className="mt-3 text-sm text-subtle">No matches played yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="text-label text-subtle uppercase">
                <tr>
                  <th className="py-2 font-semibold">Stage</th>
                  <th className="py-2 font-semibold">Opponent</th>
                  <th className="py-2 font-semibold">Result</th>
                  {t.stats.map((s) => (
                    <th key={s.key} title={s.label} className="py-2 text-center font-semibold">
                      {s.short}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line-soft">
                {rec.games.map((g) => (
                  <tr key={g.key}>
                    <td className="py-2 pr-3 text-muted">{g.stage}</td>
                    <td className="py-2 pr-3 font-medium text-ink">{g.opponent.name}</td>
                    <td className="py-2 pr-3">
                      <Badge tone={g.won ? "green" : "neutral"}>
                        {g.won ? "W" : g.score[0] === g.score[1] ? "D" : "L"} {g.score[0]}–{g.score[1]}
                      </Badge>
                    </td>
                    {t.stats.map((s) => (
                      <td key={s.key} className={`py-2 text-center tabular-nums ${g.line[s.key] ? "font-bold text-ink" : "text-subtle"}`}>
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
