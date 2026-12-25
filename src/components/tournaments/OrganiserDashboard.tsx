"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, ChevronRight, CircleCheck, Crown, Users } from "lucide-react";
import { Card, CardHeader, Empty, Segmented, btn, linkClass } from "@/components/ui";
import Announcements from "./Announcements";
import Bracket from "./Bracket";
import { PageHeader } from "./Console";
import { useMatchEditor } from "./MatchRow";
import MatchdayOps from "./MatchdayOps";
import { GroupTable, ScorersCard } from "./Standings";
import { CopyLinkButton } from "./Teams";
import { useTournament } from "./TournamentStore";

export default function OrganiserDashboard() {
  const { t, groups, rounds, slots, today, champion, update } = useTournament();
  const { row, sheet } = useMatchEditor();
  const [view, setView] = useState<"all" | "upcoming" | "done">("all");
  const [pool, setPool] = useState(groups[0]?.letter ?? "A");

  const base = `/tournaments/${t.id}`;
  const approved = t.teams.filter((x) => x.status === "approved");
  const pending = t.teams.filter((x) => x.status === "pending").length;
  const students = approved.reduce((n, x) => n + x.players.length, 0);
  const departments = new Set(approved.map((x) => x.department)).size;
  const played = slots.filter((s) => s.m.score).length;
  const todayDone = today.filter((s) => s.m.score).length;
  const toScore = today.length - todayDone;
  const shown = today.filter((s) => view === "all" || (view === "done") === !!s.m.score);
  const day = today[0]?.when.split(" • ")[0];
  const group = groups.find((g) => g.letter === pool);

  const todo: { icon: ReactNode; text: ReactNode; action: ReactNode }[] = [];
  if (champion)
    todo.push({
      icon: <Crown className="text-gold" />,
      text: `Tournament complete: ${champion.name} are champions`,
      action: (
        <Link href={`${base}/standings`} className={btn("outline", "sm")}>
          Final table
        </Link>
      ),
    });
  if (pending && t.status === "open")
    todo.push({
      icon: <Users className="text-warning" />,
      text: `${pending} team${pending > 1 ? "s" : ""} waiting for approval`,
      action: (
        <Link href={`${base}/teams`} className={btn("primary", "sm")}>
          Review
        </Link>
      ),
    });
  if (t.status === "live" && toScore)
    todo.push({
      icon: <CalendarClock className="text-brand" />,
      text: `${toScore} of ${day}'s ${today.length} matches still need a score`,
      action: (
        <a href="#today" className={btn("primary", "sm")}>
          Enter scores
        </a>
      ),
    });
  if (t.status === "open")
    todo.push({
      icon: <Users className="text-success" />,
      text: `Registration closes ${t.closes} • ${approved.length} of ${t.slots} places filled`,
      action: <CopyLinkButton />,
    });

  return (
    <>
      <PageHeader title={t.name} sub={`${t.sport} • ${t.dates} • ${t.venue}`} />

      <Card className="p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-ink">
            {played} of {slots.length} matches played
          </span>
          <span className="text-muted">
            {approved.length} teams • {students} students{departments ? ` from ${departments} departments` : ""}
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-well-strong" aria-hidden>
          <div className="h-full rounded-full bg-brand" style={{ width: `${(played / Math.max(1, slots.length)) * 100}%` }} />
        </div>

        <h2 className="mt-5 text-label font-semibold text-subtle uppercase">To do</h2>
        <ul className="mt-2 divide-y divide-line-soft">
          {todo.length ? (
            todo.map((x, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-2.5 first:pt-0 last:pb-0">
                <span className="shrink-0 [&_svg]:size-5">{x.icon}</span>
                <span className="min-w-0 flex-1 basis-[calc(100%-2rem)] text-sm font-medium text-ink sm:basis-0">{x.text}</span>
                <span className="pl-8 sm:pl-0">{x.action}</span>
              </li>
            ))
          ) : (
            <li className="flex items-center gap-3 text-sm text-muted">
              <CircleCheck size={20} className="text-success" /> All caught up. Nothing needs your attention.
            </li>
          )}
        </ul>
      </Card>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div id="today" className="scroll-mt-24">
          <Card className="p-4 sm:p-5">
            <CardHeader
              title={day ? `Matches • ${day}` : "Matches"}
              sub="Saving a score updates the table and the bracket"
              action={
                today.length > 0 && (
                  <Segmented
                    label="Filter matches"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "all", label: `All (${today.length})` },
                      { value: "upcoming", label: `To play (${toScore})` },
                      { value: "done", label: `Done (${todayDone})` },
                    ]}
                  />
                )
              }
            />
            <div className="mt-3 space-y-2">
              {shown.length ? (
                shown.map((s) => row(s))
              ) : (
                <Empty>{champion ? `Tournament complete: ${champion.name} are champions.` : today.length ? "No matches in this filter." : "Matches appear here once the draw is set."}</Empty>
              )}
            </div>
            <div className="mt-3 text-right">
              <Link href={`${base}/fixtures`} className={linkClass}>
                All matches <ChevronRight size={16} />
              </Link>
            </div>
          </Card>
          </div>

          {t.status === "live" && <MatchdayOps />}

          {group ? (
            <Card className="p-4 sm:p-5">
              <CardHeader
                title={t.format === "league" ? "League table" : "Group tables"}
                sub={t.format === "league" ? "Top of the table after the last matchday wins" : "Top 2 of each group reach the knockouts"}
                action={
                  groups.length > 1 && (
                    <Segmented label="Group" value={pool} onChange={setPool} options={groups.map((g) => ({ value: g.letter, label: `Pool ${g.letter}` }))} />
                  )
                }
              />
              <div className="mt-2">
                <GroupTable group={group} />
              </div>
              <div className="mt-3 text-right">
                <Link href={`${base}/standings`} className={linkClass}>
                  Full table & stats <ChevronRight size={16} />
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="p-4 sm:p-5">
              <CardHeader title="Bracket" sub="Approved teams in draw order" />
              <div className="mt-3">
                <Bracket rounds={rounds} roundTimes={t.roundTimes} cup={t.name} />
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Announcements
            title="Updates"
            items={t.announcements}
            onPost={(text) => update((d) => ({ announcements: [{ id: crypto.randomUUID(), text, at: "Just now" }, ...d.announcements] }))}
          />
          <ScorersCard />
        </div>
      </div>

      {sheet}
    </>
  );
}
