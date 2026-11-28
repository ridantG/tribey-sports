"use client";

import { useState } from "react";
import { ClipboardPen, X } from "lucide-react";
import { Button, Card } from "@/components/ui";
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
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <ClipboardPen size={16} className="text-brand-orange" /> Match sheet — {title}
          </h3>
          <p className="text-[11px] text-slate-500">Enter each player&apos;s stats. Leave blank for zero. Players see these on their profile.</p>
        </div>
        <button type="button" aria-label="Close match sheet" onClick={onClose} className="text-slate-500 hover:text-slate-900">
          <X size={16} />
        </button>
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
                  <span className="text-sm font-semibold text-slate-900">{team.name}</span>
                  <span className={`text-[11px] ${mismatch ? "text-amber-700" : "text-slate-500"}`}>
                    {primary.label}: {sums[side]}
                    {score && ` / score ${score[side]}`}
                    {mismatch && " — check (own goals?)"}
                  </span>
                </div>
                <table className="mt-2 w-full text-xs">
                  <thead className="text-[10px] tracking-wide text-slate-500 uppercase">
                    <tr>
                      <th className="py-1 text-left font-semibold">Player</th>
                      {stats.map((s) => (
                        <th key={s.key} title={s.label} className="py-1 font-semibold">
                          {s.short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {team.players.map((p) => (
                      <tr key={p.id}>
                        <td className="py-1.5 pr-2">
                          <span className="block truncate font-medium text-slate-800">{p.name}</span>
                          <span className="block text-[10px] text-slate-500">{p.position}</span>
                        </td>
                        {stats.map((s) => (
                          <td key={s.key} className="py-1.5 text-center">
                            <input
                              name={`${p.id}:${s.key}`}
                              type="number"
                              min={0}
                              max={99}
                              defaultValue={lines[p.id]?.[s.key] || ""}
                              aria-label={`${p.name} ${s.label}`}
                              className="w-11 rounded-md bg-slate-100 px-1 py-1 text-center font-semibold outline-hidden focus:ring-2 focus:ring-brand-orange/40"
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
        <div className="mt-4 flex items-center justify-end gap-3 border-t border-slate-100 pt-3">
          {saved && <span className="text-xs font-medium text-emerald-700">Saved — player profiles updated.</span>}
          <Button variant="accent" size="sm" className="py-2!">
            Save player stats
          </Button>
        </div>
      </form>
    </Card>
  );
}
