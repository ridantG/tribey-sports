"use client";

import { useEffect, useState } from "react";
import { CloudRain, Clock, Hourglass } from "lucide-react";
import { Button, Card, CardHeader } from "@/components/ui";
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

  const forecast = rain === "loading" ? "Checking…" : rain === "error" ? "Forecast unavailable" : `${rain.max}%${likely ? `, likely around ${rain.at}` : ""}`;

  return (
    <Card className="p-4 sm:p-5">
      <CardHeader title="Today's schedule" sub={today.length ? `${left} of ${today.length} matches left` : "No matches scheduled"} />
      <dl className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
        <div className="flex items-center gap-2">
          <Clock size={16} className={`shrink-0 ${t.delayMins ? "text-warning" : "text-success"}`} />
          <dt className="sr-only">Schedule</dt>
          <dd className={`font-semibold ${t.delayMins ? "text-warning" : "text-success"}`}>{t.delayMins ? `Running ${t.delayMins} min late` : "On schedule"}</dd>
        </div>
        <div className="flex items-center gap-2">
          <Hourglass size={16} className="shrink-0 text-subtle" />
          <dt className="text-muted">Day ends</dt>
          <dd className="font-semibold text-ink">{dayEnd ? `~${dayEnd}` : "—"}</dd>
        </div>
        <div className="flex items-center gap-2">
          <CloudRain size={16} className={`shrink-0 ${likely ? "text-info" : "text-subtle"}`} />
          <dt className="text-muted">Rain</dt>
          <dd className={`font-semibold ${likely ? "text-info" : "text-ink"}`}>{forecast}</dd>
        </div>
      </dl>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line-soft pt-4">
        <span className="mr-1 text-sm text-muted">Running late?</span>
        <Button type="button" variant="outline" size="xs" disabled={!left} onClick={() => delay(15)}>
          +15 min
        </Button>
        {[30, 60].map((m) => (
          <Button
            key={m}
            type="button"
            variant="outline"
            size="xs"
            disabled={!left}
            onClick={() => confirm(`Delay today's ${left} remaining matches by ${m} min for rain and notify every team?`) && delay(m, "rain")}
          >
            Rain delay +{m === 60 ? "1 h" : `${m} min`}
          </Button>
        ))}
        {t.delayMins > 0 && (
          <Button type="button" variant="ghost" size="xs" onClick={onSchedule}>
            Back on schedule
          </Button>
        )}
      </div>
    </Card>
  );
}
