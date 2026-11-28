"use client";

import { useState } from "react";
import { ArrowRight, BadgeCheck, CalendarDays, Check, Plus, Target, X } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";
import { lineup, turfTimes, type LineupTone, type Venue } from "@/lib/mock-data";

const spotTones: Record<LineupTone | "me", string> = {
  solid: "bg-brand-orange text-white",
  amber: "bg-amber-500 text-slate-900",
  light: "bg-slate-100 text-slate-800",
  open: "border border-dashed border-white/70 text-white hover:bg-white/20",
  me: "bg-white text-brand-orange ring-2 ring-brand-orange",
};

export default function BookingCard({ venue, sport }: { venue: Venue; sport: string }) {
  const [claim, setClaim] = useState<{ venue: string; slot: string } | null>(null);
  const [bookedKey, setBookedKey] = useState<string | null>(null);
  const [time, setTime] = useState(turfTimes[0]);

  const mySlot = claim?.venue === venue.id ? claim.slot : null;
  const key = `${venue.id}:${time}`;
  const booked = bookedKey === key;
  const openSlots = lineup.filter((s) => s.tone === "open").length - (mySlot ? 1 : 0);

  const claimSlot = (slot: string) => {
    if (!booked) setClaim(mySlot === slot ? null : { venue: venue.id, slot });
  };

  return (
    <Card className="p-4">
      <div id="booking" className="flex scroll-mt-4 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-orange text-white">
          <Target size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex items-center gap-1.5 text-lg leading-tight font-semibold text-slate-900">
            {venue.name} <BadgeCheck size={15} className="text-brand-orange" />
          </h2>
          <p className="text-[11px] text-slate-600">{sport} Match • Organized by Arjun S.</p>
        </div>
        <Badge tone="green">{openSlots} Slots Open</Badge>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-900">Live Lineup</span>
        <span className="text-[11px] text-slate-500">{booked ? "Booked — cancel to change slot" : "Tap an open slot to claim"}</span>
      </div>

      {sport === "Football 7v7" ? (
        <div className="relative mt-2 h-64 overflow-hidden rounded-xl bg-emerald-950">
          <div className="absolute inset-2 rounded-lg border border-white/15" />
          <div className="absolute inset-y-2 left-1/2 border-l border-white/15" />
          <div className="absolute top-1/2 left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15" />
          {lineup.map((s) => {
            const mine = mySlot === s.label;
            const dot = (
              <span
                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-bold ${spotTones[mine ? "me" : s.tone]}`}
              >
                {mine ? "YOU" : s.initials || <Plus size={13} />}
              </span>
            );
            return (
              <div
                key={s.label}
                className="absolute -translate-x-1/2 -translate-y-1/2 text-center"
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
              >
                {s.tone === "open" && (!mySlot || mine) ? (
                  <button
                    type="button"
                    onClick={() => claimSlot(s.label)}
                    aria-label={mine ? `Release ${s.label}` : `Claim ${s.label}`}
                    disabled={booked}
                  >
                    {dot}
                  </button>
                ) : (
                  dot
                )}
                <span className="mt-0.5 block text-[9px] whitespace-nowrap text-white/90">{mine ? "You" : s.label}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-2 grid grid-cols-4 gap-2">
          {lineup.map((s, i) => {
            const label = `Player ${i + 1}`;
            const mine = mySlot === label;
            const open = s.tone === "open";
            return (
              <button
                key={label}
                type="button"
                disabled={!open || booked || (!!mySlot && !mine)}
                onClick={() => claimSlot(label)}
                className={`rounded-lg px-2 py-3 text-center text-[11px] font-semibold ${
                  mine
                    ? "bg-brand-orange text-white"
                    : open
                      ? "border border-dashed border-slate-300 text-slate-600 hover:bg-slate-50"
                      : "bg-slate-100 text-slate-700"
                }`}
              >
                {mine ? "You" : open ? "Open" : s.initials}
              </button>
            );
          })}
        </div>
      )}

      <label htmlFor="turf-time" className="mt-4 block text-[10px] font-bold tracking-wide text-slate-600 uppercase">
        Selected Schedule
      </label>
      <div className="mt-2 flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-brand-orange">
          <CalendarDays size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <select
            id="turf-time"
            value={time}
            disabled={booked}
            onChange={(e) => setTime(e.target.value)}
            className="w-full bg-transparent text-sm font-semibold text-slate-900 outline-hidden"
          >
            {turfTimes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <div className="text-[11px] text-slate-600">{venue.name} • Floodlit Turf</div>
        </div>
        <span className="text-sm font-semibold text-brand-orange">₹{venue.price}</span>
      </div>

      <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-4">
        <div>
          <div className="text-[10px] text-slate-500">{booked ? "Paid" : "Total to pay"}</div>
          <div className="text-2xl leading-none font-semibold text-slate-900">
            ₹{venue.price} <s className="text-xs font-normal text-slate-400">₹{venue.was}</s>
          </div>
        </div>
        {booked ? (
          <Button
            variant="soft"
            className="flex-1"
            onClick={() => {
              setBookedKey(null);
              setClaim(null);
            }}
          >
            <X size={15} /> Cancel booking
          </Button>
        ) : (
          <Button
            variant="accent"
            className="flex-1"
            disabled={!mySlot}
            title={mySlot ? undefined : "Claim an open slot first"}
            onClick={() => setBookedKey(key)}
          >
            {mySlot ? (
              <>
                Confirm &amp; Pay <ArrowRight size={15} />
              </>
            ) : (
              "Claim a slot to book"
            )}
          </Button>
        )}
      </div>
      {booked && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <Check size={13} /> Booked. Payment is simulated, no money was charged.
        </p>
      )}
    </Card>
  );
}
