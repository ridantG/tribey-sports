import Link from "next/link";
import { Plus, ShieldCheck } from "lucide-react";
import { btn } from "@/components/ui";
import AdminDashboard from "@/components/tournaments/AdminDashboard";
import { ConsoleFrame, PageHeader, SideCard } from "@/components/tournaments/Console";
import { hubNav } from "@/components/tournaments/hubNav";
import { COLLEGE, tournaments } from "@/lib/tournament-data";

export const metadata = { title: "Admin dashboard • Tribey Sports" };

export default function AdminPage() {
  const count = (s: string) => tournaments.filter((t) => t.status === s).length;
  return (
    <ConsoleFrame
      nav={hubNav()}
      footer={<SideCard title={COLLEGE} sub="Campus Sports Council" status="Active" />}
      top={
        <>
          <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck size={18} className="shrink-0 text-brand" /> <span className="truncate">Admin</span>
          </span>
          <Link href="/tournaments/host" className={`${btn("accent", "sm")} ml-auto`}>
            <Plus /> <span className="sm:hidden">Host</span>
            <span className="hidden sm:inline">Host a tournament</span>
          </Link>
        </>
      }
    >
      <PageHeader
        title="Admin dashboard"
        sub={`${tournaments.length} tournaments • ${count("live")} live • ${count("open")} open for registration • ${count("completed")} completed`}
      />
      <AdminDashboard tournaments={tournaments} />
    </ConsoleFrame>
  );
}
