import { Trophy } from "lucide-react";
import { roundName, type Match } from "@/lib/bracket";
import type { Team } from "@/lib/tournament-data";

type Props = {
  rounds: Match<Team>[][];
  roundTimes: string[];
  highlightId?: string;
  /** Caption under the champion card, e.g. the tournament name. */
  cup?: string;
};

const line = "border-line-strong";

/**
 * Read-only knockout tree. Every match cell takes an equal share of its column's
 * height, so a next-round match sits exactly level with the midpoint of the pair
 * feeding it; the stubs and the pair's vertical bar draw the connectors.
 */
export default function Bracket({ rounds, roundTimes, highlightId, cup }: Props) {
  const champion = rounds.at(-1)?.[0].winner;
  return (
    <div className="overflow-x-auto pb-1">
      <div className="flex min-w-max">
        {rounds.map((round, r) => (
          <div key={r} className="flex w-52 flex-col">
            <ColumnHead title={roundName(round.length)} sub={roundTimes[r]} indent={r > 0} />
            <div className="flex flex-1 flex-col">
              {Array.from({ length: Math.ceil(round.length / 2) }, (_, p) => round.slice(p * 2, p * 2 + 2)).map((pair, p) => (
                <div key={p} className="relative flex flex-1 flex-col">
                  {pair.map((m, i) => (
                    <div key={i} className={`relative flex flex-1 items-center py-2 pr-4 ${r > 0 ? "pl-4" : ""}`}>
                      {r > 0 && <span className={`absolute top-1/2 left-0 w-4 border-t ${line}`} />}
                      <span className={`absolute top-1/2 right-0 w-4 border-t ${line}`} />
                      <MatchBox m={m} highlightId={highlightId} />
                    </div>
                  ))}
                  {pair.length === 2 && <span className={`absolute top-1/4 right-0 bottom-1/4 border-r ${line}`} />}
                </div>
              ))}
            </div>
          </div>
        ))}
        <div className="flex w-44 flex-col">
          <ColumnHead title="Champion" indent />
          <div className="relative flex flex-1 items-center pl-4">
            <span className={`absolute top-1/2 left-0 w-4 border-t ${line}`} />
            <div className={`w-full rounded-control border p-3 text-center ${champion ? "border-gold-line bg-gold-soft" : "border-dashed border-line bg-surface"}`}>
              <Trophy size={18} className={`mx-auto ${champion ? "text-gold" : "text-faint"}`} />
              <div className={`mt-1 truncate text-sm font-semibold ${champion ? "text-ink" : "text-subtle italic"}`}>{champion?.name ?? "To be decided"}</div>
              {cup && <div className="truncate text-xs text-subtle">{cup}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ColumnHead({ title, sub, indent }: { title: string; sub?: string; indent?: boolean }) {
  return (
    <div className={`mb-2 h-8 ${indent ? "pl-4" : ""}`}>
      <div className="text-label font-semibold text-subtle uppercase">{title}</div>
      {sub && <div className="truncate text-xs text-subtle">{sub}</div>}
    </div>
  );
}

function MatchBox({ m, highlightId }: { m: Match<Team>; highlightId?: string }) {
  const mine = !!highlightId && (m.a?.id === highlightId || m.b?.id === highlightId);
  return (
    <div className={`w-full overflow-hidden rounded-control border bg-surface text-xs ${mine ? "border-brand ring-1 ring-brand-line" : "border-line"}`}>
      {[m.a, m.b].map((team, s) => {
        const won = !!team && m.winner?.id === team.id;
        return (
          <div key={s} className={`flex items-center gap-2 py-1.5 pr-2.5 ${s ? "border-t border-line-soft" : ""}`}>
            <span className={`h-4 w-1 shrink-0 rounded-r-chip ${won ? "bg-success-solid" : "bg-transparent"}`} />
            <span
              className={`min-w-0 flex-1 truncate ${
                !team
                  ? "text-subtle italic"
                  : `font-semibold ${m.winner && !won ? "text-subtle" : team.id === highlightId ? "text-brand" : "text-ink"}`
              }`}
            >
              {team?.name ?? "TBD"}
            </span>
            <span className={`font-bold tabular-nums ${won ? "text-ink" : "text-subtle"}`}>{m.score?.[s] ?? ""}</span>
          </div>
        );
      })}
    </div>
  );
}
