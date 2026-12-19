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
      <aside className="no-print flex shrink-0 flex-col border-b border-line bg-surface lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:border-r lg:border-b-0">
        <Link href="/tournaments" className="flex items-center gap-2.5 px-4 py-4">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-brand text-white">
            <Zap size={16} fill="currentColor" />
          </span>
          <span>
            <span className="block text-sm leading-tight font-semibold text-ink">Tribey</span>
            <span className="block text-xs text-subtle">College Sports Console</span>
          </span>
        </Link>
        <div className="hidden px-5 pt-2 pb-1.5 text-label font-semibold text-subtle uppercase lg:block">Tournaments</div>
        <nav className="flex gap-0.5 overflow-x-auto px-2 pb-2 lg:flex-col lg:overflow-visible">
          {nav.map((item) => {
            const active = item.href === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-control px-3 py-2 text-sm font-medium whitespace-nowrap ${
                  active ? "bg-brand-soft text-brand" : "text-muted hover:bg-well hover:text-ink"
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
        <header className="no-print sticky top-0 z-10 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-surface/90 px-4 py-2.5 backdrop-blur lg:px-6">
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
        {eyebrow && <div className="mb-1 text-xs font-medium text-brand">{eyebrow}</div>}
        <h1 className="text-xl leading-tight font-semibold text-ink">{title}</h1>
        {sub && <p className="mt-0.5 text-sm text-subtle">{sub}</p>}
      </div>
      {actions && <div className="no-print flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Sidebar footer card: label + value + status. */
export function SideCard({ title, sub, status, children }: { title: string; sub: string; status?: string; children?: ReactNode }) {
  return (
    <div className="rounded-control border border-line bg-well p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-xs font-semibold text-ink">{title}</div>
          <div className="truncate text-xs text-subtle">{sub}</div>
        </div>
        {status && <span className="rounded-chip bg-success-soft px-1.5 py-0.5 text-label font-semibold text-success uppercase">{status}</span>}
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
      ? { label: `Registrations open • closes ${t.closes}`, cls: "bg-success-soft text-success" }
      : champion
        ? { label: `Champion: ${champion.name}`, cls: "bg-gold-soft text-gold" }
        : t.status === "live" && next
          ? { label: `● Live • ${next.stage}`, cls: "bg-success-soft text-success" }
          : { label: "Completed", cls: "bg-well-strong text-muted" };

  return (
    <>
      <label className="relative flex min-w-0 items-center gap-2.5 rounded-control border border-line bg-surface py-1.5 pr-8 pl-2.5 hover:border-line-strong">
        <Trophy size={15} className="shrink-0 text-brand" />
        <span className="min-w-0">
          <span className="block max-w-56 truncate text-sm font-semibold text-ink">{t.name}</span>
          <span className="block truncate text-xs text-subtle">
            {t.sport} • {t.venue}
          </span>
        </span>
        <ChevronsUpDown size={13} className="absolute right-2.5 text-subtle" />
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
      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${status.cls}`}>{status.label}</span>

      <div className="ml-auto flex items-center gap-3">
        <div className="flex rounded-control bg-well-strong p-0.5 text-label font-semibold uppercase">
          {[
            { href: `${base}/participant`, label: "Player view", on: playerView },
            { href: `${base}/organiser`, label: "Organiser console", on: !playerView },
          ].map((x) => (
            <Link
              key={x.href}
              href={x.href}
              aria-current={x.on ? "page" : undefined}
              className={`rounded-chip px-2.5 py-1.5 whitespace-nowrap ${x.on ? "bg-surface text-ink shadow-card" : "text-subtle hover:text-ink"}`}
            >
              {x.label}
            </Link>
          ))}
        </div>
        <span className="hidden items-center gap-2 sm:flex">
          <Avatar name={t.organiser} className="h-8 w-8 bg-ink! text-xs text-white!" />
          <span className="leading-tight">
            <span className="block max-w-36 truncate text-xs font-semibold text-ink">{t.organiser}</span>
            <span className="block text-xs text-subtle">Director</span>
          </span>
        </span>
      </div>
    </>
  );
}
