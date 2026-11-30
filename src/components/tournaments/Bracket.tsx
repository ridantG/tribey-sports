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

const line = "border-slate-300";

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
            <div className={`w-full rounded-lg border p-3 text-center ${champion ? "border-amber-200 bg-amber-50" : "border-dashed border-slate-200 bg-white"}`}>
              <Trophy size={18} className={`mx-auto ${champion ? "text-amber-600" : "text-slate-300"}`} />
              <div className={`mt-1 truncate text-xs font-semibold ${champion ? "text-slate-900" : "text-slate-400 italic"}`}>{champion?.name ?? "To be decided"}</div>
              {cup && <div className="truncate text-[10px] text-slate-500">{cup}</div>}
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
      <div className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">{title}</div>
      {sub && <div className="truncate text-[10px] text-slate-400">{sub}</div>}
    </div>
  );
}

function MatchBox({ m, highlightId }: { m: Match<Team>; highlightId?: string }) {
  const mine = !!highlightId && (m.a?.id === highlightId || m.b?.id === highlightId);
  return (
    <div className={`w-full overflow-hidden rounded-lg border bg-white text-[11px] ${mine ? "border-brand-orange ring-1 ring-brand-orange/30" : "border-slate-200"}`}>
      {[m.a, m.b].map((team, s) => {
        const won = !!team && m.winner?.id === team.id;
        return (
          <div key={s} className={`flex items-center gap-2 py-1.5 pr-2.5 ${s ? "border-t border-slate-100" : ""}`}>
            <span className={`h-4 w-1 shrink-0 rounded-r ${won ? "bg-emerald-500" : "bg-transparent"}`} />
            <span
              className={`min-w-0 flex-1 truncate ${
                !team
                  ? "text-slate-400 italic"
                  : `font-semibold ${m.winner && !won ? "text-slate-400" : team.id === highlightId ? "text-brand-orange" : "text-slate-800"}`
              }`}
            >
              {team?.name ?? "TBD"}
            </span>
            <span className={`font-bold tabular-nums ${won ? "text-slate-900" : "text-slate-400"}`}>{m.score?.[s] ?? ""}</span>
          </div>
        );
      })}
    </div>
  );
}
