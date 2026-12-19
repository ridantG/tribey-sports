"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { Activity, ArrowLeft, ArrowRight, Check, CircleCheck, Goal, ImagePlus, Minus, Plus, Rocket, Timer, TriangleAlert, Trophy, Volleyball, X, Zap } from "lucide-react";
import { Badge, Button, Card, CardHeader, Field, Notice, btn, fieldClass, labelClass } from "@/components/ui";
import { capacity, formatError, matchCount, type Format } from "@/lib/host";
import { ConsoleFrame, SideCard } from "./Console";
import { hubNav } from "./hubNav";

type Variant = { name: string; note: string; squad: [min: number, max: number]; mins: number };

/** Each sport and the formats it can be played in; picking a format sets squad size and match length. */
const sports: { name: string; icon: typeof Goal; variants: Variant[] }[] = [
  {
    name: "Football",
    icon: Goal,
    variants: [
      { name: "5-a-side", note: "Futsal court • 2 × 20 min", squad: [5, 8], mins: 40 },
      { name: "7v7", note: "Campus ground • 2 × 20 min", squad: [7, 10], mins: 40 },
      { name: "11-a-side", note: "Full pitch • 2 × 35 min", squad: [11, 16], mins: 70 },
    ],
  },
  {
    name: "Basketball",
    icon: Trophy,
    variants: [
      { name: "5v5", note: "Full court • 4 × 8 min quarters", squad: [5, 10], mins: 40 },
      { name: "3x3", note: "Half court • first to 21 or 10 min", squad: [3, 4], mins: 10 },
    ],
  },
  {
    name: "Cricket",
    icon: Activity,
    variants: [
      { name: "T10", note: "Main ground • 10 overs a side", squad: [11, 15], mins: 90 },
      { name: "T20", note: "Main ground • 20 overs a side", squad: [11, 15], mins: 180 },
      { name: "Box cricket 6v6", note: "Indoor cage • 6 overs", squad: [6, 8], mins: 45 },
    ],
  },
  {
    name: "Volleyball",
    icon: Volleyball,
    variants: [
      { name: "Indoor 6v6", note: "Best of 3 sets to 25", squad: [6, 9], mins: 45 },
      { name: "Beach 2v2", note: "Sand court • best of 3 to 21", squad: [2, 3], mins: 40 },
    ],
  },
  {
    name: "Badminton",
    icon: Zap,
    variants: [
      { name: "Singles", note: "Best of 3 games to 21", squad: [1, 1], mins: 30 },
      { name: "Doubles", note: "Best of 3 games to 21", squad: [2, 3], mins: 30 },
      { name: "Mixed doubles", note: "One man, one woman • best of 3", squad: [2, 2], mins: 30 },
    ],
  },
  {
    name: "Table Tennis",
    icon: Timer,
    variants: [
      { name: "Singles", note: "Best of 5 games to 11", squad: [1, 1], mins: 20 },
      { name: "Doubles", note: "Best of 5 games to 11", squad: [2, 2], mins: 25 },
    ],
  },
];

const MAX_RULES = 20;

/** Shrink an uploaded logo to ≤160 px so the draft stays small in localStorage. */
async function toLogo(file: File) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 160 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale);
  c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/png");
}

const entrants = ["Departments", "Hostels", "Year batches", "Open to all students"];
const eligibility = ["All years (UG & PG)", "Undergraduates only", "Postgraduates only", "First-years only (Freshers' Cup)"];

const formats: { id: Format; name: string; note: string }[] = [
  { id: "groups", name: "Group Stage + Knockout", note: "Groups of 4, top 2 advance. Every squad plays at least 3 matches." },
  { id: "knockout", name: "Knockout", note: "Single elimination. Fast-paced, one bad day and you're out." },
  { id: "league", name: "Round-Robin League", note: "Everyone plays everyone once. Fairest table, most matches." },
];

const initial = {
  sport: "Football",
  variant: "7v7",
  logo: "",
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
  customRules: [] as string[],
  published: false,
};
type Draft = typeof initial;

