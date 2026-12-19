"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronsUpDown, Trophy, Zap } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { useTournament } from "./TournamentStore";

/** `match`: another path prefix that also marks this item active (e.g. player profiles under Standings). */
export type NavItem = { href: string; label: string; icon: ReactNode; match?: string };

const isUnder = (path: string, prefix: string) => path === prefix || path.startsWith(`${prefix}/`);

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/tournaments" aria-label={compact ? "Tribey — all tournaments" : undefined} className="flex shrink-0 items-center gap-2.5 rounded-control">
      <span className="flex h-9 w-9 items-center justify-center rounded-control bg-brand text-white">
        <Zap size={18} fill="currentColor" />
      </span>
      {!compact && (
        <span>
          <span className="block font-display text-xl leading-none font-bold text-ink">Tribey</span>
          <span className="block text-xs text-subtle">College Sports Console</span>
        </span>
      )}
    </Link>
  );
}

/**
 * Director-console chrome. Desktop: sticky sidebar + top bar. Mobile: one compact sticky header
 * (logo mark + page controls) with the nav as a scrollable tab strip underneath.
 */
export function ConsoleFrame({
  nav,
  navLabel = "Tournaments",
  footer,
  top,
  children,
}: {
  nav: NavItem[];
  navLabel?: string;
  footer?: ReactNode;
  top: ReactNode;
  children: ReactNode;
}) {
  const path = usePathname();
  // Most specific match wins, so "/tournaments" isn't active on "/tournaments/host".
  const current = nav
    .filter((x) => isUnder(path, x.href) || (x.match && isUnder(path, x.match)))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  // Keep the active tab in view on the mobile strip.
  const activeTab = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    activeTab.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [current]);

  return (
    <div className="min-h-screen lg:flex">
      <a href="#main" className={`sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white`}>
        Skip to content
      </a>

      <aside className="no-print sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-surface lg:flex">
        <div className="px-5 pt-5 pb-4">
          <Logo />
        </div>
        <div className="px-5 pt-2 pb-2 text-label font-semibold text-subtle uppercase">{navLabel}</div>
        <nav aria-label={navLabel} className="flex flex-col gap-0.5 overflow-y-auto px-3">
          {nav.map((item) => {
            const active = item.href === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-10 items-center gap-3 rounded-control px-3 text-sm transition-colors ${
                  active ? "bg-brand-soft font-semibold text-brand-strong" : "font-medium text-muted hover:bg-well-strong hover:text-ink"
                }`}
              >
                <span className="shrink-0 [&_svg]:size-4">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        {footer && <div className="mt-auto space-y-2 p-3">{footer}</div>}
      </aside>

      <div className="min-w-0 flex-1">
        <header className="no-print sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
          <div className="flex min-h-14 items-center gap-x-3 gap-y-2 px-4 py-2 sm:min-h-16 lg:px-8">
            <div className="lg:hidden">
              <Logo compact />
            </div>
            {top}
          </div>
          <nav
            aria-label={navLabel}
            className="flex gap-1 overflow-x-auto px-2 [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [scrollbar-width:none] lg:hidden"
          >
            {nav.map((item) => {
              const active = item.href === current;
              return (
                <Link
                  key={item.href}
                  ref={active ? activeTab : undefined}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-2.5 text-sm whitespace-nowrap transition-colors last:mr-6 [&_svg]:size-4 ${
                    active ? "border-brand font-semibold text-brand-strong" : "border-transparent font-medium text-muted hover:text-ink"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-5 focus:outline-none sm:py-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ eyebrow, title, sub, actions }: { eyebrow?: ReactNode; title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-label font-semibold text-brand-strong uppercase">{eyebrow}</div>}
        <h1 className="font-display text-display font-bold text-ink sm:text-4xl">{title}</h1>
        {sub && <p className="mt-1.5 max-w-prose text-sm text-muted">{sub}</p>}
      </div>
      {actions && <div className="no-print flex max-w-full min-w-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** Sidebar footer card: label + value + status. */
export function SideCard({ title, sub, status, children }: { title: string; sub: string; status?: string; children?: ReactNode }) {
  return (
    <div className="rounded-control border border-line bg-well p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-ink">{title}</div>
          <div className="truncate text-xs text-subtle">{sub}</div>
        </div>
        {status && (
          <Badge tone="success" dot>
            {status}
          </Badge>
        )}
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
    t.status === "open" ? (
      <Badge tone="success" dot>
        Registrations open • closes {t.closes}
      </Badge>
    ) : champion ? (
      <Badge tone="gold">Champion: {champion.name}</Badge>
    ) : t.status === "live" && next ? (
      <Badge tone="success" live>
        Live • {next.stage}
      </Badge>
    ) : (
      <Badge tone="neutral">Completed</Badge>
    );

  return (
    <>
      <label className="relative flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-control border border-line bg-surface py-1.5 pr-9 pl-3 transition-colors hover:border-field-line has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-2 has-[select:focus-visible]:outline-brand sm:max-w-80 sm:flex-none">
        <Trophy size={16} className="shrink-0 text-brand" />
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold text-ink">{t.name}</span>
          <span className="block truncate text-xs text-subtle">
            {t.sport} • {t.venue}
          </span>
        </span>
        <ChevronsUpDown size={16} className="absolute right-3 text-subtle" />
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
      <span className="hidden md:inline-flex">{status}</span>

      <div className="ml-auto hidden items-center gap-4 sm:flex">
        <div className="flex rounded-control bg-well-strong p-1">
          {[
            { href: `${base}/participant`, label: "Player view", on: playerView },
            { href: `${base}/organiser`, label: "Organiser console", on: !playerView },
          ].map((x) => (
            <Link
              key={x.href}
              href={x.href}
              aria-current={x.on ? "page" : undefined}
              className={`flex min-h-8 items-center rounded-chip px-3 text-xs font-semibold whitespace-nowrap transition-colors ${x.on ? "bg-surface text-ink shadow-raised" : "text-muted hover:text-ink"}`}
            >
              {x.label}
            </Link>
          ))}
        </div>
        <span className="hidden items-center gap-2.5 xl:flex">
          <Avatar name={t.organiser} className="h-9 w-9 bg-ink! text-xs text-white!" />
          <span className="leading-tight">
            <span className="block max-w-40 truncate text-sm font-semibold text-ink">{t.organiser}</span>
            <span className="block text-xs text-subtle">Director</span>
          </span>
        </span>
      </div>
    </>
  );
}
