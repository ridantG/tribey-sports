"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, CircleCheck, IndianRupee, Minus, Plus, Trophy, TriangleAlert, Users } from "lucide-react";
import { Badge, Button, Card, Field, btn, fieldClass } from "@/components/ui";
import { normRoll, registrationErrors } from "@/lib/registration";
import type { Team } from "@/lib/tournament-data";
import { useTournament } from "./TournamentStore";

const cell = "w-full rounded-lg bg-slate-100 px-2.5 py-2 text-sm text-slate-900 outline-hidden focus:ring-2 focus:ring-brand-orange/40";

export default function RegistrationForm() {
  const { t, myTeam, update } = useTournament();
  const [min, max] = t.teamSize;
  const [count, setCount] = useState(min);
  const [errors, setErrors] = useState<string[]>([]);
  const [done, setDone] = useState<Team | null>(null);

  const base = `/tournaments/${t.id}`;
  const slotsLeft = Math.max(0, t.slots - t.teams.filter((x) => x.status === "approved").length);

  const submit = (form: HTMLFormElement) => {
    const f = new FormData(form);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const name = get("team");
    const department = get("department");
    const rows = Array.from({ length: count }, (_, i) => ({
      name: get(`p${i}-name`),
      rollNo: normRoll(get(`p${i}-roll`)),
      year: Number(get(`p${i}-year`)),
      position: get(`p${i}-position`),
    }));

    const problems = registrationErrors({ name, rollNos: rows.map((r) => r.rollNo) }, t.teams);
    setErrors(problems);
    if (problems.length) return;

    // TODO(supabase): insert team + players rows (status "pending") instead of local state.
    const id = `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}-${crypto.randomUUID().slice(0, 4)}`;
    const players = rows.map((r, i) => ({ ...r, id: `${id}-${i + 1}`, department }));
    const team: Team = {
      id,
      name,
      department,
      captainId: players[0].id,
      phone: get("phone"),
      email: get("email"),
      players,
      status: "pending",
      paid: false,
    };
    update((d) => ({ teams: [...d.teams, team], myPlayerId: team.captainId }));
    setDone(team);
  };

  let body;
  if (done) {
    body = (
      <Card className="p-6 text-center">
        <CircleCheck size={40} className="mx-auto text-emerald-600" />
        <h2 className="mt-3 text-xl font-semibold text-slate-900">Registration submitted!</h2>
        <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
          <b>{done.name}</b> ({done.players.length} players) is pending organiser approval. Once approved you&apos;ll get a payment link for the ₹
          {t.entryFee.toLocaleString("en-IN")} entry fee, and every player gets a stats profile.
        </p>
        <div className="mt-4 flex justify-center gap-2">
          <Link href={`${base}/participant`} className={`${btn("primary", "sm")} py-2!`}>
            Go to my team dashboard
          </Link>
          <Link href={`${base}/players/${done.captainId}`} className={`${btn("soft", "sm")} py-2!`}>
            View my profile
          </Link>
        </div>
      </Card>
    );
  } else if (t.status !== "open") {
    body = (
      <Card className="p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Registrations are closed</h2>
        <p className="mt-1 text-sm text-slate-600">Registrations closed on {t.closes}. Follow the matches in the participant view.</p>
        <Link href={`${base}/participant`} className={`${btn("soft", "sm")} mt-4 py-2!`}>
          View bracket
        </Link>
      </Card>
    );
  } else if (myTeam && myTeam.status !== "rejected") {
    body = (
      <Card className="p-6 text-center">
        <h2 className="text-lg font-semibold text-slate-900">You&apos;re already registered with {myTeam.name}</h2>
        <p className="mt-1 text-sm text-slate-600">A player can only play for one team in a tournament.</p>
        <Link href={`${base}/participant`} className={`${btn("soft", "sm")} mt-4 py-2!`}>
          Open your team dashboard
        </Link>
      </Card>
    );
  } else {
    body = (
      <Card className="p-4">
        <h2 className="text-lg font-semibold text-slate-900">Register your team</h2>
        <p className="text-xs text-slate-600">
          Squads of {min}–{max} {t.college} students. Every player needs their college roll number. The organiser verifies the squad before
          confirming your slot.
        </p>
        <form
          className="mt-4 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label="Team name">
              <input name="team" required maxLength={40} placeholder="e.g. CS Strikers" className={fieldClass} />
            </Field>
            <Field label="Department / Hostel">
              <input name="department" required maxLength={60} placeholder="Computer Science" className={fieldClass} />
            </Field>
            <Field label="Captain phone">
              <input name="phone" type="tel" required pattern="[0-9+ ]{10,15}" title="10–15 digits" autoComplete="tel" className={fieldClass} />
            </Field>
            <Field label="Captain college email">
              <input name="email" type="email" required autoComplete="email" placeholder="you@college.edu" className={fieldClass} />
            </Field>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">
                Players ({count} / {max})
              </span>
              <div className="flex gap-1.5">
                <Button type="button" variant="soft" size="sm" disabled={count <= min} onClick={() => setCount((n) => n - 1)} aria-label="Remove last player">
                  <Minus size={12} />
                </Button>
                <Button type="button" variant="soft" size="sm" disabled={count >= max} onClick={() => setCount((n) => n + 1)}>
                  <Plus size={12} /> Add player
                </Button>
              </div>
            </div>
            <div className="mt-2 space-y-2">
              <div className="hidden grid-cols-[1.5rem_2fr_1.3fr_5rem_1.3fr] gap-2 px-1 text-[10px] font-semibold text-slate-500 uppercase sm:grid">
                <span>#</span>
                <span>Full name</span>
                <span>Roll no.</span>
                <span>Year</span>
                <span>Position</span>
              </div>
              {Array.from({ length: count }, (_, i) => (
                <fieldset key={i} className="grid grid-cols-2 items-center gap-2 rounded-xl bg-slate-50 p-2 sm:grid-cols-[1.5rem_2fr_1.3fr_5rem_1.3fr] sm:bg-transparent sm:p-0">
                  <legend className="sr-only">Player {i + 1}</legend>
                  <span className="col-span-2 text-xs font-semibold text-slate-500 sm:col-span-1">
                    {i + 1}
                    {i === 0 && <span className="text-brand-orange sm:hidden"> Captain</span>}
                    {i >= min && <span className="sm:hidden"> (substitute)</span>}
                  </span>
                  <input
                    name={`p${i}-name`}
                    required
                    maxLength={60}
                    placeholder={i === 0 ? "Captain's name" : `Player ${i + 1}${i >= min ? " (sub)" : ""}`}
                    aria-label={`Player ${i + 1} name`}
                    className={`${cell} col-span-2 sm:col-span-1`}
                  />
                  <input
                    name={`p${i}-roll`}
                    required
                    pattern="[A-Za-z0-9\-\/ ]{4,15}"
                    title="College roll number, e.g. CS24-101"
                    placeholder="CS24-101"
                    aria-label={`Player ${i + 1} roll number`}
                    className={`${cell} uppercase`}
                  />
                  <select name={`p${i}-year`} aria-label={`Player ${i + 1} year`} className={cell} defaultValue="2">
                    {[1, 2, 3, 4].map((y) => (
                      <option key={y} value={y}>
                        Year {y}
                      </option>
                    ))}
                  </select>
                  <select name={`p${i}-position`} aria-label={`Player ${i + 1} position`} className={`${cell} col-span-2 sm:col-span-1`}>
                    {t.positions.map((p) => (
                      <option key={p}>{p}</option>
                    ))}
                  </select>
                </fieldset>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">Player 1 is the team captain.</p>
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-700">
            <input name="rules" type="checkbox" required className="mt-0.5 accent-brand-orange" />
            I confirm all players are current {t.college} students and none of them is registered with another team.
          </label>

          {errors.length > 0 && (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
              <div className="flex items-center gap-1.5 font-semibold">
                <TriangleAlert size={14} /> Please fix the following:
              </div>
              <ul className="mt-1 list-disc pl-5">
                {errors.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <div>
              <div className="text-[10px] text-slate-500">Entry fee (pay after approval)</div>
              <div className="text-2xl leading-none font-semibold text-slate-900">₹{t.entryFee.toLocaleString("en-IN")}</div>
            </div>
            <Button variant="accent">{slotsLeft === 0 ? "Join waitlist" : "Submit registration"}</Button>
          </div>
        </form>
      </Card>
    );
  }

  const facts = [
    { icon: CalendarClock, label: "Registration closes", value: t.closes },
    { icon: Users, label: "Slots left", value: `${slotsLeft} of ${t.slots} teams` },
    { icon: IndianRupee, label: "Entry fee", value: `₹${t.entryFee.toLocaleString("en-IN")} per team` },
    { icon: Trophy, label: "Prize pool", value: t.prize },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">{body}</div>
      <Card className="overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote mock photo */}
        <img src={t.photo} alt="" className="h-40 w-full bg-slate-200 object-cover" />
        <div className="space-y-3 p-4">
          <Badge>{t.sport}</Badge>
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3">
              <Icon size={16} className="shrink-0 text-brand-orange" />
              <span>
                <span className="block text-[10px] text-slate-500">{label}</span>
                <span className="block text-xs font-semibold text-slate-900">{value}</span>
              </span>
            </div>
          ))}
          <div className="border-t border-slate-100 pt-3">
            <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">Rules</div>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {t.rules.flatMap((s) => s.items).map(([title, text]) => (
                <li key={title}>
                  <b className="font-semibold">{title}.</b> {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>
    </div>
  );
}
