"use client";

import { useState } from "react";
import { BarChart3, Check } from "lucide-react";
import Modal from "@/components/Modal";
import { Badge, Button, TeamMark, numberFieldClass, type BadgeTone } from "@/components/ui";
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

/** One fixture as a two-line scoreboard: each team on its own row with its score on the right. */
export default function MatchRow({ slot, highlightId, onSave, onStats, onNoShow }: Props) {
  const { next, out } = useTournament();
  const { m } = slot;
  const [error, setError] = useState(false);
  const knockout = slot.group === undefined;
  const editable = onSave && m.a && m.b;
  const mine = !!highlightId && (m.a?.id === highlightId || m.b?.id === highlightId);

  const absent = slot.forfeit && (m.a?.id === slot.forfeit ? m.a : m.b);
  const [label, tone]: [string, BadgeTone] = slot.forfeit
    ? ["Walkover", "warning"]
    : m.score
      ? ["Full time", "neutral"]
      : !m.a || !m.b
        ? ["TBD", "neutral"]
        : next?.key === slot.key
          ? ["Up next", "brand"]
          : ["Scheduled", "success"];

  const side = (team: Team | null, s: 0 | 1) => {
    const won = !!team && m.winner?.id === team.id;
    const lost = !!m.winner && !won;
    const dq = !!team && out.has(team.id);
    return (
      <div className="flex min-h-9 items-center gap-3">
        <TeamMark name={team?.name ?? "?"} accent={!!team && team.id === highlightId} />
        <span
          className={`min-w-0 flex-1 text-sm break-words ${!team ? "text-subtle italic" : lost ? "font-medium text-subtle" : "font-semibold text-ink"} ${dq ? "line-through" : ""}`}
        >
          {team?.name ?? "TBD"}
          {won && <span className="sr-only"> (winner)</span>}
        </span>
        {dq && <Badge tone="danger">DQ</Badge>}
        {editable ? (
          <input
            name={s ? "b" : "a"}
            type="number"
            inputMode="numeric"
            min={0}
            max={99}
            required
            defaultValue={m.score?.[s]}
            aria-label={`${team!.name} score`}
            className={numberFieldClass}
          />
        ) : (
          <span className={`w-11 text-center font-display text-2xl leading-none font-bold tabular-nums ${won ? "text-ink" : "text-subtle"}`}>
            {m.score ? m.score[s] : "–"}
          </span>
        )}
      </div>
    );
  };

  const status = error
    ? "No draws in knockouts — enter the penalty result"
    : slot.forfeit
      ? "Walkover — no player stats"
      : !editable
        ? "Result final"
        : m.score
          ? "Result saved"
          : "Enter the final score";

  const body = (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-subtle">
        <span className="flex items-center gap-2">
          <Badge tone={tone}>{label}</Badge>
          {slot.stage} • Pitch {slot.pitch}
        </span>
        <span className={slot.delayed ? "font-semibold text-warning" : ""}>
          {slot.when}
          {slot.delayed && " (delayed)"}
        </span>
      </div>
      <div className="mt-2.5 space-y-1.5">
        {side(m.a, 0)}
        {side(m.b, 1)}
      </div>
      {absent && (
        <p className="mt-2 text-xs text-warning">
          {absent.name} {out.has(absent.id) ? "disqualified" : "didn't show"} — {m.winner?.name} win by walkover
        </p>
      )}
      {(editable || (onStats && m.score && !slot.forfeit)) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
          <span aria-live="polite" className={`text-xs ${error ? "font-medium text-danger" : "text-subtle"}`}>
            {status}
          </span>
          <span className="flex flex-wrap items-center gap-1.5">
            {editable && onNoShow && !m.score && (
              <select
                aria-label="Record a no-show"
                value=""
                onChange={(e) => e.target.value && onNoShow(e.target.value)}
                className="h-7 rounded-full border border-line-strong bg-surface px-2.5 text-xs font-semibold text-body transition-colors hover:border-field-line"
              >
                <option value="">No-show…</option>
                <option value={m.a!.id}>{m.a!.name} absent</option>
                <option value={m.b!.id}>{m.b!.name} absent</option>
              </select>
            )}
            {onStats && m.score && !slot.forfeit && (
              <Button type="button" variant="ghost" size="xs" onClick={onStats}>
                <BarChart3 /> Player stats
              </Button>
            )}
            {editable && (
              <Button type="submit" variant={m.score ? "outline" : "accent"} size="xs">
                <Check /> {m.score ? "Update" : "Save"}
              </Button>
            )}
          </span>
        </div>
      )}
    </>
  );

  const cls = `rounded-control border p-3 transition-colors sm:p-4 ${mine ? "border-brand-line bg-brand-soft/60" : "border-line bg-surface"}`;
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
    <Modal label="Match sheet" onClose={() => setOpen(null)}>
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
