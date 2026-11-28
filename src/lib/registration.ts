// Registration checks. Pure + type-only imports so `npm run check` can run it.
import type { Team } from "./tournament-data";

export const normRoll = (s: string) => s.trim().toUpperCase().replace(/\s+/g, "");

/**
 * College rules: unique team name, and every roll number appears once —
 * within the squad and across all teams still in the tournament (rejected teams free theirs up).
 */
export function registrationErrors(team: { name: string; rollNos: string[] }, existing: Team[]) {
  const errors: string[] = [];
  const active = existing.filter((t) => t.status !== "rejected");

  if (active.some((t) => t.name.trim().toLowerCase() === team.name.trim().toLowerCase())) {
    errors.push(`A team called “${team.name.trim()}” is already registered.`);
  }

  const rolls = team.rollNos.map(normRoll);
  const dupes = [...new Set(rolls.filter((r, i) => rolls.indexOf(r) !== i))];
  if (dupes.length) errors.push(`Roll number entered twice in your squad: ${dupes.join(", ")}.`);

  for (const t of active) {
    const taken = t.players.filter((p) => rolls.includes(normRoll(p.rollNo)));
    if (taken.length) errors.push(`${taken.map((p) => `${p.rollNo} (${p.name})`).join(", ")} already plays for ${t.name}.`);
  }
  return errors;
}
