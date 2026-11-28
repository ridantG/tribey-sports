"use client";

import { useState } from "react";
import { CalendarPlus, Footprints, Trash } from "lucide-react";
import { Badge, Button, Card, Field, fieldClass } from "@/components/ui";
import { meetPoints } from "@/lib/mock-data";

type Run = { id: string; title: string; meet: string; when: string; published: boolean };

export default function ScheduleRunForm() {
  const [runs, setRuns] = useState<Run[]>([]);

  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <CalendarPlus size={16} className="text-brand-orange" /> Schedule a Run
        </h3>
        <Badge>Host Jog</Badge>
      </div>
      <p className="mt-2 text-xs text-slate-600">
        Heading out for a quick recovery or tempo loop? Post a meet point to invite dorm mates and campus runners nearby.
      </p>
      <form
        className="mt-3 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const run: Run = {
            id: crypto.randomUUID(),
            title: String(f.get("title")).trim(),
            meet: String(f.get("meet")),
            when: String(f.get("when")).trim(),
            published: f.get("publish") === "on",
          };
          setRuns((r) => [run, ...r]);
        }}
      >
        <Field label="Session Title">
          <input name="title" required maxLength={60} defaultValue="Sunset 5K Chill Recovery Pace" className={fieldClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Meet Point">
            <select name="meet" className={fieldClass}>
              {meetPoints.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </Field>
          <Field label="Time & Pace">
            <input name="when" required maxLength={40} defaultValue="Today 5:30 PM" className={fieldClass} />
          </Field>
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input name="publish" type="checkbox" defaultChecked className="accent-brand-orange" /> Publish to Campus Feed
          </label>
          <Button size="sm" className="py-2!">
            <Footprints size={13} /> Post Run
          </Button>
        </div>
      </form>
      {runs.length > 0 && (
        <ul className="mt-4 space-y-2 border-t border-slate-100 pt-3">
          {runs.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs">
              <span className="min-w-0 flex-1">
                <b className="block truncate text-slate-900">{r.title}</b>
                <span className="text-slate-600">
                  {r.when} • {r.meet} • {r.published ? "Public" : "Private"}
                </span>
              </span>
              <button
                type="button"
                aria-label="Delete run"
                onClick={() => setRuns((all) => all.filter((x) => x.id !== r.id))}
                className="text-slate-500 hover:text-red-600"
              >
                <Trash size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
