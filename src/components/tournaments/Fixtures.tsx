"use client";

import { useState } from "react";
import { Lock, Network } from "lucide-react";
import { Badge, Card, CardHeader, Segmented } from "@/components/ui";
import Bracket from "./Bracket";
import { PageHeader } from "./Console";
import { useMatchEditor } from "./MatchRow";
import PrintButton from "./PrintButton";
import { useTournament } from "./TournamentStore";

export default function Fixtures() {
  const { t, rounds, slots, groups, groupsLocked, myTeam, out } = useTournament();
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
        title="Matches"
        sub={`${played.length} of ${slots.length} played • ${alive} of ${approved.length} teams still in • ${goals} ${t.stats[0].label.toLowerCase()}${walkovers ? ` • ${walkovers} walkover${walkovers > 1 ? "s" : ""}` : ""}`}
        actions={<PrintButton label="Print fixtures" />}
      />

      <div className="no-print">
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
          title="Bracket"
          sub={groups.length ? `Top 2 of ${groups.length} groups • single elimination` : "Single elimination • approved teams in draw order"}
          action={
            <span className="flex items-center gap-3 text-xs text-muted">
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-success-solid" /> Advancing
              </span>
              {myTeam && (
                <span className="flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-brand" /> {myTeam.name}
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
                  <Badge tone="neutral">
                    <Lock size={12} /> Results final — knockouts underway
                  </Badge>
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
