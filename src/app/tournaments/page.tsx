import Link from "next/link";
import { CalendarDays, GraduationCap, MapPin, Plus, Radio, Trophy, Users } from "lucide-react";
import { Badge, Card, StatTile, btn } from "@/components/ui";
import { ConsoleFrame, PageHeader, SideCard } from "@/components/tournaments/Console";
import { hubNav } from "@/components/tournaments/hubNav";
import StatusBadge from "@/components/tournaments/StatusBadge";
import { COLLEGE, tournaments } from "@/lib/tournament-data";

const plural = (n: number, word: string) => `${word}${n === 1 ? "" : "s"}`;

export default function TournamentsPage() {
  const approved = tournaments.flatMap((t) => t.teams.filter((x) => x.status === "approved"));
  const departments = new Set(approved.map((x) => x.department)).size;
  const live = tournaments.filter((t) => t.status === "live").length;
  const open = tournaments.filter((t) => t.status === "open").length;

  return (
    <ConsoleFrame
      nav={hubNav()}
      footer={<SideCard title={COLLEGE} sub="Campus Sports Council" status="Active" />}
      top={
        <>
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
            <GraduationCap size={18} className="shrink-0 text-brand" /> <span className="truncate">{COLLEGE}</span>
          </span>
          <span className="hidden md:inline-flex">
            <Badge tone="neutral">Inter-college & inter-department sports</Badge>
          </span>
          <Link href="/tournaments/host" className={`${btn("accent", "sm")} ml-auto`}>
            <Plus /> <span className="sm:hidden">Host</span>
            <span className="hidden sm:inline">Host a tournament</span>
          </Link>
        </>
      }
    >
      <PageHeader eyebrow={`${COLLEGE} • Campus Athletics`} title="Campus Tournaments" sub="Every inter-department and inter-hostel competition, in one console." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Live now" icon={<Radio size={16} />} value={live} unit={plural(live, "tournament")} />
        <StatTile label="Registrations open" icon={<CalendarDays size={16} />} value={open} unit={plural(open, "tournament")} />
        <StatTile label="Teams competing" icon={<Users size={16} />} value={approved.length} unit="teams" note={`${departments} departments & hostels`} />
        <StatTile label="Students playing" icon={<GraduationCap size={16} />} value={approved.reduce((n, x) => n + x.players.length, 0)} unit="students" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
        {tournaments.map((t, i) => {
          const filled = t.teams.filter((x) => x.status === "approved").length;
          const base = `/tournaments/${t.id}`;
          const registering = t.status === "open";
          return (
            <Card key={t.id} className="group flex flex-col overflow-hidden transition-shadow hover:shadow-raised">
              <div className="relative overflow-hidden bg-line">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo */}
                <img
                  src={t.photo}
                  alt=""
                  width={800}
                  height={320}
                  loading={i < 2 ? "eager" : "lazy"}
                  className="h-44 w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
                />
                <span className="absolute top-3 left-3">
                  <StatusBadge status={t.status} />
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-4 p-4 sm:p-5">
                <div>
                  <p className="text-xs font-medium text-subtle">
                    {t.sport} • {{ groups: "Groups + knockout", knockout: "Knockout", league: "Round-robin league" }[t.format]} • {t.organiser}
                  </p>
                  <h2 className="mt-1 font-display text-2xl leading-tight font-bold text-ink">
                    <Link href={`${base}/${registering ? "register" : "organiser"}`} className="rounded-chip hover:text-brand-strong">
                      {t.name}
                    </Link>
                  </h2>
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted [&_svg]:shrink-0 [&_svg]:text-subtle">
                    <li className="flex items-center gap-1.5">
                      <CalendarDays size={15} /> {t.dates}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <MapPin size={15} /> {t.venue}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <Trophy size={15} /> {t.awards}
                    </li>
                  </ul>
                </div>
                <div>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="font-medium text-body">
                      {filled} / {t.slots} teams confirmed
                    </span>
                    <span className="text-subtle">{registering ? `Closes ${t.closes}` : "Draw locked"}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-well-strong">
                    <div className={`h-full rounded-full ${registering ? "bg-success-solid" : "bg-brand"}`} style={{ width: `${(filled / t.slots) * 100}%` }} />
                  </div>
                </div>
                <div className="mt-auto flex flex-wrap gap-2 border-t border-line-soft pt-4">
                  {registering ? (
                    <>
                      <Link href={`${base}/register`} className={btn("accent", "sm")}>
                        Register team
                      </Link>
                      <Link href={`${base}/organiser`} className={btn("outline", "sm")}>
                        Open console
                      </Link>
                    </>
                  ) : (
                    <Link href={`${base}/organiser`} className={btn("primary", "sm")}>
                      Open console
                    </Link>
                  )}
                  <Link href={`${base}/participant`} className={btn("ghost", "sm")}>
                    Player hub
                  </Link>
                  <Link href={`${base}/fixtures`} className={btn("ghost", "sm")}>
                    Fixtures
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </ConsoleFrame>
  );
}
