"use client";

import { Fragment, useState } from "react";
import { Check, ChevronRight, ClipboardList, X } from "lucide-react";
import { Badge, Card, Pill } from "@/components/ui";
import type { Team, TeamStatus } from "@/lib/tournament-data";

const filters = ["All", "Pending", "Approved", "Rejected"] as const;
const statusTone = { approved: "green", pending: "soft", rejected: "neutral" } as const;

type Props = {
  teams: Team[];
  full: boolean;
  /** Registrations closed: draw is fixed, only payment can change. */
  locked: boolean;
  onStatus: (id: string, status: TeamStatus) => void;
  onTogglePaid: (id: string) => void;
};

export default function RegistrationsTable({ teams, full, locked, onStatus, onTogglePaid }: Props) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [open, setOpen] = useState<string | null>(null);
  const shown = filter === "All" ? teams : teams.filter((t) => t.status === filter.toLowerCase());
  const cols = locked ? 5 : 6;

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <ClipboardList size={16} className="text-brand-orange" /> Team Registrations
        </h3>
        {locked && <Badge tone="neutral">Registrations closed — draw locked</Badge>}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <Pill key={f} active={f === filter} onClick={() => setFilter(f)}>
            {f}
            {f !== "All" && <span className="opacity-60">{teams.filter((t) => t.status === f.toLowerCase()).length}</span>}
          </Pill>
        ))}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-xs">
          <thead className="text-[10px] tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="py-2 font-semibold">Team</th>
              <th className="py-2 font-semibold">Captain</th>
              <th className="py-2 font-semibold">Squad</th>
              <th className="py-2 font-semibold">Fee</th>
              <th className="py-2 font-semibold">Status</th>
              {!locked && <th className="py-2 text-right font-semibold">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {shown.map((t) => {
              const captain = t.players.find((p) => p.id === t.captainId);
              const expanded = open === t.id;
              return (
                <Fragment key={t.id}>
                  <tr>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-slate-900">{t.name}</div>
                      <div className="text-[11px] text-slate-500">{t.department}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="text-slate-800">{captain?.name}</div>
                      <div className="text-[11px] text-slate-500">{t.phone}</div>
                    </td>
                    <td className="py-2.5 pr-3">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setOpen(expanded ? null : t.id)}
                        className="flex items-center gap-0.5 font-medium text-slate-700 hover:text-brand-orange"
                      >
                        {t.players.length} players <ChevronRight size={12} className={expanded ? "rotate-90" : ""} />
                      </button>
                    </td>
                    <td className="py-2.5 pr-3">
                      <button type="button" onClick={() => onTogglePaid(t.id)} title="Toggle payment status">
                        <Badge tone={t.paid ? "green" : "soft"}>{t.paid ? "Paid" : "Unpaid"}</Badge>
                      </button>
                    </td>
                    <td className="py-2.5 pr-3">
                      <Badge tone={statusTone[t.status]} className="capitalize">
                        {t.status}
                      </Badge>
                    </td>
                    {!locked && (
                      <td className="py-2.5 text-right">
                        <div className="inline-flex gap-1.5">
                          {t.status !== "approved" && (
                            <button
                              type="button"
                              disabled={full}
                              title={full ? "All slots are filled" : "Approve"}
                              onClick={() => onStatus(t.id, "approved")}
                              className="flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-40"
                            >
                              <Check size={12} /> Approve
                            </button>
                          )}
                          {t.status !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => onStatus(t.id, "rejected")}
                              className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 font-semibold text-slate-600 hover:bg-slate-200"
                            >
                              <X size={12} /> Reject
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                  {expanded && (
                    <tr>
                      <td colSpan={cols} className="pb-3">
                        <div className="grid grid-cols-1 gap-x-4 gap-y-1 rounded-lg bg-slate-50 px-3 py-2 sm:grid-cols-2">
                          {t.players.map((p) => (
                            <div key={p.id} className="flex items-center justify-between gap-2 py-0.5">
                              <span className="truncate text-slate-800">
                                {p.name}
                                {p.id === t.captainId && <span className="text-brand-orange"> (C)</span>}
                              </span>
                              <span className="shrink-0 text-[11px] text-slate-500">
                                {p.rollNo} • Y{p.year} • {p.position}
                              </span>
                            </div>
                          ))}
                          <div className="text-[11px] text-slate-500 sm:col-span-2">Contact: {t.email}</div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={cols} className="py-6 text-center text-slate-500">
                  No {filter.toLowerCase()} teams.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
