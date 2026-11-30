import Link from "next/link";
import { CalendarDays, GraduationCap, MapPin, Plus, Radio, Trophy, Users } from "lucide-react";
import { Card, StatTile, btn } from "@/components/ui";
import { ConsoleFrame, PageHeader, SideCard } from "@/components/tournaments/Console";
import { hubNav } from "@/components/tournaments/hubNav";
import StatusBadge from "@/components/tournaments/StatusBadge";
import { COLLEGE, tournaments } from "@/lib/tournament-data";

export default function TournamentsPage() {
  const approved = tournaments.flatMap((t) => t.teams.filter((x) => x.status === "approved"));
  const departments = new Set(approved.map((x) => x.department)).size;

  return (
    <ConsoleFrame
      nav={hubNav()}
      footer={<SideCard title={COLLEGE} sub="Campus Sports Council" status="Active" />}
      top={
        <>
          <span className="flex items-center gap-2 text-xs font-semibold text-slate-900">
            <GraduationCap size={16} className="text-brand-orange" /> {COLLEGE}
          </span>
          <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-600">Inter-college & inter-department sports</span>
          <Link href="/tournaments/host" className={`${btn("accent", "sm")} ml-auto`}>
            <Plus size={13} /> Host a tournament
          </Link>
        </>
      }
    >
      <PageHeader eyebrow={`${COLLEGE} • Campus Athletics`} title="Campus Tournaments" sub="Every inter-department and inter-hostel competition, in one console." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label="Live now" icon={<Radio size={14} />} value={tournaments.filter((t) => t.status === "live").length} unit="tournaments" />
        <StatTile label="Registrations open" icon={<CalendarDays size={14} />} value={tournaments.filter((t) => t.status === "open").length} unit="tournaments" />
        <StatTile label="Teams competing" icon={<Users size={14} />} value={approved.length} unit="teams" note={`${departments} departments & hostels`} />
        <StatTile label="Students playing" icon={<GraduationCap size={14} />} value={approved.reduce((n, x) => n + x.players.length, 0)} unit="students" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        {tournaments.map((t) => {
          const filled = t.teams.filter((x) => x.status === "approved").length;
          const base = `/tournaments/${t.id}`;
          return (
            <Card key={t.id} className="overflow-hidden">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo */}
                <img src={t.photo} alt="" loading="lazy" className="h-40 w-full bg-slate-200 object-cover" />
                <span className="absolute top-2 left-2">
                  <StatusBadge status={t.status} />
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <p className="text-[11px] text-slate-500">
                    {t.sport} • {{ groups: "Groups + knockout", knockout: "Knockout", league: "Round-robin league" }[t.format]} • {t.organiser}
                  </p>
                  <h2 className="text-base leading-tight font-semibold text-slate-900">{t.name}</h2>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={12} /> {t.dates}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {t.venue}
                    </span>
                    <span className="flex items-center gap-1">
                      <Trophy size={12} /> {t.awards}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-slate-700">
                      {filled} / {t.slots} teams confirmed
                    </span>
                    <span className="text-slate-500">{t.status === "open" ? `Closes ${t.closes}` : "Draw locked"}</span>
                  </div>
                  <div className="mt-1 h-1 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-orange" style={{ width: `${(filled / t.slots) * 100}%` }} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {t.status === "open" && (
                    <Link href={`${base}/register`} className={btn("accent", "sm")}>
                      Register team
                    </Link>
                  )}
                  <Link href={`${base}/organiser`} className={btn("primary", "sm")}>
                    Open console
                  </Link>
                  <Link href={`${base}/participant`} className={btn("outline", "sm")}>
                    Player hub
                  </Link>
                  <Link href={`${base}/fixtures`} className={btn("outline", "sm")}>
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
