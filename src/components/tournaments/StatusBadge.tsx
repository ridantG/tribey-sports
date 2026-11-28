import { Badge } from "@/components/ui";
import type { Tournament } from "@/lib/tournament-data";

const look = {
  open: { tone: "green", label: "Registrations Open" },
  live: { tone: "solid", label: "● Live Now" },
  completed: { tone: "neutral", label: "Completed" },
} as const;

export default function StatusBadge({ status }: { status: Tournament["status"] }) {
  return <Badge tone={look[status].tone}>{look[status].label}</Badge>;
}
