"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, Check, CircleCheck, Goal, Minus, Plus, Rocket, Timer, TriangleAlert, Trophy, Volleyball, Zap } from "lucide-react";
import { Button, Card, CardHeader, Field, fieldClass } from "@/components/ui";
import { capacity, formatError, matchCount, type Format } from "@/lib/host";
import { ConsoleFrame, SideCard } from "./Console";
import { hubNav } from "./hubNav";

const sports = [
  { name: "Football 7v7", note: "Campus ground • 2 × 20 min halves", icon: Goal, squad: [7, 10], mins: 40 },
  { name: "Cricket T10", note: "Main ground • 10 overs a side", icon: Activity, squad: [11, 15], mins: 90 },
  { name: "Basketball 5v5", note: "Indoor court • 4 × 8 min quarters", icon: Trophy, squad: [5, 10], mins: 40 },
  { name: "Volleyball", note: "Best of 3 sets to 25", icon: Volleyball, squad: [6, 9], mins: 45 },
  { name: "Badminton Doubles", note: "Sports complex • best of 3", icon: Zap, squad: [2, 3], mins: 30 },
  { name: "Table Tennis", note: "Singles • best of 5 games", icon: Timer, squad: [1, 2], mins: 20 },
] as const;

const entrants = ["Departments", "Hostels", "Year batches", "Open to all students"];
const eligibility = ["All years (UG & PG)", "Undergraduates only", "Postgraduates only", "First-years only (Freshers' Cup)"];

const formats: { id: Format; name: string; note: string }[] = [
  { id: "groups", name: "Group Stage + Knockout", note: "Groups of 4, top 2 advance. Every squad plays at least 3 matches." },
  { id: "knockout", name: "Knockout", note: "Single elimination. Fast-paced, one bad day and you're out." },
  { id: "league", name: "Round-Robin League", note: "Everyone plays everyone once. Fairest table, most matches." },
];

const initial = {
  sport: "Football 7v7",
  name: "",
  tagline: "",
  organiser: "Sports Council",
  hotline: "",
  start: "",
  end: "",
  from: "16:00",
  to: "22:30",
  squads: 16,
  entrants: entrants[0],
  awards: "Trophy, medals & certificates",
  format: "groups" as Format,
  venue: "",
  pitches: 2,
  matchMins: 40,
  bufferMins: 10,
  squadMin: 7,
  squadMax: 10,
  eligible: eligibility[0],
  idCheck: true,
  medical: true,
  yellowBan: 2,
  walkover: 15,
  published: false,
};
type Draft = typeof initial;

const steps = ["Basics & Sport", "Format & Venue", "Rules & Eligibility", "Publish"];
const storageKey = "tribey:host-draft:v2";

