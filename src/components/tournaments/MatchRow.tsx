"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { BarChart3, Check } from "lucide-react";
import { TeamMark } from "@/components/ui";
import type { Score } from "@/lib/bracket";
import type { Team } from "@/lib/tournament-data";
import MatchSheet from "./MatchSheet";
import { useTournament, type Slot } from "./TournamentStore";

type Props = {
  slot: Slot;
  highlightId?: string;
  /** Organiser: score inputs. Group matches may be drawn; knockouts may not. */
  onSave?: (s: Score) => void;
  onStats?: () => void;
  /** Organiser: record that a team didn't show. */
  onNoShow?: (teamId: string) => void;
};

export default function MatchRow({ slot, highlightId, onSave, onStats, onNoShow }: Props) {
  const { next, out } = useTournament();
  const { m } = slot;
  const [error, setError] = useState(false);
  const knockout = slot.group === undefined;
  const editable = onSave && m.a && m.b;
  const mine = !!highlightId && (m.a?.id === highlightId || m.b?.id === highlightId);

  const absent = slot.forfeit && (m.a?.id === slot.forfeit ? m.a : m.b);
  const [label, tone] = slot.forfeit
    ? ["Walkover", "bg-warning-soft text-warning"]
    : m.score
    ? ["Full time", "bg-well-strong text-muted"]
    : !m.a || !m.b
      ? ["TBD", "bg-well text-subtle"]
      : next?.key === slot.key
        ? ["Up next", "bg-brand-soft text-brand-strong"]
        : ["Scheduled", "bg-success-soft text-success"];

  const side = (team: Team | null, s: 0 | 1) => {
    const lost = !!m.winner && m.winner.id !== team?.id;
    return (
      <div className={`flex min-w-0 flex-1 items-center gap-2 ${s ? "flex-row-reverse text-right" : ""}`}>
        <TeamMark name={team?.name ?? "?"} accent={!!team && team.id === highlightId} />
        <span
          className={`min-w-0 truncate text-sm ${team ? "font-semibold" : "text-subtle italic"} ${lost ? "text-subtle" : "text-ink"} ${
            team && out.has(team.id) ? "line-through" : ""
          }`}
        >
          {team?.name ?? "TBD"}
        </span>
        {team && out.has(team.id) && <span className="shrink-0 rounded-chip bg-danger-soft px-1 text-xs font-bold text-danger">DQ</span>}
      </div>
    );
  };

  const input = (s: 0 | 1, team: Team) => (
    <input
      name={s ? "b" : "a"}
      type="number"
      min={0}
      max={99}
      required
      defaultValue={m.score?.[s]}
      aria-label={`${team.name} score`}
      className="w-10 rounded-chip bg-well-strong px-1 py-1 text-center text-sm font-bold tabular-nums outline-hidden focus:ring-2 focus:ring-brand/40"
    />
  );

  const body: ReactNode = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-xs text-subtle">
        <span className="flex items-center gap-2">
          <span className={`rounded-full px-1.5 py-0.5 font-semibold ${tone}`}>{label}</span>
          {slot.stage} • Pitch {slot.pitch}
        </span>
        <span className={slot.delayed ? "font-semibold text-warning" : ""}>
          {slot.when}
          {slot.delayed && " (delayed)"}
        </span>
      </div>
      <div className="mt-2.5 flex items-center gap-3">
        {side(m.a, 0)}
        {editable ? (
          <span className="flex shrink-0 items-center gap-1 text-subtle">
            {input(0, m.a!)}:{input(1, m.b!)}
          </span>
        ) : (
          <span className={`shrink-0 rounded-chip px-2.5 py-1 text-sm font-bold tabular-nums ${m.score ? "bg-well text-ink" : "text-xs text-subtle"}`}>
            {m.score ? `${m.score[0]} : ${m.score[1]}` : "vs"}
          </span>
        )}
        {side(m.b, 1)}
      </div>
      {absent && (
        <p className="mt-2 text-xs text-warning">
          {absent.name} {out.has(absent.id) ? "disqualified" : "didn't show"} — {m.winner?.name} win by walkover
        </p>
      )}
      {(editable || (onStats && m.score && !slot.forfeit)) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-line-soft pt-2">
          <span className={`text-xs ${error ? "text-danger" : "text-subtle"}`}>
            {error
              ? "No draws in knockouts — enter the penalty result"
              : slot.forfeit
                ? "Walkover — no player stats"
                : !editable
                ? "Result final"
                : m.score
                  ? "Result saved"
                  : "Enter the final score"}
          </span>
          <span className="flex items-center gap-3">
            {editable && onNoShow && !m.score && (
              <select
                aria-label="Record a no-show"
                value=""
                onChange={(e) => e.target.value && onNoShow(e.target.value)}
                className="rounded-chip border border-line bg-surface px-1.5 py-0.5 text-xs font-semibold text-muted"
              >
                <option value="">No-show…</option>
                <option value={m.a!.id}>{m.a!.name} absent</option>
                <option value={m.b!.id}>{m.b!.name} absent</option>
              </select>
            )}
            {onStats && m.score && !slot.forfeit && (
              <button type="button" onClick={onStats} className="flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink">
                <BarChart3 size={12} /> Player stats
              </button>
            )}
            {editable && (
              <button type="submit" className="flex items-center gap-1 text-xs font-semibold text-brand">
                <Check size={12} /> Save
              </button>
            )}
          </span>
        </div>
      )}
    </>
  );

  const cls = `rounded-control border p-3 ${mine ? "border-brand-line bg-brand-soft" : "border-line bg-surface"}`;
  if (!editable) return <div className={cls}>{body}</div>;
  return (
    <form
      className={cls}
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const score: [number, number] = [Number(f.get("a")), Number(f.get("b"))];
        const bad = knockout && score[0] === score[1];
        setError(bad);
        if (!bad) onSave(score);
      }}
    >
      {body}
    </form>
  );
}

