"use client";

import Link from "next/link";
import { BarChart3, BookOpen, ChevronRight, Clock, Crown, MapPin, Shield, Swords, Trophy } from "lucide-react";
import { Avatar, Badge, Card, SectionHeader, btn } from "@/components/ui";
import { roundName, type Match } from "@/lib/bracket";
import type { Team } from "@/lib/tournament-data";
import Bracket from "./Bracket";
import Announcements from "./Announcements";
import { useTournament } from "./TournamentStore";

export default function ParticipantDashboard() {
  const { t, rounds, records, myTeam, me } = useTournament();
  const base = `/tournaments/${t.id}`;
  const myRecord = me && records.get(me.id);

  // Bracket matches my team appears in, in round order — the last one is the current/final state.
  const current = myTeam
    ? rounds.flatMap((round, r) => round.flatMap((m) => (m.a?.id === myTeam.id || m.b?.id === myTeam.id ? [{ m, r }] : []))).at(-1)
    : undefined;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="space-y-6 lg:col-span-2">
        {myTeam ? (
          <MatchHero team={myTeam} current={current} rounds={rounds.length} times={t.roundTimes} venue={t.venue} />
        ) : (
          <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">You&apos;re not registered for this tournament</h2>
              <p className="text-xs text-slate-600">
                {t.status === "open" ? `Registrations close ${t.closes}. Grab a slot for your squad.` : "Registrations are closed — follow the action below."}
              </p>
            </div>
            {t.status === "open" && (
              <Link href={`${base}/register`} className={btn("accent", "sm")}>
                Register your team
              </Link>
            )}
          </Card>
        )}

        {me && myRecord && (
          <Card className="p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                <BarChart3 size={16} className="text-brand-orange" /> My Stats
              </h3>
              <Link href={`${base}/players/${me.id}`} className="flex items-center gap-0.5 text-xs font-semibold text-brand-orange">
                Full profile <ChevronRight size={13} />
              </Link>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {[
                ["Played", myRecord.played],
                ["Won", myRecord.won],
                ...t.stats.map((s) => [s.label, myRecord.totals[s.key]] as const),
              ].map(([label, value], i) => (
                <div key={label} className={`rounded-xl border p-3 ${i === 2 ? "border-brand-orange/10 bg-brand-orange/10" : "border-slate-100"}`}>
                  <div className={`text-[10px] font-semibold uppercase ${i === 2 ? "text-brand-orange" : "text-slate-500"}`}>{label}</div>
                  <div className={`mt-1 text-2xl leading-tight font-semibold ${i === 2 ? "text-brand-orange" : "text-slate-900"}`}>{value}</div>
                </div>
              ))}
            </div>
          </Card>
        )}

        <div>
          <SectionHeader title="Bracket" icon={<Swords size={18} />} />
          <Card className="p-4">
            <Bracket rounds={rounds} roundTimes={t.roundTimes} highlightId={myTeam?.id} />
          </Card>
        </div>
      </div>

      <div className="space-y-4">
        {myTeam && <TeamCard team={myTeam} meId={me?.id} max={t.teamSize[1]} fee={t.entryFee} base={base} />}
        <Announcements items={t.announcements} />
        <Card className="p-4">
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <BookOpen size={16} className="text-brand-orange" /> Rules &amp; Format
          </h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-slate-700">
            {t.rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

type Current = { m: Match<Team>; r: number } | undefined;

function MatchHero({ team, current, rounds, times, venue }: { team: Team; current: Current; rounds: number; times: string[]; venue: string }) {
  const shell = "rounded-2xl p-5 flex items-center justify-between gap-4";

  if (!current) {
    return (
      <div className={`${shell} border border-slate-100 bg-white shadow-xs`}>
        <div>
          <Badge tone="soft">{team.status === "approved" ? "Awaiting draw" : `Registration ${team.status}`}</Badge>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">{team.name}</h2>
          <p className="text-xs text-slate-600">
            {team.status === "pending"
              ? "The organiser is reviewing your registration and roll numbers."
              : team.status === "rejected"
                ? "Your registration was not accepted. Contact the organiser for details."
                : "Your fixtures will appear here once the draw is published."}
          </p>
        </div>
        <Shield size={36} className="text-slate-300" />
      </div>
    );
  }

  const { m, r } = current;
  const round = roundName(2 ** (rounds - 1 - r));

  if (m.winner) {
    const champ = m.winner.id === team.id;
    return (
      <div className={`${shell} ${champ ? "bg-brand-orange text-white" : "border border-slate-100 bg-white shadow-xs"}`}>
        <div>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${champ ? "bg-white text-brand-orange" : "bg-slate-100 text-slate-600"}`}>
            {champ ? "Tournament complete" : "Campaign over"}
          </span>
          <h2 className={`mt-2 text-2xl font-semibold ${champ ? "" : "text-slate-900"}`}>{champ ? `${team.name} are champions!` : `Knocked out in the ${round}`}</h2>
          <p className={`text-xs ${champ ? "text-orange-100" : "text-slate-600"}`}>{champ ? "Collect your trophy at the closing ceremony." : "Thanks for playing — see you next season."}</p>
        </div>
        {champ ? <Crown size={36} /> : <Trophy size={36} className="text-slate-300" />}
      </div>
    );
  }

  const opp = m.a?.id === team.id ? m.b : m.a;
  return (
    <div className={`${shell} bg-brand-orange text-white`}>
      <div className="min-w-0">
        <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand-orange">Next Match • {round}</span>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-2xl font-semibold">
          {team.name} <span className="text-sm font-medium text-orange-100">vs</span> {opp?.name ?? "TBD"}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-orange-100">
          <span className="flex items-center gap-1.5">
            <Clock size={12} /> {times[r]}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin size={12} /> {venue}
          </span>
        </div>
        {!opp && <p className="mt-1 text-[11px] text-orange-100">Opponent decided by the other match in this round.</p>}
      </div>
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/15">
        <Swords size={22} />
      </span>
    </div>
  );
}

function TeamCard({ team, meId, max, fee, base }: { team: Team; meId?: string; max: number; fee: number; base: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg leading-tight font-semibold text-slate-900">{team.name}</h3>
          <p className="text-[11px] text-slate-500">{team.department}</p>
        </div>
        <Badge tone={team.status === "approved" ? "green" : "soft"} className="capitalize">
          {team.status}
        </Badge>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-slate-50 px-3 py-2">
        <div>
          <div className="text-[10px] text-slate-500">Entry fee</div>
          <div className={`text-xs font-semibold ${team.paid ? "text-emerald-700" : "text-brand-orange"}`}>
            ₹{fee.toLocaleString("en-IN")} • {team.paid ? "Paid" : "Due"}
          </div>
        </div>
        <div>
          <div className="text-[10px] text-slate-500">Squad</div>
          <div className="text-xs font-semibold text-slate-900">
            {team.players.length} / {max} players
          </div>
        </div>
      </div>
      <ul className="mt-3 space-y-1">
        {team.players.map((p) => (
          <li key={p.id}>
            <Link href={`${base}/players/${p.id}`} className="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1 text-xs hover:bg-slate-50">
              <Avatar name={p.name} accent={p.id === team.captainId} />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-slate-800">
                  {p.name}
                  {p.id === meId && <span className="text-brand-orange"> (You)</span>}
                </span>
                <span className="block text-[10px] text-slate-500">
                  {p.position} • Year {p.year}
                </span>
              </span>
              {p.id === team.captainId && <Badge>Captain</Badge>}
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}
