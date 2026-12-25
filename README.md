# Tribey Sports

College sports tournament console: Next.js (App Router) + Tailwind CSS v4 + Supabase.

```bash
npm install
cp .env.local.example .env.local   # then fill in your Supabase URL + anon key
npm run dev                        # http://localhost:3000 → /tournaments
```

- `src/app/admin/` – admin dashboard: every tournament's teams, matches, next match and to-dos (reads the same saved data)
- `src/app/tournaments/` – campus hub, `host` (4-step wizard), and per tournament: `organiser` (overview + matchday operations), `fixtures` (results, no-shows, disqualifications), `standings` (tables, achievements, all players), `players/[playerId]`, `rules`, `participant` (player hub), `register`
- `src/components/tournaments/` – console shell, bracket tree, match rows, dashboards, registration, match sheet, player stats
- `src/components/tournaments/TournamentStore.tsx` – shared tournament state (localStorage for now — **swap for Supabase here**)
- `src/components/ui.tsx` – shared UI kit (Card, StatTile, Segmented, Badge, Button…)
- `src/lib/bracket.ts`, `groups.ts`, `forfeits.ts`, `schedule.ts`, `stats.ts`, `registration.ts`, `host.ts` – knockout, groups/league, walkovers & disqualifications, delays & day-end estimate, player stats, registration rules, host-wizard maths (`npm run check` tests them)
- Formats: `groups` (group stage → knockout), `knockout`, `league` (round robin) — set per tournament in `tournament-data.ts`
- Rain forecast: Open-Meteo, fetched in the browser (no API key)
- `src/lib/tournament-data.ts` – placeholder data (replace with Supabase queries)
- `src/lib/supabase.ts` – Supabase client (`import { supabase } from "@/lib/supabase"`)
