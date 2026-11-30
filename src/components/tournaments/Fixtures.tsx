"use client";

import { useState } from "react";
import { CalendarDays, CircleCheck, Goal, Lock, Network, Users } from "lucide-react";
import { Card, CardHeader, Segmented, StatTile } from "@/components/ui";
import Bracket from "./Bracket";
import { PageHeader } from "./Console";
import { useMatchEditor } from "./MatchRow";
import PrintButton from "./PrintButton";
import { useTournament } from "./TournamentStore";

export default function Fixtures() {
  const { t, rounds, slots, groups, groupsLocked, myTeam } = useTournament();
  const { row, sheet } = useMatchEditor();
  const [stage, setStage] = useState("all");

  const played = slots.filter((s) => s.m.score);
  const goals = played.reduce((n, s) => n + s.m.score![0] + s.m.score![1], 0);
  // Still alive: everyone until the knockouts start, then whoever hasn't lost a knockout tie.
  const knockedOut = new Set(rounds.flat().flatMap((m) => (m.winner ? [m.a?.id === m.winner.id ? m.b?.id : m.a?.id] : [])));
  const groupOut = groups.flatMap((g) => (g.complete ? g.table.slice(2).map((r) => r.team.id) : []));
  const approved = t.teams.filter((x) => x.status === "approved");
  const alive = approved.filter((x) => !knockedOut.has(x.id) && !groupOut.includes(x.id)).length;

  const stages = [...new Set(slots.map((s) => (s.group !== undefined ? "Group stage" : s.stage)))];
  const inStage = (name: string) => slots.filter((s) => (s.group !== undefined ? "Group stage" : s.stage) === name);
  const shown = stage === "all" ? stages : [stage];

  return (
    <>
      <PageHeader
        eyebrow="Fixtures • Championship tree"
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
          note={`${approved.length - alive} eliminated`}
          progress={alive / Math.max(1, approved.length)}
          bar="bg-slate-900"
        />
        <StatTile
          label={`Total ${t.stats[0].label}`}
          icon={<Goal size={14} />}
          value={goals}
          note={`${(goals / Math.max(1, played.length)).toFixed(2)} per match`}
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

      {shown.map((name) => {
        const list = inStage(name);
        const lockedGroups = name === "Group stage" && groupsLocked;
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
