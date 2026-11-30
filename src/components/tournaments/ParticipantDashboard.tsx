"use client";

import Link from "next/link";
import { ArrowDown, BarChart3, BookOpen, ChevronRight, Crown, MapPin, Navigation, Shield, Trophy } from "lucide-react";
import { Badge, Card, CardHeader, TeamMark, btn } from "@/components/ui";
import { roundName } from "@/lib/bracket";
import Announcements from "./Announcements";
import { PageHeader } from "./Console";
import MatchRow from "./MatchRow";
import { GroupTable } from "./Standings";
import { useTournament, type Slot } from "./TournamentStore";

export default function ParticipantDashboard() {
  const { t, rounds, groups, slots, today, records, myTeam, me, champion } = useTournament();
  const base = `/tournaments/${t.id}`;
  const myRecord = me && records.get(me.id);
  const involves = (s: Slot) => !!myTeam && (s.m.a?.id === myTeam.id || s.m.b?.id === myTeam.id);
  const mine = slots.filter(involves);
  const nextMine = mine.find((s) => !s.m.score);
  const myGroup = groups.find((g) => g.teams.some((x) => x.id === myTeam?.id));
  const league = t.format === "league";
  const myPos = myGroup ? myGroup.table.findIndex((r) => r.team.id === myTeam?.id) : -1;
  const koStages = rounds.map((r) => roundName(r.length));
  const advancesTo = nextMine && (nextMine.group !== undefined ? koStages[0] : koStages[koStages.indexOf(nextMine.stage) + 1]);

  return (
    <>
      <PageHeader eyebrow="Player Hub" title={myTeam ? `Welcome back, ${me?.name.split(" ")[0]}` : t.name} sub={`${t.sport} • ${t.dates} • ${t.venue}`} />

      {!myTeam ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">You&apos;re not registered for this tournament</h2>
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
      ) : nextMine ? (
        <NextMatch slot={nextMine} teamId={myTeam.id} venue={t.venue} />
      ) : (
        <Card className={`flex items-center justify-between gap-4 p-5 ${champion?.id === myTeam.id ? "border-amber-200 bg-amber-50" : ""}`}>
          <div>
            <Badge tone={champion?.id === myTeam.id ? "solid" : "neutral"}>
              {champion?.id === myTeam.id
                ? "Tournament complete"
                : myTeam.status !== "approved"
                  ? `Registration ${myTeam.status}`
                  : mine.length === 0
                    ? "Awaiting draw"
                    : myGroup && !myGroup.complete
                      ? "Group stage"
                      : "Campaign over"}
            </Badge>
            <h2 className="mt-2 text-xl font-semibold text-slate-900">
              {champion?.id === myTeam.id
                ? `${myTeam.name} are champions!`
                : mine.length === 0
                  ? myTeam.name
                  : myGroup && !myGroup.complete
                    ? "All your group matches are done"
                    : league
                      ? `Finished #${myPos + 1} in the league`
                      : `Knocked out in the ${mine.at(-1)!.group !== undefined ? "group stage" : mine.at(-1)!.stage}`}
            </h2>
            <p className="text-xs text-slate-600">
              {champion?.id === myTeam.id
                ? "Collect your trophy at the closing ceremony."
                : myTeam.status === "pending"
                  ? "The organiser is reviewing your registration and roll numbers."
                  : mine.length === 0
                    ? "Your fixtures will appear here once the draw is published."
                    : myGroup && !myGroup.complete
                      ? "Waiting on the remaining group results to see if you qualify."
                      : "Thanks for playing — see you next season."}
            </p>
          </div>
          {champion?.id === myTeam.id ? <Crown size={36} className="text-amber-600" /> : <Shield size={36} className="text-slate-300" />}
        </Card>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {today.length > 0 && (
            <Card className="p-4">
              <CardHeader title={`${today[0].when.split(" • ")[0]} — Fixtures`} sub={[...new Set(today.map((s) => (s.group !== undefined ? "Group stage" : s.stage)))].join(" • ")} />
              <div className="mt-3 space-y-2">
                {[...today.filter(involves), ...today.filter((s) => !involves(s))].map((s) => (
                  <MatchRow key={s.key} slot={s} highlightId={myTeam?.id} />
                ))}
              </div>
            </Card>
          )}

          {me && myRecord && (
            <Card className="p-4">
              <CardHeader
                icon={<BarChart3 size={14} />}
                title="My Stats"
                sub={`${me.position} • ${myTeam?.name}`}
                action={
                  <Link href={`${base}/players/${me.id}`} className="flex items-center text-[11px] font-semibold text-brand-orange">
                    Full profile <ChevronRight size={13} />
                  </Link>
                }
              />
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {[["Played", myRecord.played], ["Won", myRecord.won], ...t.stats.map((s) => [s.label, myRecord.totals[s.key]] as const)].map(([label, value], i) => (
                  <div key={label} className={`rounded-lg border p-3 ${i === 2 ? "border-brand-orange/20 bg-brand-orange/5" : "border-slate-100"}`}>
                    <div className={`text-[10px] font-semibold uppercase ${i === 2 ? "text-brand-orange" : "text-slate-500"}`}>{label}</div>
                    <div className={`mt-1 text-xl font-semibold tabular-nums ${i === 2 ? "text-brand-orange" : "text-slate-900"}`}>{value}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {myTeam && (
            <Card className="p-4">
              <CardHeader
                title="Matchday Squad"
                sub={`${myTeam.department} • ${myTeam.players.length} / ${t.teamSize[1]} players`}
                action={
                  <Badge tone={myTeam.status === "approved" ? "green" : "soft"} className="capitalize">
                    {myTeam.status === "approved" ? "Verified" : myTeam.status}
                  </Badge>
                }
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {myTeam.players.map((p, i) => (
                  <Link
                    key={p.id}
                    href={`${base}/players/${p.id}`}
                    className={`rounded-md border px-2.5 py-1.5 text-[11px] hover:border-slate-300 ${p.id === me?.id ? "border-brand-orange/40 bg-brand-orange/5" : "border-slate-200"}`}
                  >
                    <span className="mr-1 text-slate-400">{i + 1}.</span>
                    <span className="font-medium text-slate-800">{p.name}</span>
                    <span className="text-slate-400">
                      {p.id === myTeam.captainId ? " (C)" : ""}
                      {p.position === "Goalkeeper" ? " (GK)" : ""}
                    </span>
                  </Link>
                ))}
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          {myTeam && mine.length > 0 && (
            <Card className="p-4">
              <CardHeader title={league ? "Season so far" : `Pathway to the ${koStages.at(-1) ?? "Final"}`} sub={myTeam.name} icon={<Trophy size={14} />} />
              <ol className="mt-3 space-y-2">
                {mine.map((s) => {
                  const us = s.m.a?.id === myTeam.id ? 0 : 1;
                  const opp = us ? s.m.a : s.m.b;
                  const score = s.m.score && [s.m.score[us], s.m.score[1 - us]];
                  const res = score && (score[0] > score[1] ? "W" : score[0] < score[1] ? "L" : "D");
                  return (
                    <li key={s.key} className={`rounded-lg border px-3 py-2 ${s === nextMine ? "border-brand-orange/40 bg-brand-orange/5" : "border-slate-100"}`}>
                      <div className="flex items-center justify-between text-[10px] font-semibold tracking-wide uppercase">
                        <span className={s === nextMine ? "text-brand-orange" : "text-slate-400"}>
                          {s.stage}
                          {s === nextMine && " • Next"}
                        </span>
                        {res ? (
                          <span className={res === "W" ? "text-emerald-700" : res === "L" ? "text-red-600" : "text-slate-500"}>
                            {res} {score[0]}–{score[1]}
                          </span>
                        ) : (
                          <span className="text-slate-500 normal-case">Pitch {s.pitch}</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-slate-900">vs {opp?.name ?? "TBD"}</div>
                      {!res && <div className="text-[10px] text-slate-500">{s.when}</div>}
                    </li>
                  );
                })}
              </ol>
              {advancesTo && (
                <p className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold tracking-wide text-slate-500 uppercase">
                  <ArrowDown size={12} /> {nextMine?.group !== undefined ? "Top 2" : "Winner"} advances to the {advancesTo}
                </p>
              )}
            </Card>
          )}

          {myGroup && (
            <Card className="p-4">
              <CardHeader
                title={league ? "League Table" : `Group ${myGroup.letter} ${myGroup.complete ? "Final " : ""}Standings`}
                sub={myGroup.complete ? "Group stage wrap-up" : "Live table"}
                action={
                  myGroup.complete &&
                  myPos < (league ? 1 : 2) && <Badge tone="green">{league ? "Champions" : `Qualified #${myPos + 1}`}</Badge>
                }
              />
              <div className="mt-2">
                <GroupTable group={myGroup} highlightId={myTeam?.id} />
              </div>
            </Card>
          )}

          <Announcements items={t.announcements} />

          <Link href={`${base}/rules`} className="block">
            <Card className="flex items-center gap-3 p-4 hover:border-slate-300">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
                <BookOpen size={15} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-slate-900">Rules & Code of Conduct</span>
                <span className="block text-[11px] text-slate-500">{t.rules.length} sections • format, cards, walkovers</span>
              </span>
              <ChevronRight size={15} className="text-slate-400" />
            </Card>
          </Link>
        </div>
      </div>
    </>
  );
}

function NextMatch({ slot, teamId, venue }: { slot: Slot; teamId: string; venue: string }) {
  const us = slot.m.a?.id === teamId ? 0 : 1;
  const [mine, opp] = us ? [slot.m.b!, slot.m.a] : [slot.m.a!, slot.m.b];
  const [day, time] = slot.when.split(" • ");
  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/60 px-5 py-2.5 text-[11px]">
        <span className="flex items-center gap-2">
          <span className="rounded bg-brand-orange/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-brand-orange uppercase">Your next match</span>
          <span className="text-slate-600">{slot.stage}</span>
        </span>
        <span className="text-slate-500">{slot.when}</span>
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 px-4 py-6 sm:gap-4 sm:px-5">
        <div className="flex items-center justify-end gap-3 text-right">
          <div className="min-w-0">
            <div className="text-[10px] font-semibold tracking-wide text-brand-orange uppercase">Your squad</div>
            <div className="truncate text-lg font-semibold text-slate-900 sm:text-xl">{mine.name}</div>
          </div>
          <TeamMark name={mine.name} accent />
        </div>
        <div className="rounded-lg border border-slate-200 px-4 py-2 text-center">
          <div className="text-[9px] font-semibold tracking-wide text-slate-400 uppercase">Kick-off</div>
          <div className="text-xl font-bold whitespace-nowrap text-slate-900 tabular-nums">{time ?? "TBC"}</div>
          <div className="text-[10px] text-slate-500">{day}</div>
        </div>
        <div className="flex items-center gap-3">
          <TeamMark name={opp?.name ?? "?"} />
          <div className="min-w-0">
            <div className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">Opponent</div>
            <div className={`truncate text-lg font-semibold sm:text-xl ${opp ? "text-slate-900" : "text-slate-400 italic"}`}>{opp?.name ?? "TBD"}</div>
          </div>
        </div>
      </div>
      <div className="mx-5 mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 px-4 py-3">
        <span className="flex items-center gap-2.5 text-xs">
          <MapPin size={15} className="text-brand-orange" />
          <span>
            <span className="block font-semibold text-slate-900">
              {venue} • Pitch {slot.pitch}
            </span>
            <span className="block text-[11px] text-slate-500">Report to the pitch desk 30 min before kick-off with your student ID</span>
          </span>
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={btn("primary", "sm")}
        >
          <Navigation size={12} /> Get directions
        </a>
      </div>
    </Card>
  );
}
