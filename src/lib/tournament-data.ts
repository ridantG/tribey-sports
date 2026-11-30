// Placeholder tournament data. Each type maps to a future Supabase table:
// tournaments, teams, players, results, match_stats, announcements.
import { notFound } from "next/navigation";
import { buildBracket, type Results, type Score } from "./bracket";
import { groupMatches, groupSeeds, standings } from "./groups";
import { groupKey, matchKey } from "./stats";
import { img } from "./mock-data";

export type TeamStatus = "approved" | "pending" | "rejected";

export type Player = {
  id: string;
  name: string;
  rollNo: string; // college roll number — unique across the tournament
  year: number; // 1–4
  department: string;
  position: string;
};

export type Team = {
  id: string;
  name: string;
  department: string; // department / hostel the team represents
  captainId: string;
  phone: string;
  email: string;
  players: Player[];
  status: TeamStatus;
  paid: boolean;
};

/** First stat is the scoring stat (goals / points) — it must add up to the team score. */
export type StatDef = { key: string; label: string; short: string };

/** matchStats["round-match"][playerId][statKey] = value (zeros omitted). */
export type MatchStats = Record<string, Record<string, Record<string, number>>>;

export type Announcement = { id: string; text: string; at: string };

/** Rulebook section: [title, text] items. */
export type RuleSection = { title: string; items: [title: string, text: string][] };

export type Tournament = {
  id: string;
  name: string;
  college: string;
  sport: string;
  status: "open" | "live" | "completed";
  organiser: string;
  venue: string;
  dates: string;
  closes: string;
  slots: number; // team capacity; without groups it is the bracket size (power of two)
  pitches: number;
  teamSize: [min: number, max: number];
  entryFee: number; // per team, ₹
  prize: string;
  photo: string;
  rules: RuleSection[];
  positions: string[];
  stats: StatDef[];
  roundTimes: string[]; // one per knockout round
  /** Group stage: team ids per group (group count a power of two ≥ 2); top 2 of each reach the knockouts. */
  groups?: string[][];
  groupTimes?: string[]; // one per group matchday
  teams: Team[]; // without groups: order of approved teams = draw order
  groupResults: Score[][]; // [group][fixture], fixture order = roundRobin
  results: Results;
  matchStats: MatchStats;
  announcements: Announcement[];
  myPlayerId?: string; // signed-in student (mock)
};

export const COLLEGE = "State Tech University";

/* ---------- mock squad generator ---------- */

const FIRST = ["Aarav", "Ananya", "Vihaan", "Diya", "Ishaan", "Meera", "Rohan", "Sara", "Kunal", "Riya", "Aditya", "Tara", "Nikhil", "Naina", "Varun", "Isha", "Siddharth", "Kavya", "Dhruv", "Zoya", "Yash", "Pranav", "Harsh", "Ayaan", "Karan", "Manav", "Reyansh", "Neha"];
const LAST = ["Sharma", "Verma", "Iyer", "Nair", "Reddy", "Gupta", "Mehta", "Rao", "Kapoor", "Singh", "Das", "Joshi", "Patel", "Menon", "Bose"];

type TeamSeed = { id: string; name: string; department: string; code: string; status?: TeamStatus; paid?: boolean; names?: string[] };

function makeTeam(seed: TeamSeed, n: number, size: number, positions: string[]): Team {
  const players = Array.from({ length: size }, (_, i) => {
    const year = (i % 4) + 1;
    return {
      id: `${seed.id}-${i + 1}`,
      name: seed.names?.[i] ?? `${FIRST[(n * 5 + i * 3) % FIRST.length]} ${LAST[(n * 4 + i) % LAST.length]}`,
      rollNo: `${seed.code}${27 - year}-${String(n * 40 + i * 3 + 101).padStart(3, "0")}`,
      year,
      department: seed.department,
      position: positions[i % positions.length],
    };
  });
  return {
    id: seed.id,
    name: seed.name,
    department: seed.department,
    captainId: players[0].id,
    phone: "+91 98XXX XXXXX",
    email: `${seed.id}@statetech.edu`,
    players,
    status: seed.status ?? "approved",
    paid: seed.paid ?? true,
  };
}

