"use client";

import { useState } from "react";
import { Bus, ChevronRight } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui";

/** Next `count` departures on the :00/:20/:40 schedule. */
function nextShuttles(count = 3) {
  const t = new Date();
  t.setSeconds(0, 0);
  t.setMinutes(20 * Math.ceil((t.getMinutes() + 1) / 20));
  return Array.from({ length: count }, (_, i) =>
    new Date(t.getTime() + i * 20 * 60_000).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
  );
}

export default function ShuttleCard() {
  const [open, setOpen] = useState(false);
  return (
    <Card className="p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-orange/10 text-brand-orange">
          <Bus size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-slate-900">Campus Shuttle to Turf Arenas</div>
          <div className="text-[11px] text-slate-600">Free EV transit every 20m from South Gate • 8 min ride</div>
        </div>
        <Button variant="soft" size="sm" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {open ? "Hide" : "Track Shuttle"} <ChevronRight size={13} className={open ? "rotate-90" : ""} />
        </Button>
      </div>
      {open && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">Next departures from South Gate:</span>
          {nextShuttles().map((t, i) => (
            <Badge key={t} tone={i === 0 ? "solid" : "neutral"}>
              {t}
            </Badge>
          ))}
        </div>
      )}
    </Card>
  );
}
