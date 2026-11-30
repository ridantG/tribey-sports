import Link from "next/link";
import { BookOpen, ChartColumn, ClipboardPen, LayoutGrid, Network, Plus, Shirt, Users } from "lucide-react";
import { ConsoleFrame, SideCard, TournamentTopBar } from "@/components/tournaments/Console";
import { TournamentProvider } from "@/components/tournaments/TournamentStore";
import { loadTournament, tournaments } from "@/lib/tournament-data";

export function generateStaticParams() {
  return tournaments.map((t) => ({ id: t.id }));
}

export default async function TournamentLayout({ params, children }: LayoutProps<"/tournaments/[id]">) {
  const t = await loadTournament(params);
  const base = `/tournaments/${t.id}`;
  const nav = [
    { href: `${base}/organiser`, label: "Overview", icon: <LayoutGrid size={15} /> },
    { href: `${base}/fixtures`, label: "Fixtures & Matches", icon: <Network size={15} /> },
    { href: `${base}/standings`, label: "Standings & Groups", icon: <ChartColumn size={15} /> },
    { href: `${base}/players`, label: "Players & Stats", icon: <Users size={15} /> },
    { href: `${base}/rules`, label: "Rules & Info", icon: <BookOpen size={15} /> },
    { href: `${base}/participant`, label: "Player Hub", icon: <Shirt size={15} /> },
    { href: `${base}/register`, label: "Register Team", icon: <ClipboardPen size={15} /> },
  ];

  return (
    <TournamentProvider tournament={t}>
      <ConsoleFrame
        nav={nav}
        top={<TournamentTopBar options={tournaments.map(({ id, name }) => ({ id, name }))} />}
        footer={
          <>
            <SideCard title={t.venue} sub={`${t.pitches} pitch${t.pitches > 1 ? "es" : ""} • ${t.dates}`} status={t.status === "completed" ? undefined : "Active"} />
            <SideCard title="Host a tournament" sub="Format, venue, rules & eligibility in 4 steps">
              <Link
                href="/tournaments/host"
                className="mt-2 flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white py-1.5 text-[11px] font-semibold text-slate-700 hover:border-slate-300"
              >
                <Plus size={13} /> New tournament
              </Link>
            </SideCard>
          </>
        }
      >
        {children}
      </ConsoleFrame>
    </TournamentProvider>
  );
}
