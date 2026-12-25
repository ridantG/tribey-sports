"use client";

import { useState } from "react";
import { Ban, Check, ChevronDown, Link2 } from "lucide-react";
import { Badge, Button, Card, fieldClass } from "@/components/ui";
import type { Team } from "@/lib/tournament-data";
import { PageHeader } from "./Console";
import RegistrationsTable from "./RegistrationsTable";
import { useTournament } from "./TournamentStore";

/** Copies the public registration link. Shown only while registration is open. */
export function CopyLinkButton({ variant = "outline" }: { variant?: "outline" | "primary" }) {
  const { t } = useTournament();
  const [copied, setCopied] = useState(false);
  if (t.status !== "open") return null;
  const copy = async () => {
    await navigator.clipboard.writeText(`${location.origin}/tournaments/${t.id}/register`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <Button variant={variant} size="sm" onClick={copy} aria-live="polite">
      {copied ? <Check className={variant === "outline" ? "text-success" : undefined} /> : <Link2 />} {copied ? "Link copied" : "Copy registration link"}
    </Button>
  );
}

export default function Teams() {
  const { t, out, update, disqualify } = useTournament();
  const approved = t.teams.filter((x) => x.status === "approved");
  const pending = t.teams.filter((x) => x.status === "pending").length;

  const patchTeam = (id: string, patch: (x: Team) => Partial<Team>) =>
    update((d) => ({ teams: d.teams.map((x) => (x.id === id ? { ...x, ...patch(x) } : x)) }));

  return (
    <>
      <PageHeader
        title="Teams"
        sub={`${approved.length} of ${t.slots} places filled${pending ? ` • ${pending} waiting for approval` : ""}${t.status === "open" ? ` • registration closes ${t.closes}` : ""}`}
        actions={<CopyLinkButton />}
      />

      <RegistrationsTable teams={t.teams} full={approved.length >= t.slots} locked={t.status !== "open"} onStatus={(id, status) => patchTeam(id, () => ({ status }))} />

      {approved.length > 0 && (
        <Disqualify teams={approved.filter((x) => !out.has(x.id))} out={approved.filter((x) => out.has(x.id))} onDisqualify={disqualify} />
      )}
    </>
  );
}

function Disqualify({ teams, out, onDisqualify }: { teams: Team[]; out: Team[]; onDisqualify: (team: Team, reason: string) => void }) {
  return (
    <Card className="no-print mt-4">
      <details className="group" open={out.length > 0}>
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 rounded-card px-4 [&::-webkit-details-marker]:hidden">
          <Ban size={16} className="shrink-0 text-danger" />
          <span className="flex-1">
            <span className="block text-sm font-semibold text-ink">Disqualify a team</span>
            <span className="block text-xs text-subtle">For a single no-show, use &ldquo;No-show&rdquo; on that match instead.</span>
          </span>
          {out.length > 0 && <Badge tone="danger">{out.length} disqualified</Badge>}
          <ChevronDown size={18} className="shrink-0 text-subtle transition-transform group-open:rotate-180" />
        </summary>
        <div className="border-t border-line-soft p-4">
          <p className="text-sm text-muted">The team forfeits every remaining match. Results already played stand.</p>
          <form
            className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[14rem_1fr_auto]"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const team = teams.find((x) => x.id === f.get("team"));
              const reason = String(f.get("reason")).trim();
              if (team && confirm(`Disqualify ${team.name}? Their remaining fixtures are awarded to opponents. This can't be undone.`)) {
                onDisqualify(team, reason);
                e.currentTarget.reset();
              }
            }}
          >
            <select name="team" required aria-label="Team to disqualify" defaultValue="" className={fieldClass}>
              <option value="" disabled>
                Choose team…
              </option>
              {teams.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <input name="reason" maxLength={80} placeholder="Reason (e.g. ineligible player)" aria-label="Reason" className={fieldClass} />
            <Button variant="outline" size="sm" className="h-10">
              <Ban /> Disqualify
            </Button>
          </form>
          {out.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {out.map((x) => (
                <Badge key={x.id} tone="danger">
                  {x.name} • DQ
                </Badge>
              ))}
            </div>
          )}
        </div>
      </details>
    </Card>
  );
}
