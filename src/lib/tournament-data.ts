// Placeholder tournament data. Each type maps to a future Supabase table:
// tournaments, teams, players, results, match_stats, announcements.
import { notFound } from "next/navigation";
import type { Results } from "./bracket";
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
  slots: number; // power of two — bracket size
  teamSize: [min: number, max: number];
  entryFee: number; // per team, ₹
  prize: string;
  photo: string;
  rules: string[];
  positions: string[];
  stats: StatDef[];
  roundTimes: string[]; // one per bracket round
  teams: Team[]; // order of approved teams = draw order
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
  { id: "hostel-h4", name: "Hostel 4 Hawks", department: "Hostel 4", code: "PH", status: "pending", paid: false },
  { id: "alumni-xi", name: "Alumni XI", department: "Alumni (not eligible)", code: "AL", status: "rejected", paid: false },
];

const hoopsPositions = ["Guard", "Forward", "Center", "Guard"];
const hoopsSeeds: TeamSeed[] = [
  { id: "dunk-dynasty", name: "Dunk Dynasty", department: "Mechanical Engg.", code: "ME" },
  { id: "court-kings", name: "Court Kings", department: "Business School", code: "MB" },
  { id: "net-ninjas", name: "Net Ninjas", department: "Computer Science", code: "CS", paid: false },
  { id: "arch-ballers", name: "Arch Ballers", department: "Architecture", code: "AR" },
  { id: "rim-rockers", name: "Rim Rockers", department: "Life Sciences", code: "BT", status: "pending", paid: false },
  { id: "buzzer-beaters", name: "Buzzer Beaters", department: "School of Law", code: "LW", status: "pending" },
];

export const tournaments: Tournament[] = [
  {
    id: "fall-7v7-cup",
    name: "Inter-Department 7v7 Football Cup",
    college: COLLEGE,
    sport: "Football 7v7",
    status: "live",
    organiser: "Campus Rec Sports Council",
    venue: "KickOff Arena HSR",
    dates: "Nov 27 – 29, 2026",
    closes: "Nov 22, 2026",
    slots: 8,
    teamSize: [7, 10],
    entryFee: 1400,
    prize: "₹25,000 + Trophy",
    photo: img("1431324155629-1a6deb1dec8d"),
    rules: [
      `Open only to current ${COLLEGE} students — every player needs a valid roll number.`,
      "A player can be registered with only one team.",
      "7-a-side, rolling substitutions, 2 × 20 min halves.",
      "Knockout format — level at full time goes straight to penalties.",
    ],
    positions: ["Goalkeeper", "Defender", "Midfielder", "Forward"],
    stats: [
      { key: "goals", label: "Goals", short: "G" },
      { key: "assists", label: "Assists", short: "A" },
      { key: "yellow", label: "Yellow cards", short: "YC" },
      { key: "red", label: "Red cards", short: "RC" },
    ],
    roundTimes: ["Fri, Nov 27 • from 4:00 PM", "Sat, Nov 28 • 6:00 PM", "Sun, Nov 29 • 7:00 PM"],
    teams: footballSeeds.map((s, n) => makeTeam(s, n, 8, footballPositions)),
    // QF all played, SF2 played, SF1 (CS Strikers vs Arch Athletic) tonight.
    results: [
      [
        [3, 1],
        [0, 2],
        [4, 2],
        [2, 3],
      ],
      [null, [2, 1]],
    ],
    matchStats: {
      "0-0": {
        "cs-strikers-2": { goals: 2 },
        "cs-strikers-1": { goals: 1, assists: 1 },
        "cs-strikers-3": { assists: 1 },
        "cs-strikers-6": { assists: 1 },
        "law-legends-1": { goals: 1 },
        "law-legends-3": { yellow: 1 },
      },
      "0-1": { "arch-athletic-2": { goals: 2 }, "arch-athletic-1": { assists: 1 }, "mech-united-4": { yellow: 1 } },
      "0-2": {
        "management-fc-3": { goals: 3 },
        "management-fc-1": { goals: 1, assists: 2 },
        "bio-ballers-2": { goals: 2 },
        "bio-ballers-5": { red: 1 },
      },
      "0-3": { "civil-defenders-2": { goals: 2 }, "eee-thunder-1": { goals: 2 }, "eee-thunder-4": { goals: 1 }, "eee-thunder-2": { assists: 2 } },
      "1-1": {
        "management-fc-3": { goals: 1 },
        "management-fc-2": { goals: 1 },
        "management-fc-1": { assists: 1 },
        "eee-thunder-1": { goals: 1 },
        "management-fc-6": { yellow: 1 },
      },
    },
    announcements: [
      { id: "a2", text: "SF1 CS Strikers vs Arch Athletic moved to Pitch 2 — kick-off 6:00 PM sharp.", at: "Today, 11:20 AM" },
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
    dates: "Dec 19 – 20, 2026",
    closes: "Dec 15, 2026",
    slots: 8,
    teamSize: [3, 4],
    entryFee: 600,
    prize: "₹10,000 + Jerseys",
    photo: img("1546519638-68e109498ffc"),
    rules: [
      `Open only to current ${COLLEGE} students — every player needs a valid roll number.`,
      "A player can be registered with only one team.",
      "Half-court 3v3, first to 21 or 10 minutes.",
      "Squads of 3 with one optional substitute.",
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
