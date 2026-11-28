// Placeholder data mirroring the original site. Swap these for Supabase queries later.

export const img = (id: string, w = 800) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;

/* ---------- Sports & Turfs ---------- */

export const sports = ["Football 7v7", "Pickleball", "Tennis", "Basketball", "Badminton"];

export type Venue = {
  id: string;
  name: string;
  area: string;
  km: number;
  sports: string[];
  price: number;
  was: number;
  rating: string;
  note: string;
  cta: string;
  photo: string;
};

export const venues: Venue[] = [
  {
    id: "kickoff-hsr",
    name: "KickOff Arena HSR",
    area: "Sector 2 • 1.2 km away",
    km: 1.2,
    sports: ["Football 7v7", "Basketball"],
    price: 180,
    was: 320,
    rating: "4.8",
    note: "4 Open Games Today",
    cta: "View Lineup",
    photo: img("1574629810360-7efbbe195018"),
  },
  {
    id: "velocity",
    name: "Velocity Arena",
    area: "Koramangala • 2.4 km away",
    km: 2.4,
    sports: ["Pickleball", "Tennis", "Basketball", "Badminton"],
    price: 220,
    was: 300,
    rating: "4.6",
    note: "Rubber Multi-Court",
    cta: "2 Open Slots",
    photo: img("1554068865-24cecd4e34b8"),
  },
];

export type LineupTone = "solid" | "amber" | "light" | "open";
export type LineupSpot = { initials: string; label: string; x: number; y: number; tone: LineupTone };

/** Pitch positions in % of the pitch box. */
export const lineup: LineupSpot[] = [
  { initials: "DK", label: "Dev (GK)", x: 50, y: 82, tone: "amber" },
  { initials: "SK", label: "Sid (CB)", x: 27, y: 58, tone: "light" },
  { initials: "RV", label: "Rahul (CM)", x: 50, y: 40, tone: "solid" },
  { initials: "KB", label: "Kabir (LM)", x: 19, y: 36, tone: "solid" },
  { initials: "AS", label: "Arjun (ST)", x: 26, y: 14, tone: "solid" },
  { initials: "", label: "Open (ST)", x: 74, y: 14, tone: "open" },
  { initials: "", label: "Open (RM)", x: 81, y: 36, tone: "open" },
  { initials: "", label: "Open (CB)", x: 73, y: 58, tone: "open" },
];

export const turfTimes = [
  "Today, 07:00 PM – 08:30 PM",
  "Today, 08:30 PM – 10:00 PM",
  "Tomorrow, 06:00 AM – 07:30 AM",
];

/* ---------- Run Clubs ---------- */

export const clubFilters = [
  "All Clubs",
  "Morning 5K Loops",
  "Track & Intervals",
  "Weekend Long Runs",
  "Marathon Prep",
];

export type Club = {
  id: string;
  name: string;
  badge: string;
  when: string;
  tags: string[];
  count: number;
  countLabel: string;
  desc: string;
  facts: [string, string][];
  initials: string[];
  more: string;
  note: string;
  secondary: string;
  cta: string;
};

export const clubs: Club[] = [
  {
    id: "midnight-dawn",
    name: "Midnight & Dawn Runners",
    badge: "Official Chapter",
    when: "Daily 6:00 AM • University Main Quad to Riverwalk",
    tags: ["Morning 5K Loops"],
    count: 2140,
    countLabel: "Active Runners",
    desc: "Pacing every morning from easy recovery jogs (6:30/km) to sub-22 tempo groups. Free hydration and bag drops at the South Quad locker hall.",
    facts: [
      ["Base Pace", "5:00 - 6:30 /km"],
      ["Next Session", "Tomorrow Sunrise"],
      ["Club Captain", "Maya Lin (Bio '25)"],
    ],
    initials: ["ML", "JR", "KT"],
    more: "+94",
    note: "joined this semester",
    secondary: "View Routes",
    cta: "Join Chapter",
  },
  {
    id: "trail-pacers",
    name: "Campus Trail Pacers",
    badge: "Scenic & Hills",
    when: "Sundays 8:30 AM • Botanical Gardens North Gate",
    tags: ["Weekend Long Runs"],
    count: 320,
    countLabel: "Trail Runners",
    desc: "Technical single-tracks, dirt paths, and elevation repeats through University Woods. Elevation gain averages +140m per weekend excursion.",
    facts: [
      ["Target Pace", "5:15 /km"],
      ["Next Run", "Sun, 8:30 AM"],
      ["Trail Lead", "David Chen (ME '26)"],
    ],
    initials: ["DC", "AR"],
    more: "+18",
    note: "12 spots left for Sun",
    secondary: "Elevation Chart",
    cta: "Join Club",
  },
  {
    id: "marathon-prep",
    name: "Varsity Marathon Prep Squad",
    badge: "High Intensity",
    when: "Saturdays 6:30 AM • Outdoor Athletic Stadium Track",
    tags: ["Track & Intervals", "Marathon Prep", "Weekend Long Runs"],
    count: 180,
    countLabel: "Endurance Squad",
    desc: "Structured marathon periodization program targeting Fall 10K, Half-Marathon, and Boston qualifying benchmarks. Weekly 15k to 28k long blocks.",
    facts: [
      ["Distance Band", "15km – 25km"],
      ["Split Target", "4:15 – 4:45 /km"],
      ["Head Coach", "Coach Eric Vance"],
    ],
    initials: ["EV", "SL"],
    more: "+42",
    note: "Training week 8 of 12",
    secondary: "View Syllabus",
    cta: "Join Prep",
  },
];

export const race = {
  title: "Annual Campus 10K & Half-Marathon",
  start: "2026-12-13T07:30:00",
  where: "West Gate Oval",
  registered: 840,
  capacity: 1000,
};

export const paceBoard = [
  { initials: "LK", name: "Liam K.", sub: "MechEng '24", km: "64.2", pace: "4:18" },
  { initials: "SZ", name: "Sarah Zhao", sub: "Architecture '25", km: "58.8", pace: "4:42" },
  { initials: "IK", name: "Insan Kamil (You)", sub: "CS Senior '25", km: "51.4", pace: "4:55", you: true },
  { initials: "TO", name: "Tara O'Connor", sub: "Economics '26", km: "47.0", pace: "5:10" },
  { initials: "MR", name: "Marcus Reyes", sub: "Biochem '27", km: "43.5", pace: "5:02" },
];

export const meetPoints = ["North Quad Bell Tower", "University Main Quad", "Botanical Gardens North Gate"];
