import Link from "next/link";
import { BookOpen, ChartColumn, Eye, LayoutGrid, Network, Plus, Users } from "lucide-react";
import { btn } from "@/components/ui";
import { ConsoleFrame, ResetDemoButton, SideCard, TournamentTopBar } from "@/components/tournaments/Console";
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
    { href: `${base}/fixtures`, label: "Matches", icon: <Network size={15} /> },
    { href: `${base}/teams`, label: "Teams", icon: <Users size={15} /> },
    { href: `${base}/standings`, label: "Table & stats", icon: <ChartColumn size={15} />, match: `${base}/players` },
    { href: `${base}/rules`, label: "Rules", icon: <BookOpen size={15} /> },
    { href: `${base}/participant`, label: "Player view", icon: <Eye size={15} /> },
  ];

  return (
    <TournamentProvider tournament={t}>
      <ConsoleFrame
        nav={nav}
        navLabel="This tournament"
        top={<TournamentTopBar options={tournaments.map(({ id, name }) => ({ id, name }))} />}
        footer={
          <>
            <SideCard title={t.venue} sub={`${t.pitches} pitch${t.pitches > 1 ? "es" : ""} • ${t.dates}`} status={t.status === "completed" ? undefined : "Active"} />
            <Link href="/tournaments/host" className={`${btn("outline", "sm")} w-full`}>
              <Plus /> Host a new tournament
            </Link>
            <ResetDemoButton />
          </>
        }
      >
        {children}
      </ConsoleFrame>
    </TournamentProvider>
  );
}
