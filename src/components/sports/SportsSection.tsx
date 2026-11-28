"use client";

import { useState } from "react";
import { Dumbbell, SlidersHorizontal, Target, UserPlus } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { sports, venues } from "@/lib/mock-data";
import VenueCard from "./VenueCard";
import ShuttleCard from "./ShuttleCard";
import BookingCard from "./BookingCard";
import HostGameForm from "./HostGameForm";

type Tab = "join" | "host";

export default function SportsSection() {
  const [tab, setTab] = useState<Tab>("join");
  const [sport, setSport] = useState(sports[0]);
  const [byPrice, setByPrice] = useState(false);
  const [venueId, setVenueId] = useState(venues[0].id);

  const list = venues.filter((v) => v.sports.includes(sport)).sort((a, b) => (byPrice ? a.price - b.price : a.km - b.km));
  const venue = list.find((v) => v.id === venueId) ?? list[0];

  const bookTurf = () => {
    setTab("join");
    setTimeout(() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" }));
  };

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] text-slate-600">
            <Badge className="rounded-sm! uppercase">Campus Athletics</Badge>• Inter-Collegiate League &amp; Daily Turfs
          </div>
          <h1 className="mt-1 text-3xl font-semibold text-brand-navy">Explore Sports &amp; Turfs</h1>
        </div>
        <div className="flex items-center gap-2">
          <div role="tablist" className="flex rounded-full border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            {(["join", "host"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`rounded-full px-3 py-1.5 ${tab === t ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"}`}
              >
                {t === "join" ? "Join Open Match" : "Host a Game"}
              </button>
            ))}
          </div>
          <Button variant="accent" size="sm" className="py-2!" onClick={bookTurf}>
            <Target size={14} /> Book Turf
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-baseline gap-2">
              <h2 className="text-lg font-semibold text-slate-900">Choose Discipline</h2>
              <span className="text-[11px] text-slate-500">{sports.length} sports active</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setByPrice((p) => !p)}
                className="flex items-center gap-1.5 text-xs font-semibold text-brand-orange"
              >
                <SlidersHorizontal size={13} /> Sort: {byPrice ? "Lowest price" : "Nearest"}
              </button>
              <Button variant="accent" size="sm">
                <UserPlus size={13} /> Post your position
              </Button>
            </div>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {sports.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === sport}
                onClick={() => setSport(s)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap ${
                  s === sport ? "bg-brand-orange text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <Dumbbell size={13} /> {s}
              </button>
            ))}
          </div>
        </Card>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-brand-navy">Campus-Partnered Venues</h2>
              <Badge>Student Discounts Active</Badge>
            </div>
            <span className="text-[11px] text-slate-500">Sorted by {byPrice ? "Price" : "Proximity"}</span>
          </div>
          {list.length === 0 ? (
            <Card className="p-6 text-center text-sm text-slate-500">No partnered venue offers {sport} yet.</Card>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {list.map((v) => (
                <VenueCard
                  key={v.id}
                  venue={v}
                  selected={v.id === venue?.id}
                  onSelect={() => {
                    setVenueId(v.id);
                    setTab("join");
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <ShuttleCard />

        {/* Both stay mounted (toggled with `hidden`) so their state survives tab switches. */}
        <div hidden={tab !== "host"}>
          <HostGameForm defaultSport={sport} />
        </div>
        {venue && (
          <div hidden={tab !== "join"}>
            <BookingCard venue={venue} sport={sport} />
          </div>
        )}
      </div>
    </section>
  );
}
