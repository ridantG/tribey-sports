import Link from "next/link";
import { CalendarDays, ChevronLeft, MapPin, Trophy } from "lucide-react";
import StatusBadge from "@/components/tournaments/StatusBadge";
import TournamentTabs from "@/components/tournaments/TournamentTabs";
import { TournamentProvider } from "@/components/tournaments/TournamentStore";
import { loadTournament, tournaments } from "@/lib/tournament-data";

export function generateStaticParams() {
  return tournaments.map((t) => ({ id: t.id }));
}

export default async function TournamentLayout({ params, children }: LayoutProps<"/tournaments/[id]">) {
  const t = await loadTournament(params);
  return (
    <div className="space-y-5 py-4">
      <div className="space-y-3">
        <Link href="/tournaments" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-900">
          <ChevronLeft size={14} /> All tournaments
        </Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-slate-600">
              <StatusBadge status={t.status} /> {t.college} • {t.sport} • by {t.organiser}
            </div>
            <h1 className="mt-1 text-3xl font-semibold text-brand-navy">{t.name}</h1>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-brand-orange" /> {t.dates}</span>
              <span className="flex items-center gap-1.5"><MapPin size={13} className="text-brand-orange" /> {t.venue}</span>
              <span className="flex items-center gap-1.5"><Trophy size={13} className="text-brand-orange" /> {t.prize}</span>
            </div>
          </div>
          <TournamentTabs id={t.id} />
        </div>
      </div>
      <TournamentProvider tournament={t}>{children}</TournamentProvider>
    </div>
  );
}
