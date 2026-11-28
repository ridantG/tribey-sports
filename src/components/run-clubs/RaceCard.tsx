"use client";

import { useEffect, useState } from "react";
import { CalendarPlus, CircleCheck, Flag, Medal, Route, ArrowRight, X } from "lucide-react";
import { Badge, Button, Card, SectionHeader } from "@/components/ui";
import { race } from "@/lib/mock-data";

type Countdown = [days: string, hours: string, minutes: string, seconds: string];

/** Ticks every second. Returns null until mounted so SSR and first client render match. */
export function useCountdown(target: string): Countdown | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  if (now === null) return null;
  const s = Math.floor(Math.max(0, new Date(target).getTime() - now) / 1000);
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) =>
    String(n).padStart(2, "0"),
  ) as Countdown;
}

const units = ["Days", "Hours", "Minutes", "Seconds"];

export default function RaceCard({
  countdown,
  registered,
  onToggle,
}: {
  countdown: Countdown | null;
  registered: boolean;
  onToggle: () => void;
}) {
  const details = [
    { icon: Route, label: "Course Distance", value: "10.0K & 21.1K Options" },
    { icon: Medal, label: "Finisher Perquisite", value: "Medal + Tech T-Shirt" },
    { icon: Flag, label: "Start Line", value: `${race.where}, 7:30 AM` },
  ];

  return (
    <div id="race" className="scroll-mt-4">
      <SectionHeader
        title="Upcoming Marathons & Campus Races"
        icon={<Flag size={18} />}
        action={
          <button type="button" className="flex items-center gap-1 text-xs font-semibold text-brand-orange">
            <CalendarPlus size={13} /> Add to Calendar
          </button>
        }
      />
      <Card className="p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] text-slate-600">
              <Badge tone="solid">Major Championship</Badge>Sanctioned Collegiate Event
            </div>
            <h3 className="mt-1 text-2xl font-semibold text-slate-900">{race.title}</h3>
            <p className="text-sm text-slate-600">
              Scenic autumn route looping the entire campus perimeter, riverfront parkway, and finishing inside the central
              Memorial Stadium.
            </p>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">Entry Status</div>
            <div className="text-xl font-semibold text-brand-orange">{registered ? "You’re registered" : "Free for Students"}</div>
            <div className="text-[11px] text-slate-500">Sponsored by Campus Rec</div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-4 rounded-xl bg-slate-50 py-3 text-center" aria-live="off">
          {units.map((u, i) => (
            <div key={u}>
              <div className={`text-3xl font-semibold tabular-nums ${i === 3 ? "text-brand-orange" : "text-slate-900"}`}>
                {countdown?.[i] ?? "--"}
              </div>
              <div className="text-[10px] font-semibold text-slate-500 uppercase">{u}</div>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {details.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 rounded-lg bg-slate-100 px-3 py-2.5">
              <Icon size={18} className="shrink-0 text-brand-orange" />
              <span>
                <span className="block text-[10px] text-slate-500">{label}</span>
                <span className="block text-xs font-semibold text-slate-900">{value}</span>
              </span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-2 text-[11px] text-slate-600">
            <CircleCheck size={14} className="text-brand-orange" />{" "}
            {(race.registered + (registered ? 1 : 0)).toLocaleString("en-US")} / {race.capacity.toLocaleString("en-US")} slots
            filled • Bib distribution begins Friday before race
          </span>
          <div className="flex gap-2">
            <Button variant="soft" size="sm" className="py-2!">
              Download GPX Route
            </Button>
            <Button variant={registered ? "soft" : "accent"} size="sm" className="py-2!" onClick={onToggle}>
              {registered ? (
                <>
                  <X size={13} /> Cancel Registration
                </>
              ) : (
                <>
                  Register Race <ArrowRight size={13} />
                </>
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
