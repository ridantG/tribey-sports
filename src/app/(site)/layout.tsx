import type { ReactNode } from "react";
import Link from "next/link";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-7xl">
      <header className="flex items-center gap-2.5 px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-orange text-lg font-bold text-white">T</span>
          <span>
            <span className="block text-xl leading-none font-semibold text-brand-navy">Tribey</span>
            <span className="mt-0.5 block text-[10px] font-semibold tracking-wide text-brand-orange">CAMPUS SPORTS</span>
          </span>
        </Link>
        <nav className="ml-auto flex gap-1 text-sm font-medium">
          <Link href="/" className="rounded-xl px-3 py-2 text-slate-600 hover:bg-white">
            Sports
          </Link>
          <Link href="/tournaments" className="rounded-xl px-3 py-2 text-slate-600 hover:bg-white">
            Tournaments
          </Link>
        </nav>
      </header>
      <main className="px-4 pb-8 md:px-6">{children}</main>
    </div>
  );
}
