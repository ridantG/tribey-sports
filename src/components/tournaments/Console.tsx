"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsUpDown, Trophy, Zap } from "lucide-react";
import { Avatar } from "@/components/ui";
import { useTournament } from "./TournamentStore";

export type NavItem = { href: string; label: string; icon: ReactNode };

/** Director-console chrome: sidebar (top strip on mobile) + sticky top bar. */
export function ConsoleFrame({ nav, footer, top, children }: { nav: NavItem[]; footer?: ReactNode; top: ReactNode; children: ReactNode }) {
  const path = usePathname();
  // Most specific match wins, so "/tournaments" isn't active on "/tournaments/host".
  const current = nav
    .filter((x) => path === x.href || path.startsWith(`${x.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <aside className="no-print flex shrink-0 flex-col border-b border-slate-200/70 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-r lg:border-b-0">
        <Link href="/tournaments" className="flex items-center gap-2.5 px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-orange text-white">
            <Zap size={16} fill="currentColor" />
          </span>
          <span>
            <span className="block text-sm leading-tight font-semibold text-slate-900">Tribey</span>
            <span className="block text-[10px] text-slate-500">College Sports Console</span>
          </span>
        </Link>
        <div className="hidden px-5 pt-2 pb-1.5 text-[10px] font-semibold tracking-wider text-slate-400 uppercase lg:block">Tournaments</div>
        <nav className="flex gap-0.5 overflow-x-auto px-2 pb-2 lg:flex-col lg:overflow-visible">
          {nav.map((item) => {
            const active = item.href === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium whitespace-nowrap ${
                  active ? "bg-brand-orange/10 text-brand-orange" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <span className="shrink-0">{item.icon}</span>
                <span className="lg:truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        {footer && <div className="mt-auto hidden space-y-2 p-3 lg:block">{footer}</div>}
      </aside>
      <div className="min-w-0 flex-1">
        <header className="no-print sticky top-0 z-10 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-slate-200/70 bg-white/90 px-4 py-2.5 backdrop-blur lg:px-6">
          {top}
        </header>
        <main className="mx-auto max-w-6xl p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, sub, actions }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1 text-[11px] font-medium text-brand-orange">{eyebrow}</div>}
        <h1 className="text-xl leading-tight font-semibold text-slate-900">{title}</h1>
        {sub && <p className="mt-0.5 text-xs text-slate-500">{sub}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Sidebar footer card: label + value + status. */
export function SideCard({ title, sub, status, children }: { title: string; sub: string; status?: string; children?: ReactNode }) {
  return (
    <div className="rounded-lg border border-slate-200/70 bg-slate-50/60 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-[11px] font-semibold text-slate-800">{title}</div>
          <div className="truncate text-[10px] text-slate-500">{sub}</div>
        </div>
        {status && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-emerald-700 uppercase">{status}</span>}
      </div>
      {children}
    </div>
  );
}

/** Top bar for a tournament: switcher, live stage, player/organiser toggle, director. */
export function TournamentTopBar({ options }: { options: { id: string; name: string }[] }) {
  const { t, next, champion } = useTournament();
  const path = usePathname();
  const router = useRouter();
  const base = `/tournaments/${t.id}`;
  const section = path.slice(base.length + 1).split("/")[0] || "organiser";
  const playerView = ["participant", "players", "register"].includes(section);

  const status =
    t.status === "open"
      ? { label: `Registrations open • closes ${t.closes}`, cls: "bg-emerald-50 text-emerald-700" }
      : champion
        ? { label: `Champion: ${champion.name}`, cls: "bg-amber-50 text-amber-800" }
        : t.status === "live" && next
          ? { label: `● Live • ${next.stage}`, cls: "bg-emerald-50 text-emerald-700" }
          : { label: "Completed", cls: "bg-slate-100 text-slate-600" };

  return (
    <>
      <label className="relative flex min-w-0 items-center gap-2.5 rounded-lg border border-slate-200 bg-white py-1.5 pr-8 pl-2.5 hover:border-slate-300">
        <Trophy size={15} className="shrink-0 text-brand-orange" />
        <span className="min-w-0">
          <span className="block max-w-56 truncate text-xs font-semibold text-slate-900">{t.name}</span>
          <span className="block truncate text-[10px] text-slate-500">
            {t.sport} • {t.venue}
          </span>
        </span>
        <ChevronsUpDown size={13} className="absolute right-2.5 text-slate-400" />
        <select
          aria-label="Switch tournament"
          value={t.id}
          onChange={(e) => router.push(`/tournaments/${e.target.value}/${section}`)}
          className="absolute inset-0 cursor-pointer opacity-0"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <span className={`rounded-full px-2 py-1 text-[10px] font-semibold ${status.cls}`}>{status.label}</span>

      <div className="ml-auto flex items-center gap-3">
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-[10px] font-bold tracking-wide uppercase">
          {[
            { href: `${base}/participant`, label: "Player view", on: playerView },
            { href: `${base}/organiser`, label: "Organiser console", on: !playerView },
          ].map((x) => (
            <Link
              key={x.href}
              href={x.href}
              aria-current={x.on ? "page" : undefined}
              className={`rounded-md px-2.5 py-1.5 whitespace-nowrap ${x.on ? "bg-white text-slate-900 shadow-xs" : "text-slate-500 hover:text-slate-800"}`}
            >
              {x.label}
            </Link>
          ))}
        </div>
        <span className="hidden items-center gap-2 sm:flex">
          <Avatar name={t.organiser} className="h-8 w-8 bg-slate-900! text-[10px] text-white!" />
          <span className="leading-tight">
            <span className="block max-w-36 truncate text-[11px] font-semibold text-slate-800">{t.organiser}</span>
            <span className="block text-[10px] text-slate-500">Director</span>
          </span>
        </span>
      </div>
    </>
  );
}
