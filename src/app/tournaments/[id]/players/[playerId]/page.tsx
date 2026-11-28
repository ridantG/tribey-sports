import PlayerProfile from "@/components/tournaments/PlayerProfile";
import { getTournament } from "@/lib/tournament-data";

// Prerender the mock players; players registered later render on demand.
export function generateStaticParams({ params: { id } }: { params: { id: string } }) {
  return getTournament(id)?.teams.flatMap((t) => t.players.map((p) => ({ playerId: p.id }))) ?? [];
}

export default async function Page({ params }: PageProps<"/tournaments/[id]/players/[playerId]">) {
  return <PlayerProfile playerId={(await params).playerId} />;
}
