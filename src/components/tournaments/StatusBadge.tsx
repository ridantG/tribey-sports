import { Badge } from "@/components/ui";
import type { Tournament } from "@/lib/tournament-data";

export default function StatusBadge({ status }: { status: Tournament["status"] }) {
  if (status === "live") return <Badge tone="solid" live>Live now</Badge>;
  if (status === "open") return <Badge tone="success" dot>Registrations open</Badge>;
  return <Badge tone="neutral">Completed</Badge>;
}