const steps = ["Basics & Sport", "Format & Venue", "Rules & Eligibility", "Publish"];
const storageKey = "tribey:host-draft:v3";

export default function HostWizard() {
  const [d, setD] = useState(initial);
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }));
  const [logoError, setLogoError] = useState("");
  const sport = sports.find((x) => x.name === d.sport) ?? sports[0];
  const pickVariant = (v: Variant) => setD((x) => ({ ...x, variant: v.name, squadMin: v.squad[0], squadMax: v.squad[1], matchMins: v.mins }));
  const sportLabel = `${d.sport} ${d.variant}`;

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


  const progression = (
    <>
      {step < 3 ? (
        <Button variant="accent" className="w-full" onClick={() => setStep(step + 1)}>
          Continue to {steps[step + 1]} <ArrowRight />
        </Button>
      ) : (
        !d.published && (
          <Button variant="accent" className="w-full" disabled={!canPublish} onClick={() => set("published", true)}>
            <Rocket /> Publish & launch tournament
          </Button>
        )
      )}
      {step > 0 && (
        <Button variant="ghost" size="sm" className="mt-2 w-full" onClick={() => setStep(step - 1)}>
          <ArrowLeft /> Back to {steps[step - 1]}
        </Button>
      )}
      {step === 3 && !canPublish && <p className="mt-2 text-center text-xs text-warning">Fix the flagged steps before publishing.</p>}
    </>
  );

  return (
    <ConsoleFrame
      nav={hubNav()}
      footer={<SideCard title="Draft" sub={d.name || "Untitled tournament"} status={d.published ? "Live" : undefined} />}
      top={
        <>
          <span className="text-sm text-subtle">
            <span className="hidden sm:inline">
              Host a tournament <span className="text-faint">›</span>{" "}
            </span>
            <span className="font-semibold text-brand">
              Stage {step + 1} of {steps.length}
            </span>
          </span>
          <Badge tone={loaded ? "success" : "neutral"} dot className="ml-auto">
            {loaded ? "Draft saved" : "Loading draft…"}
          </Badge>
          <Link href="/tournaments" className={btn("outline", "sm")}>
            Exit
          </Link>
        </>
      }
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-display font-bold text-ink sm:text-4xl">{["Basics & Sport Discipline", "Format Architecture & Pitch Scheduling", "Eligibility & Fair Play Rules", "Review & Publish"][step]}</h1>
          <p className="mt-1 text-sm text-muted">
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
        <ol className="flex flex-wrap gap-1.5" aria-label="Wizard steps">
          {steps.map((s, i) => {
            const done = i < 3 ? errors[i].length === 0 : d.published;
            return (
              <li key={s}>
                <button
                  type="button"
                  onClick={() => setStep(i)}
                  aria-current={i === step ? "step" : undefined}
                  className={`flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-semibold transition-colors ${
                    i === step ? "border-brand bg-brand-soft text-brand-strong" : "border-line bg-surface text-muted hover:border-line-strong"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 items-center justify-center rounded-full text-xs ${
                      done ? "bg-success-solid text-white" : i === step ? "bg-brand text-white" : "bg-well-strong text-subtle"
                    }`}
                  >
                    {done ? <Check size={12} aria-label="complete" /> : i + 1}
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
                  {sports.map((x) => {
                    const on = d.sport === x.name;
                    return (
                      <button
                        key={x.name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => {
                          if (on) return;
                          set("sport", x.name);
                          pickVariant(x.variants[0]);
                        }}
                        className={`rounded-control border p-3 text-left transition-colors ${on ? "border-brand bg-brand-soft ring-1 ring-brand-line" : "border-line bg-surface hover:border-field-line"}`}
                      >
                        <x.icon size={18} className={on ? "text-brand" : "text-subtle"} />
                        <span className="mt-2 block text-sm font-semibold text-ink">{x.name}</span>
                        <span className="block text-xs text-subtle">{x.variants.map((v) => v.name).join(" • ")}</span>
                      </button>
                    );
                  })}
                </div>
                <div className={`mt-5 ${labelClass}`}>{d.sport} format</div>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {sport.variants.map((v) => {
                    const on = d.variant === v.name;
                    return (
                      <button
                        key={v.name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => pickVariant(v)}
                        className={`rounded-control border px-3 py-2.5 text-left transition-colors ${on ? "border-ink bg-ink text-white" : "border-line bg-surface text-body hover:border-field-line"}`}
                      >
                        <span className="block text-sm font-semibold">{v.name}</span>
                        <span className={`block text-xs ${on ? "text-faint" : "text-subtle"}`}>
                          {v.note} • {v.squad[0] === v.squad[1] ? v.squad[0] : `${v.squad[0]}–${v.squad[1]}`} per team
                        </span>
                      </button>
                    );
                  })}
                </div>
              </Section>

              <Section n={2} title="Tournament Identity & Host">
                <div className="mb-3 flex items-center gap-3">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-card border border-dashed border-field-line bg-well">
                    {d.logo ? (
                      // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                      <img src={d.logo} alt="Tournament logo" className="h-full w-full object-contain" />
                    ) : (
                      <ImagePlus size={20} className="text-subtle" />
                    )}
                  </span>
                  <div>
                    <div className="text-sm font-medium text-body">Tournament logo</div>
                    <div className="mt-1 flex items-center gap-2">
                      <label className={`${btn("outline", "xs")} cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand`}>
                        {d.logo ? "Change" : "Upload logo"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            e.target.value = "";
                            if (!file) return;
                            if (file.size > 5_000_000) return setLogoError("Logo must be under 5 MB.");
                            try {
                              set("logo", await toLogo(file));
                              setLogoError("");
                            } catch {
                              setLogoError("Couldn't read that image — try a PNG or JPG.");
                            }
                          }}
                        />
                      </label>
                      {d.logo && (
                        <Button type="button" variant="ghost" size="xs" onClick={() => set("logo", "")}>
                          Remove
                        </Button>
                      )}
                    </div>
                    <p role={logoError ? "alert" : undefined} className={`mt-1 text-xs ${logoError ? "font-medium text-danger" : "text-subtle"}`}>{logoError || "PNG, JPG or WebP • shown on fixtures and the registration page"}</p>
                  </div>
                </div>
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
                <p className="mt-2 text-xs text-subtle">Free to enter for students. Awards are presented at the closing ceremony.</p>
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
                        className={`rounded-control border p-3 text-left transition-colors ${on ? "border-brand bg-brand-soft ring-1 ring-brand-line" : "border-line bg-surface hover:border-field-line"}`}
                      >
                        <span className="block text-sm font-semibold text-ink">{f.name}</span>
                        <span className="mt-1 block text-xs text-subtle">{f.note}</span>
                        <span className={`mt-2 block text-xs font-semibold ${err ? "text-danger" : "text-body"}`}>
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
                    <div className={labelClass}>Deadlock resolution (in order)</div>
                    <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                      {[["PTS", "Points"], ["GD", "Goal difference"], ["GS", "Goals scored"]].map(([k, l], i) => (
                        <div key={k} className="rounded-control border border-line bg-well px-2 py-3">
                          <div className="text-xs font-semibold text-brand">Priority {i + 1}</div>
                          <div className="font-display text-2xl leading-tight font-bold text-ink">{k}</div>
                          <div className="text-xs text-subtle">{l}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </Section>

              <Section n={4} title="Additional Rules" sub="Anything specific to this tournament — added to the rulebook squads see">
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const input = e.currentTarget.elements.namedItem("rule") as HTMLInputElement;
                    const rule = input.value.trim();
                    if (rule && !d.customRules.includes(rule) && d.customRules.length < MAX_RULES) set("customRules", [...d.customRules, rule]);
                    input.value = "";
                  }}
                >
                  <input
                    name="rule"
                    maxLength={200}
                    disabled={d.customRules.length >= MAX_RULES}
                    placeholder="e.g. Jerseys must show the department name on the back"
                    aria-label="New rule"
                    className={fieldClass}
                  />
                  <Button variant="primary" size="sm" className="h-10" disabled={d.customRules.length >= MAX_RULES}>
                    <Plus /> Add rule
                  </Button>
                </form>
                {d.customRules.length > 0 ? (
                  <ol className="mt-3 space-y-1.5">
                    {d.customRules.map((r, i) => (
                      <li key={r} className="flex items-center gap-2 rounded-control border border-line-soft bg-well py-1.5 pr-1.5 pl-3 text-sm text-ink">
                        <span className="font-semibold text-subtle tabular-nums">{i + 1}.</span>
                        <span className="flex-1">{r}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          icon
                          aria-label={`Remove rule ${i + 1}`}
                          onClick={() => set("customRules", d.customRules.filter((x) => x !== r))}
                        >
                          <X />
                        </Button>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <p className="mt-2 text-xs text-subtle">No extra rules yet. The standard college rulebook always applies.</p>
                )}
                {d.customRules.length >= MAX_RULES && <p className="mt-2 text-xs text-warning">That&apos;s the maximum of {MAX_RULES} rules.</p>}
              </Section>
            </>
          )}

          {step === 3 && (
            <Card className="p-5">
              {d.published ? (
                <div className="py-6 text-center">
                  <CircleCheck size={36} className="mx-auto text-success" />
                  <h2 className="mt-2 text-lg font-semibold text-ink">{d.name} is published (demo)</h2>
                  <p className="text-sm text-subtle">Saved on this device.</p>
                  <div className="mt-4 flex justify-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => setD(initial)}>
                      Start a new draft
                    </Button>
                    <Link href="/tournaments" className={btn("primary", "sm")}>
                      Back to tournaments
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    {d.logo && (
                      // eslint-disable-next-line @next/next/no-img-element -- local data URL preview
                      <img src={d.logo} alt="" className="h-12 w-12 rounded-control border border-line object-contain" />
                    )}
                    <CardHeader title="Review" sub="Everything squads will see on the registration page" />
                  </div>
                  <dl className="mt-5 grid grid-cols-1 gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
                    {[
                      ["Tournament", `${d.name || "—"}${d.tagline ? ` • ${d.tagline}` : ""}`],
                      ["Organiser", d.organiser || "—"],
                      ["Sport", sportLabel],
                      ["Dates", d.start && d.end ? `${d.start} → ${d.end} • ${d.from}–${d.to}` : "—"],
                      ["Venue", `${d.venue || "—"} • ${d.pitches} pitch${d.pitches > 1 ? "es" : ""}`],
                      ["Format", `${formats.find((f) => f.id === d.format)!.name} • ${matches || "—"} matches`],
                      ["Teams", `${d.squads} ${d.entrants === entrants[3] ? "teams" : d.entrants.toLowerCase()} × ${d.squadMin}–${d.squadMax} players`],
                      ["Who can play", d.eligible],
                      ["Awards", d.awards || "—"],
                      ["Verification", [d.idCheck && "College ID check", d.medical && "Fitness consent"].filter(Boolean).join(" • ") || "None"],
                      ["Discipline", `${d.yellowBan} yellows = ban • walkover after ${d.walkover} min`],
                    ].map(([k, v]) => (
                      <div key={k} className="border-b border-line-soft pb-2">
                        <dt className="text-label font-semibold text-subtle uppercase">{k}</dt>
                        <dd className="mt-0.5 font-medium text-ink">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {d.customRules.length > 0 && (
                    <div className="mt-4">
                      <div className="text-label font-semibold text-subtle uppercase">Additional rules</div>
                      <ol className="mt-1 list-decimal space-y-1 pl-4 text-sm text-ink">
                        {d.customRules.map((r) => (
                          <li key={r}>{r}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </>
              )}
            </Card>
          )}

          {step < 3 && errors[step].length > 0 && (
            <Notice tone="warning" icon={<TriangleAlert size={18} />} title="Before you continue">
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {errors[step].map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </Notice>
          )}

          <Card className="p-4 lg:hidden">{progression}</Card>
        </div>

        <div className="space-y-4">
          <Card className="p-4 sm:p-5">
            <CardHeader title="Configuration Audit" action={<span className="text-xs font-semibold text-subtle">{ready}/3 ready</span>} />
            <ul className="mt-3 space-y-2">
              {[
                ["Basics & Sport", `${d.squads} teams • ${sportLabel} • ${d.organiser || "No organiser"}`],
                ["Format & Venue", `${d.venue || "No venue"} • ${matches || "?"} matches`],
                ["Rules & Eligibility", `${d.squadMin}–${d.squadMax} players • ${d.customRules.length} extra rule${d.customRules.length === 1 ? "" : "s"}`],
              ].map(([title, sub], i) => (
                <li key={title} className="flex items-start gap-2.5 rounded-control border border-line-soft bg-well px-3 py-2.5">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${errors[i].length ? "bg-warning-muted text-warning" : "bg-success-solid text-white"}`}>
                    {errors[i].length ? <span className="text-xs font-bold" aria-label="needs attention">!</span> : <Check size={12} aria-label="ready" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{title}</span>
                    <span className="block truncate text-xs text-subtle">{sub}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className={`mt-4 flex justify-between ${labelClass}`}>
              Publish readiness <span>{Math.round((ready / 3) * 100)}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-well-strong">
              <div className="h-full rounded-full bg-success-solid transition-[width] duration-500" style={{ width: `${(ready / 3) * 100}%` }} />
            </div>
          </Card>

          <Card className="p-4 sm:p-5">
            <CardHeader title="Capacity Meter" sub="Pitch time needed vs your play windows" />
            <div className="mt-3 flex items-baseline justify-between">
              <span className="text-xs text-subtle">Matches</span>
              <span className="font-display text-3xl leading-none font-bold text-ink">{matches || "—"}</span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-well-strong">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${!cap.available ? "bg-line" : cap.fits ? "bg-success-solid" : "bg-danger-solid"}`}
                style={{ width: `${cap.available ? Math.min(100, (cap.needed / cap.available) * 100) : 100}%` }}
              />
            </div>
            <p className={`mt-2 text-xs ${cap.fits || !cap.available ? "text-subtle" : "text-danger"}`}>
              {!cap.available
                ? "Set dates and a daily window to check capacity."
                : `${Math.round(cap.needed / 60)}h of ${Math.round(cap.available / 60)}h used across ${cap.days} day${cap.days > 1 ? "s" : ""} on ${d.pitches} pitch${d.pitches > 1 ? "es" : ""}.${
                    cap.fits ? "" : " Add a day, a pitch, or widen the window."
                  }`}
            </p>
          </Card>

          <Card className="hidden p-4 sm:p-5 lg:block">{progression}</Card>
        </div>
      </div>
    </ConsoleFrame>
  );
}

function Section({ n, title, sub, children }: { n: number; title: string; sub?: string; children: ReactNode }) {
  return (
    <Card className="p-4 sm:p-5">
      <CardHeader icon={<span className="text-sm font-bold">{n}</span>} title={title} sub={sub} />
      <div className="mt-3">{children}</div>
    </Card>
  );
}

function Stepper({ value, onChange, min, max, step = 1 }: { value: number; onChange: (v: number) => void; min: number; max: number; step?: number }) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v || min));
  return (
    <div className="flex items-center gap-1.5">
      <Button type="button" variant="soft" icon aria-label="Decrease" className="h-10 rounded-control" disabled={value <= min} onClick={() => onChange(clamp(value - step))}>
        <Minus />
      </Button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        onBlur={() => onChange(clamp(value))}
        className={`${fieldClass} min-w-0 text-center font-semibold tabular-nums`}
      />
      <Button type="button" variant="soft" icon aria-label="Increase" className="h-10 rounded-control" disabled={value >= max} onClick={() => onChange(clamp(value + step))}>
        <Plus />
      </Button>
    </div>
  );
}

function Toggle({ checked, onChange, title, sub }: { checked: boolean; onChange: (v: boolean) => void; title: string; sub: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-3 rounded-control border border-line p-3 transition-colors hover:border-line-strong sm:p-4">
      <span>
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-sm text-subtle">{sub}</span>
      </span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-brand" />
    </label>
  );
}
