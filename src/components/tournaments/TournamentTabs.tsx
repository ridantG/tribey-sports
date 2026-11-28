"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { slug: "participant", label: "Participant View" },
  { slug: "players", label: "Players & Stats" },
  { slug: "organiser", label: "Organiser View" },
  { slug: "register", label: "Register Team" },
];

export default function TournamentTabs({ id }: { id: string }) {
  const path = usePathname();
  return (
    <nav className="flex w-fit gap-0.5 overflow-x-auto rounded-full border border-slate-200 bg-white p-0.5 text-xs font-semibold">
      {tabs.map((t) => {
        const href = `/tournaments/${id}/${t.slug}`;
        const active = path === href || path.startsWith(`${href}/`);
        return (
          <Link
            key={t.slug}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 whitespace-nowrap ${active ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"}`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
