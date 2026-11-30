"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, ChevronRight, GraduationCap, Link2, Megaphone, RotateCcw, Swords, Users } from "lucide-react";
import { Button, Card, CardHeader, Segmented, StatTile } from "@/components/ui";
import type { Team } from "@/lib/tournament-data";
import Announcements from "./Announcements";
import Bracket from "./Bracket";
import { PageHeader } from "./Console";
import { useMatchEditor } from "./MatchRow";
import RegistrationsTable from "./RegistrationsTable";
import MatchdayOps from "./MatchdayOps";
import { GroupTable, ScorersCard } from "./Standings";
import { useTournament } from "./TournamentStore";

export default function OrganiserDashboard() {
  const { t, groups, rounds, slots, today, next, champion, update, reset } = useTournament();
  const { row, sheet } = useMatchEditor();
  const [view, setView] = useState<"all" | "upcoming" | "done">("all");
  const [pool, setPool] = useState(groups[0]?.letter ?? "A");
  const [copied, setCopied] = useState(false);

  const approved = t.teams.filter((x) => x.status === "approved");
  const pending = t.teams.filter((x) => x.status === "pending").length;
  const students = approved.flatMap((x) => x.players);
  const departments = new Set(approved.map((x) => x.department)).size;
  const played = slots.filter((s) => s.m.score).length;
  const todayDone = today.filter((s) => s.m.score).length;
  const shown = today.filter((s) => view === "all" || (view === "done") === !!s.m.score);
  const latest = t.announcements[0];
  const group = groups.find((g) => g.letter === pool);

  const patchTeam = (id: string, patch: (x: Team) => Partial<Team>) =>
    update((d) => ({ teams: d.teams.map((x) => (x.id === id ? { ...x, ...patch(x) } : x)) }));

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${location.origin}/tournaments/${t.id}/register`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <PageHeader
        eyebrow={`${t.college} • ${t.sport}`}
        title="Overview"
        sub={`${t.dates} • ${t.venue} • ${t.awards}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={copyLink}>
              <Link2 size={13} /> {copied ? "Link copied!" : "Copy registration link"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              title="Restore the original mock data"
              onClick={() => confirm("Reset all registrations, results and stats to the demo data?") && reset()}
            >
              <RotateCcw size={13} /> Reset demo
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile
          label="Teams Registered"
          icon={<Users size={14} />}
          value={approved.length}
          unit={`/ ${t.slots}`}
          note={`${pending} pending approval • closes ${t.closes}`}
          progress={approved.length / t.slots}
          bar="bg-emerald-500"
        />
        <StatTile
          label="Matches Played"
          icon={<Swords size={14} />}
          value={played}
          unit={`/ ${slots.length}`}
          note={champion ? `Champion: ${champion.name}` : `${Math.round((played / Math.max(1, slots.length)) * 100)}% • ${next?.stage ?? "awaiting draw"}`}
          progress={played / Math.max(1, slots.length)}
          bar="bg-slate-900"
        />
        <StatTile
          label={next ? `Schedule • ${next.when.split(" • ")[0]}` : "Schedule"}
          icon={<CalendarClock size={14} />}
          value={today.length}
          unit="fixtures"
          note={today.length ? `${todayDone} done • ${today.length - todayDone} upcoming` : "Nothing scheduled"}
          progress={today.length ? todayDone / today.length : 0}
        />
        <StatTile
          label="Students Playing"
          icon={<GraduationCap size={14} />}
          value={students.length}
          unit="students"
          note={
            students.length
              ? `${departments} departments • years ${Math.min(...students.map((p) => p.year))}–${Math.max(...students.map((p) => p.year))}`
              : "No approved squads yet"
          }
        />
      </div>

      {t.status === "live" && <MatchdayOps />}

      {latest && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Megaphone size={15} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-slate-800">
              <span className="mr-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">Latest update</span>
              {latest.text}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500">Posted {latest.at} • sent to all teams</p>
          </div>
          <a href="#community-pulse" className="no-print rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:opacity-90">
            Post update
          </a>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <Card className="p-4">
            <CardHeader
              title={next ? `${next.when.split(" • ")[0]} — Matches` : "Matches"}
              sub="Saving a score updates the table and advances the bracket"
              action={
                <Segmented
                  label="Filter matches"
                  value={view}
                  onChange={setView}
                  options={[
                    { value: "all", label: `All (${today.length})` },
                    { value: "upcoming", label: `Upcoming (${today.length - todayDone})` },
                    { value: "done", label: `Done (${todayDone})` },
                  ]}
                />
              }
            />
            <div className="mt-3 space-y-2">
              {shown.length ? (
                shown.map((s) => row(s))
              ) : (
                <p className="rounded-lg bg-slate-50 px-3 py-6 text-center text-xs text-slate-500">
                  {champion ? `Tournament complete — ${champion.name} are champions.` : "No matches here yet. They appear once the draw is set."}
                </p>
              )}
            </div>
            <Link href={`/tournaments/${t.id}/fixtures`} className="mt-3 flex items-center justify-end text-[11px] font-semibold text-brand-orange">
              All fixtures <ChevronRight size={13} />
            </Link>
          </Card>

          {group ? (
            <Card className="p-4">
              <CardHeader
                title={t.format === "league" ? "League Table" : "Group Stage Standings"}
                sub={t.format === "league" ? "Top of the table after the last matchday wins" : "Top 2 of each group reach the quarter-finals"}
                action={
                  groups.length > 1 && (
                    <Segmented label="Group" value={pool} onChange={setPool} options={groups.map((g) => ({ value: g.letter, label: `Pool ${g.letter}` }))} />
                  )
                }
              />
              <div className="mt-2">
                <GroupTable group={group} />
              </div>
              <Link href={`/tournaments/${t.id}/standings`} className="mt-2 flex items-center justify-end text-[11px] font-semibold text-brand-orange">
                Full standings <ChevronRight size={13} />
              </Link>
            </Card>
          ) : (
            <Card className="p-4">
              <CardHeader title="Knockout Bracket" sub="Approved teams in draw order" />
              <div className="mt-3">
                <Bracket rounds={rounds} roundTimes={t.roundTimes} cup={t.name} />
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <ScorersCard />
          <div id="community-pulse" className="scroll-mt-20">
            <Announcements
              title="Community Pulse"
              items={t.announcements}
              onPost={(text) => update((d) => ({ announcements: [{ id: crypto.randomUUID(), text, at: "Just now" }, ...d.announcements] }))}
            />
          </div>
        </div>
      </div>

      <div className="mt-4">
        <RegistrationsTable
          teams={t.teams}
          full={approved.length >= t.slots}
          locked={t.status !== "open"}
          onStatus={(id, status) => patchTeam(id, () => ({ status }))}
        />
      </div>

      {sheet}
    </>
  );
}
