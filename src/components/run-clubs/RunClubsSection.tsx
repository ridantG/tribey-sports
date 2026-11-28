"use client";

import { useState } from "react";
import { Clock, Footprints, Medal, Route, TrendingUp, Trophy, Users } from "lucide-react";
import { Badge, Button, Card, Pill, SectionHeader } from "@/components/ui";
import { clubFilters, clubs, race } from "@/lib/mock-data";
import ClubCard from "./ClubCard";
import RaceCard, { useCountdown } from "./RaceCard";
import RoutesCard from "./RoutesCard";
import PaceBoard from "./PaceBoard";
import ScheduleRunForm from "./ScheduleRunForm";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

export default function RunClubsSection() {
  const [filter, setFilter] = useState(clubFilters[0]);
  const [joined, setJoined] = useState<Set<string>>(new Set());
  const [registered, setRegistered] = useState(false);
  const countdown = useCountdown(race.start);

  const shown = clubs.filter((c) => filter === clubFilters[0] || c.tags.includes(filter));
  const toggleClub = (id: string) =>
    setJoined((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section id="run-clubs" className="scroll-mt-4 space-y-4 border-t border-slate-200 pt-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="font-bold tracking-wide text-brand-orange">STUDENT ATHLETES &amp; FITNESS HUB</span>
            <span className="text-slate-500">• Outdoor Athletics</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-3xl font-semibold text-brand-navy">Run Clubs &amp; Campus Marathons</h2>
            <Badge>◉ Live Campus Pulse</Badge>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="soft" size="sm" className="py-2!">
            <Route size={14} /> Propose Route
          </Button>
          <Button variant="accent" size="sm" className="py-2!" onClick={() => scrollTo("featured-clubs")}>
            <Footprints size={14} /> Join Active Group
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <Card className="flex items-center justify-between p-4">
          <div>
            <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">Campus Total Pace</div>
            <div className="text-3xl font-semibold text-slate-900">
              340.8 <span className="text-sm font-medium">km logged</span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-brand-orange">
              <TrendingUp size={12} /> +18% higher than last week
            </div>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange/10 text-brand-orange">
            <Footprints size={20} />
          </span>
        </Card>
        <Card className="flex items-center justify-between p-4">
          <div>
            <div className="text-[10px] font-bold tracking-wide text-slate-600 uppercase">Community Circles</div>
            <div className="text-3xl font-semibold text-slate-900">
              12 <span className="text-sm font-medium">active run clubs</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-600">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-orange" /> You&apos;re in {joined.size} of them
            </div>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600">
            <Users size={20} />
          </span>
        </Card>
        <button
          type="button"
          onClick={() => scrollTo("race")}
          className="flex items-center justify-between rounded-2xl bg-brand-orange p-4 text-left text-white hover:opacity-95"
        >
          <div>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-brand-orange">Major Campus Event</span>
            <div className="mt-2 text-2xl font-semibold">Fall 10K &amp; Half</div>
            <div className="flex items-center gap-1.5 text-[11px] text-orange-100">
              <Clock size={12} /> Gun time in {countdown ? Number(countdown[0]) : "–"} days •{" "}
              {race.registered + (registered ? 1 : 0)} registered
            </div>
          </div>
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
            <Trophy size={20} />
          </span>
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {clubFilters.map((f) => (
          <Pill key={f} active={f === filter} onClick={() => setFilter(f)}>
            {f}
          </Pill>
        ))}
      </div>

      <div className="space-y-6">
        <div className="space-y-6">
          <div id="featured-clubs" className="scroll-mt-4">
            <SectionHeader
              title="Featured Run Clubs"
              icon={<Medal size={18} />}
              action={
                <span className="text-[10px] font-bold tracking-wide text-slate-500 uppercase">
                  Showing {shown.length} campus chapters
                </span>
              }
            />
            <div className="space-y-3">
              {shown.length === 0 && <Card className="p-6 text-center text-sm text-slate-500">No clubs in {filter} yet.</Card>}
              {shown.map((c) => (
                <ClubCard
                  key={c.id}
                  club={c}
                  index={clubs.indexOf(c)}
                  joined={joined.has(c.id)}
                  onToggle={() => toggleClub(c.id)}
                />
              ))}
            </div>
          </div>
          <RaceCard countdown={countdown} registered={registered} onToggle={() => setRegistered((r) => !r)} />
        </div>

        <div className="space-y-4">
          <RoutesCard />
          <PaceBoard />
          <ScheduleRunForm />
        </div>
      </div>
    </section>
  );
}
