"use client";

import { useState } from "react";
import { Ban, CalendarDays, CircleCheck, Goal, Lock, Network, Users } from "lucide-react";
import { Button, Card, CardHeader, Segmented, StatTile, fieldClass } from "@/components/ui";
import Bracket from "./Bracket";
import { PageHeader } from "./Console";
import { useMatchEditor } from "./MatchRow";
import PrintButton from "./PrintButton";
import { useTournament } from "./TournamentStore";
import type { Team } from "@/lib/tournament-data";

export default function Fixtures() {
  const { t, rounds, slots, groups, groupsLocked, myTeam, out, disqualify } = useTournament();
  const { row, sheet } = useMatchEditor();
  const [stage, setStage] = useState("all");

  const played = slots.filter((s) => s.m.score);
  const goals = played.filter((s) => !s.forfeit).reduce((n, s) => n + s.m.score![0] + s.m.score![1], 0);
  // Still in it: not disqualified, not out of a completed group, not beaten in a knockout tie.
  const knockedOut = new Set(rounds.flat().flatMap((m) => (m.winner ? [m.a?.id === m.winner.id ? m.b?.id : m.a?.id] : [])));
  const groupOut = t.format === "groups" ? groups.flatMap((g) => (g.complete ? g.table.slice(2).map((r) => r.team.id) : [])) : [];
  const approved = t.teams.filter((x) => x.status === "approved");
  const alive = approved.filter((x) => !out.has(x.id) && !knockedOut.has(x.id) && !groupOut.includes(x.id)).length;
  const walkovers = slots.filter((s) => s.forfeit).length;

  // A league is listed by matchday; a group stage as one block; knockouts by round.
  const stageOf = (s: (typeof slots)[number]) => (s.group !== undefined && t.format === "groups" ? "Group stage" : s.stage);
  const stages = [...new Set(slots.map(stageOf))];
  const inStage = (name: string) => slots.filter((s) => stageOf(s) === name);
  const shown = stage === "all" ? stages : [stage];

  return (
    <>
      <PageHeader
        eyebrow={t.format === "league" ? "Fixtures • Round-robin league" : t.format === "groups" ? "Fixtures • Groups + knockout" : "Fixtures • Knockout"}
        title="Tournament Fixtures & Match Matrix"
        sub={`${t.name} • ${approved.length} squads • ${t.pitches} pitch${t.pitches > 1 ? "es" : ""} at ${t.venue}`}
        actions={
<PrintButton label="Print fixtures" />
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Total Matches" icon={<CalendarDays size={14} />} value={slots.length} unit="fixtures" note={`${stages.length} stages`} />
        <StatTile
          label="Completed"
          icon={<CircleCheck size={14} />}
          value={played.length}
          unit="matches"
          note={`${Math.round((played.length / Math.max(1, slots.length)) * 100)}% done • ${slots.length - played.length} to play`}
          progress={played.length / Math.max(1, slots.length)}
          bar="bg-emerald-500"
        />
        <StatTile
          label="Squads Remaining"
          icon={<Users size={14} />}
          value={alive}
          unit={`/ ${approved.length}`}
          note={t.format === "league" ? `${out.size} disqualified` : `${approved.length - alive} eliminated`}
          progress={alive / Math.max(1, approved.length)}
          bar="bg-slate-900"
        />
        <StatTile
          label={`Total ${t.stats[0].label.toLowerCase()}`}
          icon={<Goal size={14} />}
          value={goals}
          note={`${(goals / Math.max(1, played.length - walkovers)).toFixed(2)} per match${walkovers ? ` • ${walkovers} walkover${walkovers > 1 ? "s" : ""}` : ""}`}
          progress={1}
          bar="bg-blue-500"
        />
      </div>

      <div className="no-print mt-4">
        <Segmented
          label="Stage"
          value={stage}
          onChange={setStage}
          options={[
            { value: "all", label: `All matches (${slots.length})` },
            ...stages.map((s) => ({ value: s, label: `${s} (${inStage(s).length})` })),
          ]}
        />
      </div>

      {rounds.length > 0 && (
      <Card className="mt-4 p-4">
        <CardHeader
          icon={<Network size={14} />}
          title="Championship Knockout Tree"
          sub={groups.length ? `Top 2 of ${groups.length} groups • single elimination` : "Single elimination • approved teams in draw order"}
          action={
            <span className="flex items-center gap-3 text-[10px] text-slate-500">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-emerald-500" /> Advancing
              </span>
              {myTeam && (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-brand-orange" /> {myTeam.name}
                </span>
              )}
            </span>
          }
        />
        <div className="mt-4">
          <Bracket rounds={rounds} roundTimes={t.roundTimes} highlightId={myTeam?.id} cup={t.name} />
        </div>
      </Card>
      )}

      <Disqualify teams={approved.filter((x) => !out.has(x.id))} out={approved.filter((x) => out.has(x.id))} onDisqualify={disqualify} />

      {shown.map((name) => {
        const list = inStage(name);
        const lockedGroups = t.format === "groups" && name === "Group stage" && groupsLocked;
        return (
          <Card key={name} className="mt-4 p-4">
            <CardHeader
              title={name}
              sub={`${list.filter((s) => s.m.score).length} of ${list.length} played`}
              action={
                lockedGroups && (
                  <span className="flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                    <Lock size={11} /> Results final — knockouts underway
                  </span>
                )
              }
            />
            <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">{list.map((s) => row(s, myTeam?.id))}</div>
          </Card>
        );
      })}

      {sheet}
    </>
  );
}

function Disqualify({ teams, out, onDisqualify }: { teams: Team[]; out: Team[]; onDisqualify: (team: Team, reason: string) => void }) {
  return (
    <Card className="no-print mt-4 p-4">
      <CardHeader
        icon={<Ban size={14} />}
        title="No-shows & Disqualifications"
        sub="Record a no-show on any match below. A disqualified team forfeits every remaining fixture automatically — results already played stand."
      />
      <form
        className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[14rem_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const team = teams.find((x) => x.id === f.get("team"));
          const reason = String(f.get("reason")).trim();
          if (team && confirm(`Disqualify ${team.name}? Their remaining fixtures are awarded to opponents. This can't be undone.`)) {
            onDisqualify(team, reason);
            e.currentTarget.reset();
          }
        }}
      >
        <select name="team" required aria-label="Team to disqualify" defaultValue="" className={`${fieldClass} mt-0`}>
          <option value="" disabled>
            Choose team…
          </option>
          {teams.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
            </option>
          ))}
        </select>
        <input name="reason" maxLength={80} placeholder="Reason (e.g. ineligible player)" aria-label="Reason" className={`${fieldClass} mt-0`} />
        <Button variant="outline" size="sm" className="py-2!">
          <Ban size={13} /> Disqualify
        </Button>
      </form>
      {out.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {out.map((x) => (
            <span key={x.id} className="rounded-md bg-red-50 px-2 py-1 text-[11px] font-semibold text-red-700">
              {x.name} • DQ
            </span>
          ))}
        </div>
      )}
    </Card>
  );
}
