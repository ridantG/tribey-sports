"use client";

import { useEffect, useState } from "react";
import { CloudRain, Clock, Hourglass } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { useTournament } from "./TournamentStore";

type Rain = { max: number; at: string } | "loading" | "error";

/** Highest chance of rain over the next 6 hours at the venue (Open-Meteo, no key needed). */
function useRain([lat, lon]: [number, number]): Rain {
  const [rain, setRain] = useState<Rain>("loading");
  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=precipitation_probability&forecast_hours=6&timezone=auto`, {
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { hourly: { time: string[]; precipitation_probability: number[] } }) => {
        const p = d.hourly.precipitation_probability;
        const i = p.indexOf(Math.max(...p));
        const at = new Date(d.hourly.time[i]).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
        setRain({ max: p[i], at });
      })
      .catch((e) => e?.name !== "AbortError" && setRain("error"));
    return () => ctrl.abort();
  }, [lat, lon]);
  return rain;
}

export default function MatchdayOps() {
  const { t, today, dayEnd, delay, onSchedule } = useTournament();
  const rain = useRain(t.coords);
  const left = today.filter((s) => !s.m.score).length;
  const likely = typeof rain === "object" && rain.max >= 50;
  const btn = "rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:border-slate-300 disabled:opacity-40";

  return (
    <Card className="mt-4 p-4">
      <CardHeader title="Matchday Operations" sub={today.length ? `${today[0].when.split(" • ")[0]} • ${left} of ${today.length} matches left` : "No matches scheduled"} />
      <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className={`rounded-lg border p-3 ${t.delayMins ? "border-amber-200 bg-amber-50/60" : "border-emerald-100 bg-emerald-50/50"}`}>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Clock size={13} /> Schedule
          </div>
          <div className={`mt-1 text-base font-semibold ${t.delayMins ? "text-amber-800" : "text-emerald-700"}`}>
            {t.delayMins ? `Running ${t.delayMins} min late` : "Running on schedule"}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <button type="button" className={btn} disabled={!left} onClick={() => delay(15)}>
              +15 min late
            </button>
            {t.delayMins > 0 && (
              <button type="button" className={btn} onClick={onSchedule}>
                Back on schedule
              </button>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-100 p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <Hourglass size={13} /> Day ends (estimate)
          </div>
          <div className="mt-1 text-base font-semibold text-slate-900">{dayEnd ? `~${dayEnd}` : "—"}</div>
          <p className="mt-2 text-[11px] text-slate-500">
            {dayEnd ? `Last kick-off + ${t.matchMins} min slot${t.delayMins ? `, incl. ${t.delayMins} min delay` : ""}` : "Nothing left to play today"}
          </p>
        </div>

        <div className={`rounded-lg border p-3 ${likely ? "border-sky-200 bg-sky-50/70" : "border-slate-100"}`}>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
            <CloudRain size={13} /> Rain chance • next 6 h
          </div>
          <div className={`mt-1 text-base font-semibold ${likely ? "text-sky-800" : "text-slate-900"}`}>
            {rain === "loading" ? "Checking…" : rain === "error" ? "Forecast unavailable" : `${rain.max}%${likely ? " — rain likely" : ""}`}
          </div>
          {typeof rain === "object" && rain.max > 0 && <p className="text-[10px] text-slate-500">Peak around {rain.at} at {t.venue}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[30, 60].map((m) => (
              <button
                key={m}
                type="button"
                className={btn}
                disabled={!left}
                onClick={() => confirm(`Delay today's ${left} remaining matches by ${m} min and notify every team?`) && delay(m, "rain")}
              >
                Reschedule +{m === 60 ? "1 h" : `${m} min`}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
