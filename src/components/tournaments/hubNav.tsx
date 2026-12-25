import { LayoutGrid, Plus, ShieldCheck, Trophy } from "lucide-react";
import { tournaments } from "@/lib/tournament-data";
import type { NavItem } from "./Console";

/** Sidebar for pages outside a single tournament: the hub and the host wizard. */
export const hubNav = (): NavItem[] => [
  { href: "/tournaments", label: "All tournaments", icon: <LayoutGrid size={15} /> },
  ...tournaments.map((t) => ({ href: `/tournaments/${t.id}/organiser`, label: t.name, icon: <Trophy size={15} /> })),
  { href: "/tournaments/host", label: "Host a new tournament", icon: <Plus size={15} /> },
  { href: "/admin", label: "Admin dashboard", icon: <ShieldCheck size={15} /> },
];
