"use client";

import { useState } from "react";
import { ClipboardPen, X } from "lucide-react";
import { Button, Card, numberFieldClass, tableBody, tableHead } from "@/components/ui";
import type { StatDef, Team } from "@/lib/tournament-data";

type Lines = Record<string, Record<string, number>>;

type Props = {
  title: string;
  teams: [Team, Team];
  score: [number, number] | null;
  stats: StatDef[];
  lines: Lines;
  onSave: (lines: Lines) => void;
  onClose: () => void;
};

/** Organiser's per-player stat entry for one match. */
export default function MatchSheet({ title, teams, score, stats, lines, onSave, onClose }: Props) {
  const primary = stats[0];
  const total = (team: Team, get: (pid: string) => number) => team.players.reduce((n, p) => n + get(p.id), 0);
  const [sums, setSums] = useState(() => teams.map((team) => total(team, (pid) => lines[pid]?.[primary.key] ?? 0)));
  const [saved, setSaved] = useState(false);

  const read = (form: HTMLFormElement) => {
    const f = new FormData(form);
    return (pid: string, key: string) => Math.max(0, Math.floor(Number(f.get(`${pid}:${key}`)) || 0));
  };

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
            <ClipboardPen size={18} className="shrink-0 text-brand" /> Match sheet — {title}
          </h2>
          <p className="mt-0.5 text-sm text-subtle">Enter each player&apos;s stats. Leave blank for zero. Players see these on their profile.</p>
        </div>
        <Button type="button" variant="ghost" size="sm" icon aria-label="Close match sheet" onClick={onClose}>
          <X />
        </Button>
      </div>

      <form
        className="mt-3"
        onInput={(e) => {
          const get = read(e.currentTarget);
          setSums(teams.map((team) => total(team, (pid) => get(pid, primary.key))));
          setSaved(false);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const get = read(e.currentTarget);
          const next: Lines = {};
          for (const team of teams)
            for (const p of team.players)
              for (const s of stats) {
                const v = get(p.id, s.key);
                if (v) (next[p.id] ??= {})[s.key] = v;
              }
          onSave(next);
          setSaved(true);
        }}
      >
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {teams.map((team, side) => {
            const mismatch = score && sums[side] !== score[side];
            return (
              <div key={team.id}>
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-semibold text-ink">{team.name}</span>
                  <span className={`text-xs ${mismatch ? "text-warning" : "text-subtle"}`}>
                    {primary.label}: {sums[side]}
                    {score && ` / score ${score[side]}`}
                    {mismatch && " — check (own goals?)"}
                  </span>
                </div>
                <table className="mt-2 w-full text-sm">
                  <thead className={tableHead}>
                    <tr>
                      <th className="text-left">Player</th>
                      {stats.map((s) => (
                        <th key={s.key} title={s.label}>
                          {s.short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className={tableBody}>
                    {team.players.map((p) => (
                      <tr key={p.id}>
                        <td className="pr-2">
                          <span className="block truncate font-medium text-ink">{p.name}</span>
                          <span className="block text-xs text-subtle">{p.position}</span>
                        </td>
                        {stats.map((s) => (
                          <td key={s.key} className="text-center">
                            <input
                              name={`${p.id}:${s.key}`}
                              type="number"
                              min={0}
                              max={99}
                              defaultValue={lines[p.id]?.[s.key] || ""}
                              aria-label={`${p.name} ${s.label}`}
                              inputMode="numeric"
                              className={numberFieldClass}
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex items-center justify-end gap-3 border-t border-line-soft pt-3">
          {saved && <span role="status" className="text-sm font-medium text-success">Saved — player profiles updated.</span>}
          <Button variant="accent" size="sm">
            Save player stats
          </Button>
        </div>
      </form>
    </Card>
  );
}
