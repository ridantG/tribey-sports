"use client";

import { useState } from "react";
import { Plus, Trash } from "lucide-react";
import { Button, Card, Field, fieldClass } from "@/components/ui";
import { sports, turfTimes, venues } from "@/lib/mock-data";

type HostedGame = { id: string; sport: string; venue: string; time: string; players: number };

export default function HostGameForm({ defaultSport }: { defaultSport: string }) {
  const [games, setGames] = useState<HostedGame[]>([]);

  return (
    <Card className="p-4">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
        <Plus size={18} className="text-brand-orange" /> Host a Game
      </h2>
      <p className="text-xs text-slate-600">Post an open match so other students can claim spots.</p>
      <form
        className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const game: HostedGame = {
            id: crypto.randomUUID(),
            sport: String(f.get("sport")),
            venue: String(f.get("venue")),
            time: String(f.get("time")),
            players: Number(f.get("players")),
          };
          setGames((g) => [game, ...g]);
          e.currentTarget.reset();
        }}
      >
        <Field label="Sport">
          {/* key: re-apply the default when the chosen discipline changes */}
          <select key={defaultSport} name="sport" defaultValue={defaultSport} className={fieldClass}>
            {sports.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Venue">
          <select name="venue" className={fieldClass}>
            {venues.map((v) => (
              <option key={v.id}>{v.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Time">
          <select name="time" className={fieldClass}>
            {turfTimes.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </Field>
        <Field label="Players needed">
          <input name="players" type="number" min={1} max={21} defaultValue={6} required className={fieldClass} />
        </Field>
        <Button variant="accent" className="sm:col-span-2">
          Post Game
        </Button>
      </form>
      {games.length > 0 && (
        <ul className="mt-4 space-y-2">
          {games.map((g) => (
            <li key={g.id} className="flex items-center gap-3 rounded-lg bg-slate-50 px-3 py-2 text-xs">
              <span className="min-w-0 flex-1">
                <b className="block text-slate-900">
                  {g.sport} • {g.venue}
                </b>
                <span className="text-slate-600">
                  {g.time} • {g.players} players needed
                </span>
              </span>
              <button
                type="button"
                aria-label="Cancel game"
                onClick={() => setGames((all) => all.filter((x) => x.id !== g.id))}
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