const footballPositions = ["Forward", "Midfielder", "Midfielder", "Defender", "Goalkeeper", "Defender", "Forward", "Midfielder"];
const footballSeeds: TeamSeed[] = [
  { id: "cs-strikers", name: "CS Strikers", department: "Computer Science", code: "CS", names: ["Insan Kamil", "Arjun Sen", "Rahul Verma", "Dev Kapoor", "Sid Khanna", "Kabir Bose", "Neel Patel", "Omar Farooq"] },
  { id: "law-legends", name: "Law Legends", department: "School of Law", code: "LW" },
  { id: "mech-united", name: "Mech United", department: "Mechanical Engg.", code: "ME" },
  { id: "arch-athletic", name: "Arch Athletic", department: "Architecture", code: "AR" },
  { id: "management-fc", name: "Management FC", department: "Business School", code: "MB" },
  { id: "bio-ballers", name: "Bio Ballers", department: "Life Sciences", code: "BT" },
  { id: "civil-defenders", name: "Civil Defenders", department: "Civil Engg.", code: "CE" },
  { id: "eee-thunder", name: "EEE Thunder", department: "Electrical Engg.", code: "EE" },
  { id: "chem-chargers", name: "Chem Chargers", department: "Chemical Engg.", code: "CH" },
  { id: "design-dynamos", name: "Design Dynamos", department: "School of Design", code: "DS" },
  { id: "maths-mavericks", name: "Maths Mavericks", department: "Mathematics", code: "MA" },
  { id: "physics-phantoms", name: "Physics Phantoms", department: "Physics", code: "PY" },
  { id: "media-mavens", name: "Media Mavens", department: "Mass Communication", code: "MC" },
  { id: "pharma-panthers", name: "Pharma Panthers", department: "Pharmacy", code: "PS" },
  { id: "aero-avengers", name: "Aero Avengers", department: "Aerospace Engg.", code: "AE" },
  { id: "econ-eagles", name: "Econ Eagles", department: "Economics", code: "EC" },
  { id: "hostel-h4", name: "Hostel 4 Hawks", department: "Hostel 4", code: "PH", status: "pending", paid: false },
  { id: "alumni-xi", name: "Alumni XI", department: "Alumni (not eligible)", code: "AL", status: "rejected", paid: false },
];
const footballTeams = footballSeeds.map((s, n) => makeTeam(s, n, 8, footballPositions));
const footballGroups = [0, 4, 8, 12].map((i) => footballSeeds.slice(i, i + 4).map((s) => s.id));
// Group fixtures in roundRobin order: (0,3) (1,2) | (0,2) (3,1) | (0,1) (2,3)
const footballGroupResults: Score[][] = [
  [[3, 0], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
  [[2, 0], [1, 1], [3, 1], [2, 2], [0, 1], [2, 0]],
  [[4, 1], [2, 0], [1, 1], [1, 3], [2, 2], [0, 1]],
  [[1, 0], [0, 2], [2, 2], [1, 1], [3, 0], [2, 1]],
];
// QFs played, SF2 played, SF1 (CS Strikers vs Aero Avengers) tonight.
const footballResults: Results = [
  [[3, 1], [0, 2], [2, 1], [1, 2]],
  [null, [2, 1]],
];

/**
 * Mock stat lines that add up to each played score: goals rotate through the
 * forwards, assists through midfield, plus a few cards.
 */
function mockStats(teams: Team[], groups: string[][], groupResults: Score[][], results: Results): MatchStats {
  const byId = new Map(teams.map((t) => [t.id, t]));
  const groupTeams = groups.map((ids) => ids.map((id) => byId.get(id)!));
  const groupMs = groupTeams.map((g, i) => groupMatches(g, groupResults[i]));
  const tables = groupTeams.map((g, i) => standings(g, groupMs[i]));
  const rounds = buildBracket(groupSeeds(tables, groupMs.map((ms) => ms.every((m) => m.score))), results);
  const played = [
    ...groupMs.flatMap((ms, g) => ms.map((m, f) => [groupKey(g, f), m] as const)),
    ...rounds.flatMap((round, r) => round.map((m, i) => [matchKey(r, i), m] as const)),
  ];

  const stats: MatchStats = {};
  played.forEach(([key, m], salt) => {
    if (!m.a || !m.b || !m.score) return;
    const lines: MatchStats[string] = {};
    const add = (p: Player, k: string) => ((lines[p.id] ??= {})[k] = (lines[p.id][k] ?? 0) + 1);
    [m.a, m.b].forEach((team, side) => {
      for (let i = 0; i < m.score![side]; i++) {
        const scorer = [0, 6, 0, 1][(i + salt) % 4];
        const assister = [6, 2, 0, 7][(i + salt + side) % 4];
        add(team.players[scorer], "goals");
        if (i % 3 !== 2) add(team.players[assister === scorer ? 2 : assister], "assists");
      }
    });
    if (salt % 3 === 0) add(m.b.players[3], "yellow");
    if (salt % 4 === 1) add(m.a.players[5], "yellow");
    if (salt % 11 === 7) add(m.b.players[5], "red");
    stats[key] = lines;
  });
  return stats;
}

const hoopsPositions = ["Guard", "Forward", "Center", "Guard"];
const hoopsSeeds: TeamSeed[] = [
  { id: "dunk-dynasty", name: "Dunk Dynasty", department: "Mechanical Engg.", code: "ME" },
  { id: "court-kings", name: "Court Kings", department: "Business School", code: "MB" },
  { id: "net-ninjas", name: "Net Ninjas", department: "Computer Science", code: "CS", paid: false },
  { id: "arch-ballers", name: "Arch Ballers", department: "Architecture", code: "AR" },
  { id: "rim-rockers", name: "Rim Rockers", department: "Life Sciences", code: "BT", status: "pending", paid: false },
  { id: "buzzer-beaters", name: "Buzzer Beaters", department: "School of Law", code: "LW", status: "pending" },
];

const eligibility = (min: number, max: number): RuleSection => ({
  title: "Squad Eligibility",
  items: [
    ["Current students only", `Open only to current ${COLLEGE} students — every player needs a valid roll number, verified at the pitch desk.`],
    ["One team per player", "A player can be registered with only one team. Duplicate roll numbers are rejected at registration."],
    ["Squad size", `Squads of ${min}–${max} players. The captain locks the matchday sheet 30 minutes before kick-off.`],
  ],
});

export const tournaments: Tournament[] = [
  {
    id: "fall-7v7-cup",
    name: "Inter-Department 7v7 Football Cup",
    college: COLLEGE,
    sport: "Football 7v7",
    status: "live",
    organiser: "Campus Rec Sports Council",
    venue: "KickOff Arena HSR",
    pitches: 2,
    dates: "Nov 29 – Dec 1, 2026",
    closes: "Nov 24, 2026",
    slots: 16,
    teamSize: [7, 10],
    entryFee: 1400,
    prize: "₹25,000 + Trophy",
    photo: img("1431324155629-1a6deb1dec8d"),
    rules: [
      eligibility(7, 10),
      {
        title: "Match Timing & Format",
        items: [
          ["7v7, 2 × 20 min halves", "5-minute half-time. Unlimited rolling substitutions at the halfway line; no offsides."],
          ["Group stage", "4 groups of 4 — every team plays 3 matches. 3 points a win, 1 a draw. Ties split on goal difference, then goals scored."],
          ["Knockouts", "Top 2 of each group reach the quarter-finals (A1 v B2, C1 v D2…). Level at full time goes straight to penalties."],
        ],
      },
      {
        title: "Discipline & Cards",
        items: [
          ["Yellow cards", "Two yellows across the tournament trigger a one-match ban."],
          ["Red cards", "A straight red is an automatic one-match ban; violent conduct is referred to the Sports Council."],
          ["Respect the officials", "Only the captain may speak to the referee. Dissent is a yellow card."],
        ],
      },
      {
        title: "Walkovers & Weather",
        items: [
          ["15-minute walkover", "A team without 7 players 15 minutes after kick-off time forfeits 0–3."],
          ["Weather stoppage", "Lightning or waterlogging pauses play. Past 70% of regulation time, the score stands."],
          ["Safety equipment", "Shin guards are mandatory. Moulded or turf studs only — no metal studs."],
        ],
      },
    ],
    positions: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    stats: [
      { key: "goals", label: "Goals", short: "G" },
      { key: "assists", label: "Assists", short: "A" },
      { key: "yellow", label: "Yellow cards", short: "YC" },
      { key: "red", label: "Red cards", short: "RC" },
    ],
    groups: footballGroups,
    groupTimes: ["Sun, Nov 29 • 3:00 PM", "Sun, Nov 29 • 5:00 PM", "Sun, Nov 29 • 7:00 PM"],
    roundTimes: ["Mon, Nov 30 • 4:00 PM", "Mon, Nov 30 • 7:00 PM", "Tue, Dec 1 • 7:30 PM"],
    teams: footballTeams,
    groupResults: footballGroupResults,
    results: footballResults,
    matchStats: mockStats(footballTeams, footballGroups, footballGroupResults, footballResults),
    announcements: [
      { id: "a2", text: "SF1 CS Strikers vs Aero Avengers moved to Pitch 2 — kick-off 7:00 PM sharp.", at: "Today, 11:20 AM" },
      { id: "a1", text: "Quarter-final highlights are up on the campus feed. Great opening day, everyone!", at: "Yesterday, 9:45 PM" },
    ],
    myPlayerId: "cs-strikers-1",
  },
  {
    id: "hoops-3v3-open",
    name: "Winter 3v3 Hoops Open",
    college: COLLEGE,
    sport: "Basketball",
    status: "open",
    organiser: "Hoops Society",
    venue: "Velocity Arena, Court 2",
    pitches: 1,
    dates: "Dec 19 – 20, 2026",
    closes: "Dec 15, 2026",
    slots: 8,
    teamSize: [3, 4],
    entryFee: 600,
    prize: "₹10,000 + Jerseys",
    photo: img("1546519638-68e109498ffc"),
    rules: [
      eligibility(3, 4),
      {
        title: "Match Format",
        items: [
          ["Half-court 3v3", "First to 21 points or 10 minutes, whichever comes first."],
          ["Knockout", "Single elimination. Tied at time: first basket wins."],
        ],
      },
    ],
    positions: ["Guard", "Forward", "Center"],
    stats: [
      { key: "points", label: "Points", short: "PTS" },
      { key: "rebounds", label: "Rebounds", short: "REB" },
      { key: "assists", label: "Assists", short: "AST" },
      { key: "fouls", label: "Fouls", short: "PF" },
    ],
    roundTimes: ["Sat, Dec 19 • 10:00 AM", "Sat, Dec 19 • 4:00 PM", "Sun, Dec 20 • 6:00 PM"],
    teams: hoopsSeeds.map((s, n) => makeTeam(s, n + 3, 4, hoopsPositions)),
    groupResults: [],
    results: [],
    matchStats: {},
    announcements: [{ id: "b1", text: "Registrations are open! Draw will be published on Dec 16.", at: "Nov 20, 10:00 AM" }],
  },
];

export const getTournament = (id: string) => tournaments.find((t) => t.id === id);

/** For [id] pages: resolves params and 404s on unknown ids. */
export async function loadTournament(params: Promise<{ id: string }>) {
  return getTournament((await params).id) ?? notFound();
}

/** Approved teams in draw order, padded with empty (TBD) slots to the bracket size. */
export function seeds(slots: number, teams: Team[]) {
  const approved = teams.filter((x) => x.status === "approved");
  return Array.from({ length: slots }, (_, i) => approved[i] ?? null);
}
