"use client";

import Link from "next/link";
import { ArrowDown, BarChart3, BookOpen, ChevronRight, Crown, MapPin, Navigation, Shield, Trophy } from "lucide-react";
import { Badge, Card, CardHeader, TeamMark, btn, linkClass } from "@/components/ui";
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
      <PageHeader eyebrow="Player view" title={myTeam ? `Welcome back, ${me?.name.split(" ")[0]}` : t.name} sub={`${t.sport} • ${t.dates} • ${t.venue}`} />

      {!myTeam ? (
        <Card className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h2 className="text-base font-semibold text-ink">You&apos;re not registered for this tournament</h2>
            <p className="text-sm text-muted">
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
        <Card className={`flex items-center justify-between gap-4 p-5 sm:p-6 ${champion?.id === myTeam.id ? "border-gold-line bg-gold-soft" : ""}`}>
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
            <h2 className="mt-2 text-xl font-semibold text-ink">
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
            <p className="text-sm text-muted">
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
          {champion?.id === myTeam.id ? <Crown size={36} className="shrink-0 text-gold" /> : <Shield size={36} className="shrink-0 text-faint" />}
        </Card>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {today.length > 0 && (
            <Card className="p-4 sm:p-5">
              <CardHeader title={`${today[0].when.split(" • ")[0]} — Fixtures`} sub={[...new Set(today.map((s) => (s.group !== undefined ? "Group stage" : s.stage)))].join(" • ")} />
              <div className="mt-3 space-y-2">
                {[...today.filter(involves), ...today.filter((s) => !involves(s))].map((s) => (
                  <MatchRow key={s.key} slot={s} highlightId={myTeam?.id} />
                ))}
              </div>
            </Card>
          )}

          {me && myRecord && (
            <Card className="p-4 sm:p-5">
              <CardHeader
                icon={<BarChart3 size={14} />}
                title="My Stats"
                sub={`${me.position} • ${myTeam?.name}`}
                action={
                  <Link href={`${base}/players/${me.id}`} className={linkClass}>
                    Full profile <ChevronRight size={16} />
                  </Link>
                }
              />
              <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                {[["Played", myRecord.played], ["Won", myRecord.won], ...t.stats.map((s) => [s.label, myRecord.totals[s.key]] as const)].map(([label, value], i) => (
                  <div key={label} className={`rounded-control border p-3 ${i === 2 ? "border-brand-line bg-brand-soft" : "border-line bg-well"}`}>
                    <div className={`text-label font-semibold uppercase ${i === 2 ? "text-brand-strong" : "text-subtle"}`}>{label}</div>
                    <div className={`mt-1 font-display text-display font-bold tabular-nums ${i === 2 ? "text-brand-strong" : "text-ink"}`}>{value}</div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {myTeam && (
            <Card className="p-4 sm:p-5">
              <CardHeader
                title="Matchday Squad"
                sub={`${myTeam.department} • ${myTeam.players.length} / ${t.teamSize[1]} players`}
                action={
                  <Badge tone={myTeam.status === "approved" ? "success" : "warning"} className="capitalize">
                    {myTeam.status === "approved" ? "Verified" : myTeam.status}
                  </Badge>
                }
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {myTeam.players.map((p, i) => (
                  <Link
                    key={p.id}
                    href={`${base}/players/${p.id}`}
                    className={`inline-flex min-h-9 items-center rounded-full border px-3 text-sm transition-colors hover:border-field-line ${p.id === me?.id ? "border-brand-line bg-brand-soft" : "border-line bg-surface"}`}
                  >
                    <span className="mr-1 text-subtle">{i + 1}.</span>
                    <span className="font-medium text-ink">{p.name}</span>
                    <span className="text-subtle">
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
            <Card className="p-4 sm:p-5">
              <CardHeader title={league ? "Season so far" : `Pathway to the ${koStages.at(-1) ?? "Final"}`} sub={myTeam.name} icon={<Trophy size={14} />} />
              <ol className="mt-3 space-y-2">
                {mine.map((s) => {
                  const us = s.m.a?.id === myTeam.id ? 0 : 1;
                  const opp = us ? s.m.a : s.m.b;
                  const score = s.m.score && [s.m.score[us], s.m.score[1 - us]];
                  const res = score && (score[0] > score[1] ? "W" : score[0] < score[1] ? "L" : "D");
                  return (
                    <li key={s.key} className={`rounded-control border px-3 py-2 ${s === nextMine ? "border-brand-line bg-brand-soft" : "border-line-soft"}`}>
                      <div className="flex items-center justify-between text-label font-semibold uppercase">
                        <span className={s === nextMine ? "text-brand-strong" : "text-subtle"}>
                          {s.stage}
                          {s === nextMine && " • Next"}
                        </span>
                        {res ? (
                          <span className={res === "W" ? "text-success" : res === "L" ? "text-danger" : "text-subtle"}>
                            {res} {score[0]}–{score[1]}
                          </span>
                        ) : (
                          <span className="text-subtle normal-case">Pitch {s.pitch}</span>
                        )}
                      </div>
                      <div className="mt-0.5 text-sm font-medium text-ink">vs {opp?.name ?? "TBD"}</div>
                      {!res && <div className="text-xs text-subtle">{s.when}</div>}
                    </li>
                  );
                })}
              </ol>
              {advancesTo && (
                <p className="mt-2 flex items-center gap-1.5 text-label font-semibold text-subtle uppercase">
                  <ArrowDown size={12} /> {nextMine?.group !== undefined ? "Top 2" : "Winner"} advances to the {advancesTo}
                </p>
              )}
            </Card>
          )}

          {myGroup && (
            <Card className="p-4 sm:p-5">
              <CardHeader
                title={league ? "League Table" : `Group ${myGroup.letter} ${myGroup.complete ? "Final " : ""}Standings`}
                sub={myGroup.complete ? "Group stage wrap-up" : "Live table"}
                action={
                  myGroup.complete &&
                  myPos < (league ? 1 : 2) && <Badge tone="success">{league ? "Champions" : `Qualified #${myPos + 1}`}</Badge>
                }
              />
              <div className="mt-2">
                <GroupTable group={myGroup} highlightId={myTeam?.id} />
              </div>
            </Card>
          )}

          <Announcements items={t.announcements} />

          <Link href={`${base}/rules`} className="group block rounded-card">
            <Card className="flex items-center gap-3 p-4 transition-shadow group-hover:shadow-raised sm:p-5">
              <span className="flex h-8 w-8 items-center justify-center rounded-control bg-brand-soft text-brand">
                <BookOpen size={15} />
              </span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-ink">Rules & Code of Conduct</span>
                <span className="block text-xs text-subtle">{t.rules.length} sections • format, cards, walkovers</span>
              </span>
              <ChevronRight size={18} className="text-faint transition-transform group-hover:translate-x-0.5" />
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
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft bg-well px-4 py-2.5 text-sm sm:px-6">
        <span className="flex items-center gap-2">
          <Badge tone="brand">Your next match</Badge>
          <span className="text-muted">{slot.stage}</span>
        </span>
        <span className="text-subtle">{slot.when}</span>
      </div>
      <div className="grid gap-4 px-4 py-5 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:items-center sm:gap-6 sm:px-6 sm:py-7">
        <div className="flex items-center gap-3 sm:flex-row-reverse sm:text-right">
          <TeamMark name={mine.name} accent />
          <div className="min-w-0">
            <div className="text-label font-semibold text-brand-strong uppercase">Your squad</div>
            <div className="font-display text-2xl leading-tight font-bold break-words text-ink sm:text-3xl">{mine.name}</div>
          </div>
        </div>
        <div className="flex items-center justify-center gap-3 rounded-control border border-line bg-surface px-4 py-2 sm:flex-col sm:gap-0 sm:px-5">
          <div className="text-label font-semibold text-subtle uppercase">Kick-off</div>
          <div className="font-display text-3xl leading-none font-bold whitespace-nowrap text-ink tabular-nums sm:my-1">{time ?? "TBC"}</div>
          <div className="text-xs text-subtle">{day}</div>
        </div>
        <div className="flex items-center gap-3">
          <TeamMark name={opp?.name ?? "?"} />
          <div className="min-w-0">
            <div className="text-label font-semibold text-subtle uppercase">Opponent</div>
            <div className={`font-display text-2xl leading-tight font-bold break-words sm:text-3xl ${opp ? "text-ink" : "text-subtle italic"}`}>{opp?.name ?? "TBD"}</div>
          </div>
        </div>
      </div>
      <div className="mx-4 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-control border border-line-soft bg-well px-4 py-3 sm:mx-6 sm:mb-6">
        <span className="flex items-start gap-2.5 text-sm">
          <MapPin size={18} className="mt-0.5 shrink-0 text-brand" />
          <span>
            <span className="block font-semibold text-ink">
              {venue} • Pitch {slot.pitch}
            </span>
            <span className="block text-xs text-muted">Report to the pitch desk 30 min before kick-off with your student ID</span>
          </span>
        </span>
        <a
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue)}`}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn("primary", "sm")} w-full sm:w-auto`}
        >
          <Navigation /> Get directions
          <span className="sr-only">(opens Google Maps)</span>
        </a>
      </div>
    </Card>
  );
}
