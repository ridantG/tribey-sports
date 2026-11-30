import Link from "next/link";
import { CalendarDays, MapPin, Plus, Trophy } from "lucide-react";
import { Card, btn } from "@/components/ui";
import StatusBadge from "@/components/tournaments/StatusBadge";
import { COLLEGE, tournaments } from "@/lib/tournament-data";

export default function TournamentsPage() {
  return (
    <div className="space-y-4 py-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-bold tracking-wide text-brand-orange uppercase">{COLLEGE} • Campus Athletics</div>
          <h1 className="mt-1 text-3xl font-semibold text-brand-navy">Tournaments</h1>
        </div>
        <Link href="/tournaments/host" className={btn("accent", "sm")}>
          <Plus size={13} /> Host a tournament
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {tournaments.map((t) => {
          const filled = t.teams.filter((x) => x.status === "approved").length;
          return (
            <Card key={t.id} className="overflow-hidden">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo */}
                <img src={t.photo} alt="" loading="lazy" className="h-44 w-full bg-slate-200 object-cover" />
                <span className="absolute top-2 left-2">
                  <StatusBadge status={t.status} />
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <p className="text-[11px] text-slate-500">
                    {t.sport} • {t.organiser}
                  </p>
                  <h2 className="text-lg leading-tight font-semibold text-slate-900">{t.name}</h2>
                  <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-600">
                    <span className="flex items-center gap-1"><CalendarDays size={12} /> {t.dates}</span>
                    <span className="flex items-center gap-1"><MapPin size={12} /> {t.venue}</span>
                    <span className="flex items-center gap-1"><Trophy size={12} /> {t.prize}</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-[11px]">
                    <span className="font-medium text-slate-700">
                      {filled} / {t.slots} teams confirmed • {t.teams.filter((x) => x.status === "approved").reduce((n, x) => n + x.players.length, 0)} players
                    </span>
                    <span className="text-slate-500">₹{t.entryFee.toLocaleString("en-IN")} / team</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-orange" style={{ width: `${(filled / t.slots) * 100}%` }} />
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
                  {t.status === "open" && (
                    <Link href={`/tournaments/${t.id}/register`} className={btn("accent", "sm")}>Register Team</Link>
                  )}
                  <Link href={`/tournaments/${t.id}/participant`} className={btn("primary", "sm")}>Player Hub</Link>
                  <Link href={`/tournaments/${t.id}/fixtures`} className={btn("soft", "sm")}>Fixtures</Link>
                  <Link href={`/tournaments/${t.id}/organiser`} className={btn("soft", "sm")}>Director Console</Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
