"use client";

import { useState } from "react";
import { BarChart3, Check } from "lucide-react";
import { roundName, type Match, type Score } from "@/lib/bracket";
import type { Team } from "@/lib/tournament-data";

type Props = {
  rounds: Match<Team>[][];
  roundTimes: string[];
  highlightId?: string;
  /** When set, played-able matches get score inputs (organiser view). */
  onScore?: (round: number, match: number, score: Score) => void;
  /** Organiser: open the per-player match sheet for a played match. */
  onStats?: (round: number, match: number) => void;
};

export default function Bracket({ rounds, roundTimes, highlightId, onScore, onStats }: Props) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {rounds.map((round, r) => (
        <div key={r} className="flex min-w-56 flex-1 flex-col">
          <div className="mb-2">
            <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">{roundName(round.length)}</div>
            <div className="text-[11px] text-slate-500">{roundTimes[r]}</div>
          </div>
          <div className="flex flex-1 flex-col justify-around gap-3">
            {round.map((m, i) => (
              <MatchCard
                // remount (reset score inputs) when the pairing or saved result changes
                key={`${i}:${m.a?.id}:${m.b?.id}:${m.score}`}
                match={m}
                highlightId={highlightId}
                onScore={onScore && m.a && m.b ? (s) => onScore(r, i, s) : undefined}
                onStats={onStats && m.winner ? () => onStats(r, i) : undefined}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function MatchCard({
  match,
  highlightId,
  onScore,
  onStats,
}: {
  match: Match<Team>;
  highlightId?: string;
  onScore?: (s: Score) => void;
  onStats?: () => void;
}) {
  const [error, setError] = useState(false);
  const mine = highlightId && (match.a?.id === highlightId || match.b?.id === highlightId);

  const row = (team: Team | null, side: 0 | 1) => {
    const won = !!team && match.winner?.id === team.id;
    const lost = !!match.winner && !won;
    return (
      <div className={`flex items-center gap-2 px-3 py-2 text-xs ${side ? "border-t border-slate-100" : ""}`}>
        <span
          className={`min-w-0 flex-1 truncate ${team ? "font-semibold" : "text-slate-400 italic"} ${
            lost ? "text-slate-400" : team?.id === highlightId ? "text-brand-orange" : "text-slate-900"
          }`}
        >
          {team?.name ?? "TBD"}
        </span>
        {onScore ? (
          <input
            name={side ? "b" : "a"}
            type="number"
            min={0}
            max={99}
            required
            defaultValue={match.score?.[side]}
            aria-label={`${team?.name} score`}
            className="w-10 rounded-md bg-slate-100 px-1.5 py-0.5 text-center text-xs font-bold outline-hidden focus:ring-2 focus:ring-brand-orange/40"
          />
        ) : (
          <span className={`w-5 text-right font-bold tabular-nums ${won ? "text-brand-orange" : "text-slate-500"}`}>
            {match.score?.[side] ?? ""}
          </span>
        )}
      </div>
    );
  };

  const card = `overflow-hidden rounded-xl border bg-white ${mine ? "border-brand-orange ring-1 ring-brand-orange" : "border-slate-200"}`;

  if (!onScore) {
    return (
      <div className={card}>
        {row(match.a, 0)}
        {row(match.b, 1)}
      </div>
    );
  }

  return (
    <form
      className={card}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const a = Number(f.get("a"));
        const b = Number(f.get("b"));
        setError(a === b);
        if (a !== b) onScore([a, b]);
      }}
    >
      {row(match.a, 0)}
      {row(match.b, 1)}
      <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-3 py-1.5">
        <span className={`text-[10px] ${error ? "text-red-600" : "text-slate-500"}`}>
          {error ? "No draws — enter the penalty result" : match.winner ? "Result saved" : "Enter final score"}
        </span>
        <span className="flex gap-3">
          {onStats && (
            <button type="button" onClick={onStats} className="flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900">
              <BarChart3 size={12} /> Player stats
            </button>
          )}
          <button type="submit" className="flex items-center gap-1 text-[11px] font-semibold text-brand-orange">
            <Check size={12} /> Save
          </button>
        </span>
      </div>
    </form>
  );
}
