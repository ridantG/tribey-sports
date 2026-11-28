"use client";

import { useState, type ReactNode } from "react";
import { Hourglass, IndianRupee, Link2, RotateCcw, Swords, Users } from "lucide-react";
import { Button, Card, SectionHeader } from "@/components/ui";
import { roundName, setResult } from "@/lib/bracket";
import { matchKey } from "@/lib/stats";
import type { Team } from "@/lib/tournament-data";
import Bracket from "./Bracket";
import RegistrationsTable from "./RegistrationsTable";
import Announcements from "./Announcements";
import MatchSheet from "./MatchSheet";
import { useTournament } from "./TournamentStore";

function StatCard({ label, value, sub, icon }: { label: string; value: ReactNode; sub: string; icon: ReactNode }) {
  return (
    <Card className="flex items-center justify-between p-4">
      <div>
        <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">{label}</div>
        <div className="text-3xl font-semibold text-slate-900">{value}</div>
        <div className="text-[11px] text-slate-500">{sub}</div>
      </div>
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">{icon}</span>
    </Card>
  );
}

export default function OrganiserDashboard() {
  const { t, rounds, update, reset } = useTournament();
  const [sheet, setSheet] = useState<[round: number, match: number] | null>(null);
  const [copied, setCopied] = useState(false);

  const approved = t.teams.filter((x) => x.status === "approved");
  const pending = t.teams.filter((x) => x.status === "pending").length;
  const collected = t.teams.filter((x) => x.paid && x.status !== "rejected").length * t.entryFee;
  const played = rounds.flat().filter((m) => m.winner).length;
  const champion = rounds.at(-1)?.[0].winner;
  const sheetMatch = sheet && rounds[sheet[0]][sheet[1]];

  const patchTeam = (id: string, patch: (x: Team) => Partial<Team>) =>
    update((d) => ({ teams: d.teams.map((x) => (x.id === id ? { ...x, ...patch(x) } : x)) }));

  const copyLink = async () => {
    await navigator.clipboard.writeText(`${location.origin}/tournaments/${t.id}/register`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Teams Confirmed"
          value={
            <>
              {approved.length}
              <span className="text-sm font-medium text-slate-500"> / {t.slots}</span>
            </>
          }
          sub={`${approved.reduce((n, x) => n + x.players.length, 0)} players • ${approved.length >= t.slots ? "bracket full" : `${t.slots - approved.length} slots left`}`}
          icon={<Users size={20} />}
        />
        <StatCard label="Pending Approval" value={pending} sub={`Registrations close ${t.closes}`} icon={<Hourglass size={20} />} />
        <StatCard
          label="Fees Collected"
          value={`₹${collected.toLocaleString("en-IN")}`}
          sub={`₹${t.entryFee.toLocaleString("en-IN")} per team`}
          icon={<IndianRupee size={20} />}
        />
        <StatCard label="Matches Played" value={`${played} / ${t.slots - 1}`} sub={champion ? `Champion: ${champion.name}` : "Knockout format"} icon={<Swords size={20} />} />
      </div>

      <div className="space-y-4">
        <SectionHeader
          title="Fixtures & Results"
          icon={<Swords size={18} />}
          action={
            <div className="flex gap-2">
              <Button variant="soft" size="sm" onClick={copyLink}>
                <Link2 size={13} /> {copied ? "Link copied!" : "Copy registration link"}
              </Button>
              <Button
                variant="soft"
                size="sm"
                title="Restore the original mock data"
                onClick={() => {
                  if (confirm("Reset all registrations, results and stats to the demo data?")) {
                    reset();
                    setSheet(null);
                  }
                }}
              >
                <RotateCcw size={13} /> Reset demo
              </Button>
            </div>
          }
        />
        <Card className="p-4">
          <p className="mb-3 text-[11px] text-slate-500">
            Save the final score to advance the winner, then open <b>Player stats</b> to record goals, assists and cards for each player.
          </p>
          <Bracket
            rounds={rounds}
            roundTimes={t.roundTimes}
            onScore={(r, m, s) => update((d) => ({ results: setResult(d.results, r, m, s) }))}
            onStats={(r, m) => setSheet([r, m])}
          />
        </Card>
        {sheet && sheetMatch?.a && sheetMatch.b && (
          <MatchSheet
            key={`${matchKey(...sheet)}:${sheetMatch.a.id}:${sheetMatch.b.id}`}
            title={`${roundName(rounds[sheet[0]].length)}: ${sheetMatch.a.name} vs ${sheetMatch.b.name}`}
            teams={[sheetMatch.a, sheetMatch.b]}
            score={sheetMatch.score}
            stats={t.stats}
            lines={t.matchStats[matchKey(...sheet)] ?? {}}
            onSave={(lines) => update((d) => ({ matchStats: { ...d.matchStats, [matchKey(...sheet)]: lines } }))}
            onClose={() => setSheet(null)}
          />
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RegistrationsTable
            teams={t.teams}
            full={approved.length >= t.slots}
            locked={t.status !== "open"}
            onStatus={(id, status) => patchTeam(id, () => ({ status }))}
            onTogglePaid={(id) => patchTeam(id, (x) => ({ paid: !x.paid }))}
          />
        </div>
        <Announcements
          items={t.announcements}
          onPost={(text) => update((d) => ({ announcements: [{ id: crypto.randomUUID(), text, at: "Just now" }, ...d.announcements] }))}
        />
      </div>
    </div>
  );
}
