import { redirect } from "next/navigation";

// Player stats live on the Standings & Stats page now.
export default async function Page({ params }: PageProps<"/tournaments/[id]/players">) {
  redirect(`/tournaments/${(await params).id}/standings#players`);
}