export default function HostWizard() {
  const [d, setD] = useState(initial);
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));

  // ponytail: draft lives in localStorage; publishing should insert into Supabase `tournaments`.
  useEffect(() => {
    const load = () => {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved) setD({ ...initial, ...JSON.parse(saved) });
      } catch {
        localStorage.removeItem(storageKey);
      }
      setLoaded(true);
    };
    load();
  }, []);
  useEffect(() => {
    if (loaded) localStorage.setItem(storageKey, JSON.stringify(d));
  }, [d, loaded]);

  const matches = formatError(d.format, d.squads) ? 0 : matchCount(d.format, d.squads);
  const cap = capacity({ matches, pitches: d.pitches, matchMins: d.matchMins, bufferMins: d.bufferMins, start: d.start, end: d.end, from: d.from, to: d.to });

  const errors = [
    [
      d.name.trim().length < 4 && "Give the tournament a name (at least 4 characters).",
      !d.organiser.trim() && "Add the organising body (council, club or department).",
      (!d.start || !d.end) && "Pick the start and end dates.",
      d.start && d.end && d.end < d.start && "The end date is before the start date.",
      d.to <= d.from && "The daily play window must end after it starts.",
      d.squads < 2 && "You need at least 2 squads.",
    ],
    [
      formatError(d.format, d.squads),
      !d.venue.trim() && "Add the venue.",
      d.pitches < 1 && "At least one pitch is needed.",
      d.matchMins < 5 && "Matches must be at least 5 minutes.",
    ],
    [d.squadMin < 1 && "Squads need at least 1 player.", d.squadMax < d.squadMin && "Maximum squad size is below the minimum."],
  ].map((list) => list.filter((e): e is string => !!e));
  const ready = errors.filter((e) => e.length === 0).length;
  const canPublish = errors.every((e) => e.length === 0);


  return (
    <ConsoleFrame
      nav={hubNav()}
      footer={<SideCard title="Draft" sub={d.name || "Untitled tournament"} status={d.published ? "Live" : undefined} />}
      top={
        <>
          <span className="text-[11px] text-slate-500">
            Host Tournament Wizard <span className="text-slate-300">›</span>{" "}
            <span className="font-semibold text-brand-orange">
              Stage {step + 1} of {steps.length}
            </span>
          </span>
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-semibold text-emerald-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {loaded ? "Draft auto-saved" : "Loading draft…"}
          </span>
          <Link href="/tournaments" className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-slate-300">
            Exit to dashboard
          </Link>
        </>
      }
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">{["Basics & Sport Discipline", "Format Architecture & Pitch Scheduling", "Eligibility & Fair Play Rules", "Review & Publish"][step]}</h1>
          <p className="text-xs text-slate-500">
            {
              [
                "Sport, organiser, schedule windows, slots and awards.",
                "Bracket structure, venue and pitch allocation, match timing.",
                "Who can play, college ID checks and the disciplinary code.",
                "Check every setting, then open registrations.",
              ][step]
            }
          </p>
        </div>
        <ol className="flex flex-wrap gap-1.5">
          {steps.map((s, i) => {
            const done = i < 3 ? errors[i].length === 0 : d.published;
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${
                    i === step ? "border-brand-orange bg-brand-orange/5 text-brand-orange" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full text-[9px] ${
                      done ? "bg-emerald-500 text-white" : i === step ? "bg-brand-orange text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {done ? <Check size={10} /> : i + 1}
                  </span>
                  {s}
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {step === 0 && (
            <>
              <Section n={1} title="Select Sport Discipline">
                <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
                  {sports.map((s) => {
                    const on = d.sport === s.name;
                    return (
                      <button
                        key={s.name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setD((x) => ({ ...x, sport: s.name, squadMin: s.squad[0], squadMax: s.squad[1], matchMins: s.mins }))}
                        className={`rounded-lg border p-3 text-left transition ${on ? "border-brand-orange bg-brand-orange/5 ring-1 ring-brand-orange/30" : "border-slate-200 hover:border-slate-300"}`}
                      >
                        <s.icon size={16} className={on ? "text-brand-orange" : "text-slate-400"} />
                        <span className="mt-2 block text-xs font-semibold text-slate-900">{s.name}</span>
                        <span className="block text-[10px] text-slate-500">{s.note}</span>
                      </button>
                    );
                  })}
                </div>
              </Section>

              <Section n={2} title="Tournament Identity & Host">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Field label="Official tournament name">
                      <input value={d.name} onChange={(e) => set("name", e.target.value)} maxLength={60} placeholder="e.g. Inter-Department Football Cup" className={fieldClass} />
                    </Field>
                  </div>
                  <Field label="Organising body">
                    <input value={d.organiser} onChange={(e) => set("organiser", e.target.value)} maxLength={60} placeholder="Sports Council / Football Club" className={fieldClass} />
                  </Field>
                  <Field label="Edition">
                    <input value={d.tagline} onChange={(e) => set("tagline", e.target.value)} maxLength={60} placeholder="2026–27 season" className={fieldClass} />
                  </Field>
                  <Field label="Sports secretary contact">
                    <input value={d.hotline} onChange={(e) => set("hotline", e.target.value)} type="tel" autoComplete="tel" placeholder="+91 98XXX XXXXX" className={fieldClass} />
                  </Field>
                </div>
              </Section>

              <Section n={3} title="Schedule & Play Windows">
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <Field label="Start date">
                    <input type="date" value={d.start} onChange={(e) => set("start", e.target.value)} className={fieldClass} />
                  </Field>
                  <Field label="End date">
                    <input type="date" value={d.end} min={d.start} onChange={(e) => set("end", e.target.value)} className={fieldClass} />
                  </Field>
                  <Field label="Daily start">
                    <input type="time" value={d.from} onChange={(e) => set("from", e.target.value)} className={fieldClass} />
                  </Field>
                  <Field label="Daily end">
                    <input type="time" value={d.to} onChange={(e) => set("to", e.target.value)} className={fieldClass} />
                  </Field>
                </div>
              </Section>

              <Section n={4} title="Slots & Awards">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <Field label="Team slots">
                    <Stepper value={d.squads} onChange={(v) => set("squads", v)} min={2} max={64} />
                  </Field>
                  <Field label="Teams represent">
                    <select value={d.entrants} onChange={(e) => set("entrants", e.target.value)} className={fieldClass}>
                      {entrants.map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Awards">
                    <input value={d.awards} onChange={(e) => set("awards", e.target.value)} maxLength={80} className={fieldClass} />
                  </Field>
                </div>
                <p className="mt-2 text-[11px] text-slate-500">Free to enter for students. Awards are presented at the closing ceremony.</p>
              </Section>
            </>
          )}

          {step === 1 && (
            <>
              <Section n={1} title="Tournament Architecture" sub={`${d.squads} squads`}>
                <div className="grid grid-cols-1 gap-2 md:grid-cols-3">
                  {formats.map((f) => {
                    const on = d.format === f.id;
                    const err = formatError(f.id, d.squads);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => set("format", f.id)}
                        className={`rounded-lg border p-3 text-left ${on ? "border-brand-orange bg-brand-orange/5 ring-1 ring-brand-orange/30" : "border-slate-200 hover:border-slate-300"}`}
                      >
                        <span className="block text-xs font-semibold text-slate-900">{f.name}</span>
                        <span className="mt-1 block text-[10px] text-slate-500">{f.note}</span>
                        <span className={`mt-2 block text-[10px] font-semibold ${err ? "text-red-600" : "text-slate-700"}`}>
                          {err ?? `${matchCount(f.id, d.squads)} matches`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Section>

              <Section n={2} title="Venue & Pitch Operations">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <div className="md:col-span-2">
                    <Field label="Venue">
                      <input value={d.venue} onChange={(e) => set("venue", e.target.value)} placeholder="e.g. Main Campus Ground" className={fieldClass} />
                    </Field>
                  </div>
                  <Field label="Pitches / courts in use">
                    <Stepper value={d.pitches} onChange={(v) => set("pitches", v)} min={1} max={12} />
                  </Field>
                  <Field label="Match duration (min)">
                    <Stepper value={d.matchMins} onChange={(v) => set("matchMins", v)} min={5} max={180} step={5} />
                  </Field>
                  <Field label="Rest / changeover buffer (min)">
                    <Stepper value={d.bufferMins} onChange={(v) => set("bufferMins", v)} min={0} max={60} step={5} />
                  </Field>
                </div>
              </Section>
            </>
          )}

          {step === 2 && (
            <>
              <Section n={1} title="Eligibility & Squad Limits">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                  <Field label="Min squad size">
                    <Stepper value={d.squadMin} onChange={(v) => set("squadMin", v)} min={1} max={30} />
                  </Field>
                  <Field label="Max squad size">
                    <Stepper value={d.squadMax} onChange={(v) => set("squadMax", v)} min={1} max={30} />
                  </Field>
                  <Field label="Who can play">
                    <select value={d.eligible} onChange={(e) => set("eligible", e.target.value)} className={fieldClass}>
                      {eligibility.map((a) => (
                        <option key={a}>{a}</option>
                      ))}
                    </select>
                  </Field>
                </div>
              </Section>

              <Section n={2} title="Student Verification">
                <div className="space-y-2">
                  <Toggle checked={d.idCheck} onChange={(v) => set("idCheck", v)} title="College ID check at the pitch desk" sub="Every player shows their college ID card; the roll number must match the registered squad." />
                  <Toggle checked={d.medical} onChange={(v) => set("medical", v)} title="Medical fitness & code of conduct" sub="Captains confirm every player is fit to play and accepts the college sports code of conduct." />
                </div>
              </Section>

              <Section n={3} title="Disciplinary System & Tie-Breakers">
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  <Field label="Yellow cards for a 1-match ban">
                    <Stepper value={d.yellowBan} onChange={(v) => set("yellowBan", v)} min={1} max={5} />
                  </Field>
                  <Field label="Walkover after (min late)">
                    <Stepper value={d.walkover} onChange={(v) => set("walkover", v)} min={0} max={60} step={5} />
                  </Field>
                </div>
                {d.format !== "knockout" && (
                  <div className="mt-3">
                    <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">Deadlock resolution (in order)</div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                      {[["PTS", "Points"], ["GD", "Goal difference"], ["GS", "Goals scored"]].map(([k, l], i) => (
                        <div key={k} className="rounded-lg border border-slate-100 py-2">
                          <div className="text-[9px] font-semibold text-brand-orange">Priority {i + 1}</div>
                          <div className="text-sm font-bold text-slate-900">{k}</div>
                          <div className="text-[10px] text-slate-500">{l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Section>
            </>
          )}

          {step === 3 && (
            <Card className="p-5">
              {d.published ? (
                <div className="py-6 text-center">
                  <CircleCheck size={36} className="mx-auto text-emerald-600" />
                  <h2 className="mt-2 text-lg font-semibold text-slate-900">{d.name} is published (demo)</h2>
                  <p className="text-xs text-slate-500">Saved on this device.</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setD(initial)}>
                      Start a new draft
                    </Button>
                    <Link href="/tournaments" className="inline-flex items-center rounded-full bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white">
                      Back to tournaments
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <CardHeader title="Review" sub="Everything squads will see on the registration page" />
                  <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-xs sm:grid-cols-2">
                    {[
                      ["Tournament", `${d.name || "—"}${d.tagline ? ` • ${d.tagline}` : ""}`],
                      ["Organiser", d.organiser || "—"],
                      ["Sport", d.sport],
                      ["Dates", d.start && d.end ? `${d.start} → ${d.end} • ${d.from}–${d.to}` : "—"],
                      ["Venue", `${d.venue || "—"} • ${d.pitches} pitch${d.pitches > 1 ? "es" : ""}`],
                      ["Format", `${formats.find((f) => f.id === d.format)!.name} • ${matches || "—"} matches`],
                      ["Teams", `${d.squads} ${d.entrants === entrants[3] ? "teams" : d.entrants.toLowerCase()} × ${d.squadMin}–${d.squadMax} players`],
                      ["Who can play", d.eligible],
                      ["Awards", d.awards || "—"],
                      ["Verification", [d.idCheck && "College ID check", d.medical && "Fitness consent"].filter(Boolean).join(" • ") || "None"],
                      ["Discipline", `${d.yellowBan} yellows = ban • walkover after ${d.walkover} min`],
                    ].map(([k, v]) => (
                      <div key={k} className="border-b border-slate-100 pb-2">
                        <dt className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">{k}</dt>
                        <dd className="mt-0.5 font-medium text-slate-800">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </Card>
          )}

          {step < 3 && errors[step].length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {errors[step].map((e) => (
                <p key={e} className="flex items-center gap-2">
                  <TriangleAlert size={13} /> {e}
                </p>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <Card className="p-4">
            <CardHeader title="Configuration Audit" action={<span className="text-[10px] font-semibold text-slate-500">{ready}/3 ready</span>} />
            <ul className="mt-3 space-y-2">
              {[
                ["Basics & Sport", `${d.squads} teams • ${d.sport} • ${d.organiser || "No organiser"}`],
                ["Format & Venue", `${d.venue || "No venue"} • ${matches || "?"} matches`],
                ["Rules & Eligibility", `${d.squadMin}–${d.squadMax} players • ${d.eligible}`],
              ].map(([title, sub], i) => (
                <li key={title} className="flex items-start gap-2.5 rounded-lg bg-slate-50/70 px-3 py-2">
                  <span className={`mt-0.5 flex h-4 w-4 items-center justify-center rounded-full ${errors[i].length ? "bg-amber-100 text-amber-700" : "bg-emerald-500 text-white"}`}>
                    {errors[i].length ? <span className="text-[9px] font-bold">!</span> : <Check size={10} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold text-slate-800">{title}</span>
                    <span className="block truncate text-[10px] text-slate-500">{sub}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between text-[10px] font-semibold text-slate-500 uppercase">
              Publish readiness <span>{Math.round((ready / 3) * 100)}%</span>
            </div>
            <div className="mt-1 h-1 rounded-full bg-slate-100">
              <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(ready / 3) * 100}%` }} />
            </div>
          </Card>

          <Card className="p-4">
            <CardHeader title="Capacity Meter" sub="Pitch time needed vs your play windows" />
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-[11px] text-slate-500">Matches</span>
              <span className="text-lg font-bold text-slate-900">{matches || "—"}</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${!cap.available ? "bg-slate-200" : cap.fits ? "bg-emerald-500" : "bg-red-500"}`}
                style={{ width: `${cap.available ? Math.min(100, (cap.needed / cap.available) * 100) : 100}%` }}
              />
            </div>
            <p className={`mt-2 text-[11px] ${cap.fits || !cap.available ? "text-slate-500" : "text-red-600"}`}>
              {!cap.available
                ? "Set dates and a daily window to check capacity."
                : `${Math.round(cap.needed / 60)}h of ${Math.round(cap.available / 60)}h used across ${cap.days} day${cap.days > 1 ? "s" : ""} on ${d.pitches} pitch${d.pitches > 1 ? "es" : ""}.${
                    cap.fits ? "" : " Add a day, a pitch, or widen the window."
                  }`}
            </p>
          </Card>

          <Card className="p-4">
            <div className="text-[10px] font-semibold tracking-wide text-slate-400 uppercase">Step progression</div>
            {step < 3 ? (
              <Button variant="accent" size="sm" className="mt-2 w-full py-2!" onClick={() => setStep(step + 1)}>
                Continue to {steps[step + 1]} <ArrowRight size={13} />
              </Button>
            ) : (
              !d.published && (
                <Button variant="accent" size="sm" className="mt-2 w-full py-2!" disabled={!canPublish} onClick={() => set("published", true)}>
                  <Rocket size={13} /> Publish & launch tournament
                </Button>
              )
            )}
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="mt-2 flex w-full items-center justify-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900">
                <ArrowLeft size={12} /> Back to {steps[step - 1]}
              </button>
            )}
            {step === 3 && !canPublish && <p className="mt-2 text-center text-[10px] text-amber-700">Fix the flagged steps before publishing.</p>}
          </Card>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function Section({ n, title, sub, children }: { n: number; title: string; sub?: string; children: ReactNode }) {
  return (
    <Card className="p-4">
      <CardHeader icon={<span className="text-[11px] font-bold">{n}</span>} title={title} sub={sub} />
      <div className="mt-3">{children}</div>
    </Card>
  );
}

function Stepper({ value, onChange, min, max, step = 1 }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v || min));
  const b = "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 disabled:opacity-40";
  return (
    <div className="mt-1 flex items-center gap-1.5">
      <button type="button" aria-label="Decrease" className={b} disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
        <Minus size={13} />
      </button>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        onBlur={() => onChange(clamp(value))}
        className="h-9 w-full min-w-0 rounded-lg bg-slate-100 text-center text-sm font-semibold text-slate-900 tabular-nums outline-hidden focus:ring-2 focus:ring-brand-orange/40"
      />
      <button type="button" aria-label="Increase" className={b} disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
        <Plus size={13} />
      </button>
    </div>
  );
}

function Toggle({ checked, onChange, title, sub }: { checked: boolean; onChange: (v: boolean) => void; title: string; sub: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-slate-100 p-3">
      <span>
        <span className="block text-xs font-semibold text-slate-900">{title}</span>
        <span className="block text-[11px] text-slate-500">{sub}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-orange" />
    </label>
  );
}
