"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, ChevronRight, CircleCheck, Clock, Crown, Users } from "lucide-react";
import { Card, btn } from "@/components/ui";
import type { Tournament } from "@/lib/tournament-data";
import StatusBadge from "./StatusBadge";
import { TournamentProvider, useTournament } from "./TournamentStore";

/** One card per tournament. Each sits in its own store, so it shows the same saved data as that tournament's pages. */
export default function AdminDashboard({ tournaments }: { tournaments: Tournament[] }) {
  return (
    <div className="space-y-4">
      {tournaments.map((t) => (
        <TournamentProvider key={t.id} tournament={t}>
          <TournamentCard />
        </TournamentProvider>
      ))}
    </div>
  );
}

function TournamentCard() {
  const { t, slots, today, next, champion, out } = useTournament();
  const base = `/tournaments/${t.id}`;
  const approved = t.teams.filter((x) => x.status === "approved").length;
  const pending = t.teams.filter((x) => x.status === "pending").length;
  const played = slots.filter((s) => s.m.score).length;
  const toScore = t.status === "live" ? today.filter((s) => !s.m.score && s.m.a && s.m.b).length : 0;
  const day = today[0]?.when.split(" • ")[0];

  const attention: { icon: ReactNode; text: string; href: string; action: string }[] = [];
  if (pending && t.status === "open")
    attention.push({ icon: <Users className="text-warning" />, text: `${pending} team${pending > 1 ? "s" : ""} waiting for approval`, href: `${base}/teams`, action: "Review" });
  if (toScore) attention.push({ icon: <CalendarClock className="text-brand" />, text: `${toScore} match${toScore > 1 ? "es" : ""} on ${day} need${toScore > 1 ? "" : "s"} a score`, href: `${base}/organiser#today`, action: "Enter scores" });
  if (t.delayMins) attention.push({ icon: <Clock className="text-warning" />, text: `Running ${t.delayMins} min late`, href: `${base}/organiser`, action: "Open" });

  return (
    <Card className="p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-tight font-bold text-ink">
            <Link href={`${base}/organiser`} className="rounded-chip hover:text-brand-strong">
              {t.name}
            </Link>
          </h2>
          <p className="text-sm text-muted">
            {t.sport} • {t.dates} • {t.organiser}
          </p>
        </div>
        <StatusBadge status={t.status} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Metric label="Teams" value={`${approved} / ${t.slots}`} progress={approved / t.slots}>
          {pending ? `${pending} pending` : "None pending"}
          {out.size ? ` • ${out.size} disqualified` : ""}
        </Metric>
        <Metric label="Matches played" value={`${played} / ${slots.length}`} progress={played / Math.max(1, slots.length)}>
          {slots.length ? `${slots.length - played} to play` : "Draw not set yet"}
        </Metric>
        <div className="col-span-2 rounded-control border border-line-soft bg-well p-3 sm:col-span-1">
          <dt className="text-label font-semibold text-subtle uppercase">{champion ? "Champion" : t.status === "open" ? "Registration" : "Next match"}</dt>
          <dd className="mt-1 text-sm">
            {champion ? (
              <span className="flex items-center gap-1.5 font-semibold text-ink">
                <Crown size={16} className="shrink-0 text-gold" /> {champion.name}
              </span>
            ) : t.status === "open" ? (
              <span className="font-semibold text-ink">Closes {t.closes}</span>
            ) : next ? (
              <>
                <span className="block truncate font-semibold text-ink">
                  {next.m.a?.name} vs {next.m.b?.name}
                </span>
                <span className="block text-xs text-subtle">
                  {next.stage} • {next.when}
                  {next.delayed ? " (delayed)" : ""}
                </span>
              </>
            ) : (
              <span className="text-muted">Nothing scheduled</span>
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line-soft pt-4">
        {attention.length ? (
          <ul className="min-w-0 flex-1 space-y-2">
            {attention.map((x) => (
              <li key={x.text} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="shrink-0 [&_svg]:size-4">{x.icon}</span>
                <span className="min-w-0 flex-1 text-sm font-medium text-ink">{x.text}</span>
                <Link href={x.href} className={btn("outline", "xs")}>
                  {x.action}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex min-w-0 flex-1 items-center gap-2 text-sm text-muted">
            <CircleCheck size={16} className="shrink-0 text-success" /> Nothing needs attention
          </p>
        )}
        <Link href={`${base}/organiser`} className={`${btn("primary", "sm")} max-sm:w-full`}>
          Manage <ChevronRight />
        </Link>
      </div>
    </Card>
  );
}

function Metric({ label, value, progress, children }: { label: string; value: string; progress: number; children: ReactNode }) {
  return (
    <div className="rounded-control border border-line-soft bg-well p-3">
      <dt className="text-label font-semibold text-subtle uppercase">{label}</dt>
      <dd>
        <span className="mt-1 block font-display text-2xl leading-none font-bold text-ink tabular-nums">{value}</span>
        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-well-strong" aria-hidden>
          <span className="block h-full rounded-full bg-brand" style={{ width: `${Math.min(1, progress) * 100}%` }} />
        </span>
        <span className="mt-1.5 block text-xs text-subtle">{children}</span>
      </dd>
    </div>
  );
}
