"use client";

import { useState } from "react";
import { Trophy } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { paceBoard } from "@/lib/mock-data";

export default function PaceBoard() {
  const [expanded, setExpanded] = useState(false);
  const rows = expanded ? paceBoard : paceBoard.slice(0, 3);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <Trophy size={16} className="text-brand-orange" /> Weekly Campus Pace Board
        </h3>
        <span className="text-[10px] text-slate-500">Updated 10m ago</span>
      </div>
      <ol className="mt-3 space-y-2">
        {rows.map((r, i) => {
          const first = i === 0;
          return (
            <li key={r.name} className="flex items-center gap-3">
              <span
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  first ? "bg-brand-orange text-white" : "bg-slate-100 text-slate-600"
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${
                  first ? "bg-brand-orange/15 text-brand-orange" : "bg-slate-100 text-slate-600"
                }`}
              >
                {r.initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-slate-900">{r.name}</span>
                <span className={`block text-[10px] ${r.you ? "text-brand-orange" : "text-slate-500"}`}>{r.sub}</span>
              </span>
              <span className="text-right">
                <span className={`block text-xs font-bold ${first || r.you ? "text-brand-orange" : "text-slate-900"}`}>{r.km} km</span>
                <span className="block text-[10px] text-slate-500">Pace: {r.pace}/km</span>
              </span>
            </li>
          );
        })}
      </ol>
      <Button variant="soft" size="sm" className="mt-4 w-full py-2!" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
        {expanded ? "Show top 3" : `View Complete Board (${paceBoard.length} runners)`}
      </Button>
    </Card>
  );
}