/** Organiser match rows: score entry wired to the store, plus the per-player stats sheet. */
export function useMatchEditor() {
  const { t, slots, groupsLocked, out, saveScore, walkover, update } = useTournament();
  const [open, setOpen] = useState<string | null>(null);
  const slot = slots.find((s) => s.key === open);

  const row = (s: Slot, highlightId?: string) => (
    <MatchRow
      // remount (reset inputs) when the pairing or saved score changes
      key={`${s.key}:${s.m.a?.id}:${s.m.b?.id}:${s.m.score}`}
      slot={s}
      highlightId={highlightId}
      onSave={
        (s.group !== undefined && groupsLocked) || (s.forfeit && out.has(s.forfeit)) ? undefined : (score) => saveScore(s.key, score)
      }
      onStats={() => setOpen(s.key)}
      onNoShow={(id) => walkover(s, id)}
    />
  );

  const sheet = slot?.m.a && slot.m.b && (
    <Modal onClose={() => setOpen(null)}>
      <MatchSheet
        key={`${slot.key}:${slot.m.a.id}:${slot.m.b.id}`}
        title={`${slot.stage}: ${slot.m.a.name} vs ${slot.m.b.name}`}
        teams={[slot.m.a, slot.m.b]}
        score={slot.m.score}
        stats={t.stats}
        lines={t.matchStats[slot.key] ?? {}}
        onSave={(lines) => update((d) => ({ matchStats: { ...d.matchStats, [slot.key]: lines } }))}
        onClose={() => setOpen(null)}
      />
    </Modal>
  );

  return { row, sheet };
}

/** Native modal dialog: focus trap, Esc to close, backdrop. */
function Modal({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => ref.current?.showModal(), []);
  return (
    <dialog ref={ref} onClose={onClose} className="m-auto w-[calc(100%-2rem)] max-w-4xl bg-transparent p-0 backdrop:bg-ink/40">
      {children}
    </dialog>
  );
}
