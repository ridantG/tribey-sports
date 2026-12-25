"use client";

import { Fragment, useState } from "react";
import { Check, ChevronRight, ClipboardList, X } from "lucide-react";
import { Badge, Button, Card, Pill, tableBody, tableHead } from "@/components/ui";
import type { Team, TeamStatus } from "@/lib/tournament-data";

const filters = ["All", "Pending", "Approved", "Rejected"] as const;
const statusTone = { approved: "success", pending: "warning", rejected: "neutral" } as const;

type Props = {
  teams: Team[];
  full: boolean;
  /** Registrations closed: the draw is fixed, approvals are read-only. */
  locked: boolean;
  onStatus: (id: string, status: TeamStatus) => void;
};

export default function RegistrationsTable({ teams, full, locked, onStatus }: Props) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [open, setOpen] = useState<string | null>(null);
  const shown = filter === "All" ? teams : teams.filter((t) => t.status === filter.toLowerCase());
  const cols = locked ? 4 : 5;

  return (
    <Card className="p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-ink">
          <ClipboardList size={18} className="text-brand" /> Team Registrations
        </h2>
        {locked && <Badge tone="neutral">Registrations closed — draw locked</Badge>}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {filters.map((f) => (
          <Pill key={f} active={f === filter} onClick={() => setFilter(f)}>
            {f}
            {f !== "All" && <span className="tabular-nums opacity-70">{teams.filter((t) => t.status === f.toLowerCase()).length}</span>}
          </Pill>
        ))}
      </div>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full text-left text-sm max-sm:block">
          <thead className={`${tableHead} max-sm:hidden`}>
            <tr>
              <th>Team</th>
              <th className="hidden md:table-cell">Captain</th>
              <th>Squad</th>
              <th>Status</th>
              {!locked && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className={`${tableBody} max-sm:block`}>
            {shown.map((t) => {
              const captain = t.players.find((p) => p.id === t.captainId);
              const expanded = open === t.id;
              return (
                <Fragment key={t.id}>
                  {/* Phones: each row becomes a small card (name + status, squad, then actions). */}
                  <tr className="max-sm:grid max-sm:grid-cols-[minmax(0,1fr)_auto] max-sm:gap-x-3 max-sm:py-3 max-sm:[&_td]:py-0">
                    <td className="pr-3 max-sm:col-start-1 max-sm:row-start-1">
                      <div className="font-semibold text-ink">{t.name}</div>
                      <div className="text-xs text-subtle">{t.department}</div>
                      <div className="text-xs text-subtle md:hidden">Captain: {captain?.name}</div>
                    </td>
                    <td className="hidden pr-3 md:table-cell">
                      <div className="text-ink">{captain?.name}</div>
                      <div className="text-xs text-subtle">{t.phone}</div>
                    </td>
                    <td className="pr-3 max-sm:col-start-1 max-sm:row-start-2 max-sm:mt-1">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setOpen(expanded ? null : t.id)}
                        className="-mx-2 flex min-h-8 items-center gap-0.5 rounded-chip px-2 font-medium text-body transition-colors hover:bg-well-strong hover:text-ink"
                      >
                        {t.players.length} players <ChevronRight size={14} className={`transition-transform ${expanded ? "rotate-90" : ""}`} />
                      </button>
                    </td>
                    <td className="pr-3 max-sm:col-start-2 max-sm:row-start-1 max-sm:pr-0">
                      <Badge tone={statusTone[t.status]} className="capitalize">
                        {t.status}
                      </Badge>
                    </td>
                    {!locked && (
                      <td className="text-right max-sm:col-span-2 max-sm:row-start-3 max-sm:mt-2 max-sm:text-left">
                        <div className="inline-flex gap-1.5">
                          {t.status !== "approved" && (
                            <Button
                              type="button"
                              variant="success"
                              size="xs"
                              disabled={full}
                              title={full ? "All slots are filled" : "Approve"}
                              onClick={() => onStatus(t.id, "approved")}
                            >
                              <Check /> Approve
                            </Button>
                          )}
                          {t.status !== "rejected" && (
                            <Button type="button" variant="soft" size="xs" onClick={() => onStatus(t.id, "rejected")}>
                              <X /> Reject
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                  {expanded && (
                    <tr className="max-sm:block max-sm:border-t-0!">
                      <td colSpan={cols} className="pb-3 max-sm:block">
                        <div className="grid grid-cols-1 gap-x-4 gap-y-1 rounded-control bg-well px-3 py-2 sm:grid-cols-2">
                          {t.players.map((p) => (
                            <div key={p.id} className="flex items-center justify-between gap-2 py-0.5">
                              <span className="truncate text-ink">
                                {p.name}
                                {p.id === t.captainId && <span className="text-brand"> (C)</span>}
                              </span>
                              <span className="shrink-0 text-xs text-subtle">
                                {p.rollNo} • Y{p.year} • {p.position}
                              </span>
                            </div>
                          ))}
                          <div className="text-xs text-subtle sm:col-span-2">Contact: {t.email}</div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {shown.length === 0 && (
              <tr>
                <td colSpan={cols} className="py-6 text-center text-subtle">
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
