import { redirect } from "next/navigation";

export default async function TournamentIndex({ params }: PageProps<"/tournaments/[id]">) {
  redirect(`/tournaments/${(await params).id}/participant`);
}
