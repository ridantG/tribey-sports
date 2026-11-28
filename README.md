# Tribey Sports

Sports section of Tribey: Next.js (App Router) + Tailwind CSS v4 + Supabase.

```bash
npm install
cp .env.local.example .env.local   # then fill in your Supabase URL + anon key
npm run dev                        # http://localhost:3000
```

- `src/app/` – layout (font, header) and the single page
- `src/components/ui.tsx` – shared UI kit (Card, Badge, Button, Pill, Stat…)
- `src/components/sports/` – Explore Sports & Turfs section
- `src/components/run-clubs/` – Run Clubs & Marathons section
- `src/app/tournaments/` – tournament list + `[id]/participant`, `[id]/players` (stats + `[playerId]` profiles), `[id]/organiser`, `[id]/register`
- `src/components/tournaments/` – Bracket, dashboards, registration form, match sheet, player stats
- `src/components/tournaments/TournamentStore.tsx` – shared tournament state (localStorage for now — **swap for Supabase here**)
- `src/lib/bracket.ts`, `stats.ts`, `registration.ts` – bracket, per-player stats, registration rules (`npm run check` tests them)
- `src/lib/mock-data.ts`, `src/lib/tournament-data.ts` – placeholder data (replace with Supabase queries)
- `src/lib/supabase.ts` – Supabase client (`import { supabase } from "@/lib/supabase"`)
