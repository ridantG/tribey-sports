// Run: npm run check
import assert from "node:assert/strict";
import { buildBracket, setResult, roundName } from "../src/lib/bracket.ts";
import { playerRecords, leaders, matchKey } from "../src/lib/stats.ts";
import { roundRobin, groupMatches, standings, groupSeeds, matchday } from "../src/lib/groups.ts";
import { registrationErrors } from "../src/lib/registration.ts";
import { formatError, matchCount, capacity } from "../src/lib/host.ts";
import { minutesOf, formatTime, shiftWhen, dayOf } from "../src/lib/schedule.ts";
import { forfeitScore, groupForfeits, bracketForfeits } from "../src/lib/forfeits.ts";

const seeds = ["A", "B", "C", "D", "E", "F", "G", "H"];

// Winners advance; unplayed and drawn matches have no winner.
let results = [[[3, 1], [0, 2], [1, 1], null]];
let b = buildBracket(seeds, results);
assert.equal(b.length, 3);
assert.deepEqual(b.map((r) => r.length), [4, 2, 1]);
assert.deepEqual(b[0].map((m) => m.winner), ["A", "D", null, null]);
assert.deepEqual([b[1][0].a, b[1][0].b], ["A", "D"]);
assert.equal(b[1][1].a, null);

// Changing an early result clears the downstream matches it fed.
results = [[[3, 1], [0, 2], [2, 0], [0, 1]], [[1, 0], [2, 1]], [[4, 0]]];
assert.equal(buildBracket(seeds, results)[2][0].winner, "A");
results = setResult(results, 0, 0, [0, 5]);
b = buildBracket(seeds, results);
assert.equal(b[1][0].a, "B");
assert.equal(results[1][0], null);
assert.equal(results[2][0], null);
assert.deepEqual(results[1][1], [2, 1]); // untouched branch keeps its score
assert.equal(b[2][0].winner, null);

// setResult works on an empty results array, and TBD slots never produce winners.
const sparse = setResult([], 1, 1, [2, 0]);
assert.deepEqual(sparse[1][1], [2, 0]);
assert.equal(buildBracket(["A", "B", "C", "D"], sparse)[1][0].score, null); // no teams yet → no score shown
assert.equal(buildBracket(["A", null, "C", "D"], [[[1, 0]]])[0][0].winner, null);

assert.equal(roundName(4), "Quarter-finals");
assert.equal(roundName(8), "Round of 16");

// ---- player stats ----
const team = (id, n) => ({ id, players: Array.from({ length: n }, (_, i) => ({ id: `${id}${i}` })) });
const [X, Y, Z, W] = [team("x", 2), team("y", 2), team("z", 1), team("w", 1)];
const stats = {
  "0-0": { x0: { goals: 2 }, y0: { goals: 1, yellow: 1 } },
  "1-0": { x0: { goals: 1 }, y0: { goals: 9 } }, // y0 isn't in the final → must be ignored
};
const rounds = buildBracket([X, Y, Z, W], [[[2, 1], [1, 0]], [[1, 0]]]);
const fixtures = rounds.flatMap((round, r) => round.map((m, i) => ({ key: matchKey(r, i), stage: "", m })));
const recs = playerRecords([X, Y, Z, W], fixtures, stats, ["goals", "yellow"]);
assert.deepEqual(recs.get("x0").totals, { goals: 3, yellow: 0 });
assert.equal(recs.get("x0").played, 2);
assert.equal(recs.get("x0").won, 2);
assert.equal(recs.get("x1").played, 2); // squad members get appearances even without stat lines
assert.deepEqual(recs.get("y0").totals, { goals: 1, yellow: 1 });
assert.deepEqual([recs.get("y0").played, recs.get("y0").won], [1, 0]);
assert.deepEqual(recs.get("x0").games[1].score, [1, 0]);
assert.deepEqual(recs.get("w0").games[0].score, [0, 1]); // scores flipped to the player's perspective
assert.deepEqual(leaders(recs.values(), "goals").map((r) => r.player.id), ["x0", "y0"]);
assert.equal(matchKey(1, 0), "1-0");
// Draws count as played, not won.
const drawRecs = playerRecords([X, Y], [{ key: "g0-0", stage: "Group A", m: { a: X, b: Y, score: [1, 1], winner: null } }], {}, ["goals"]);
assert.deepEqual([drawRecs.get("x0").played, drawRecs.get("x0").won], [1, 0]);

// ---- groups ----
// Every pair exactly once, n/2 per matchday, nobody plays twice on a matchday.
for (const n of [3, 4, 5, 6]) {
  const rr = roundRobin(n);
  assert.equal(rr.length, (n * (n - 1)) / 2);
  assert.equal(new Set(rr.map(([a, b]) => [Math.min(a, b), Math.max(a, b)].join())).size, rr.length);
  const days = Map.groupBy(rr, (_, f) => matchday(n, f));
  for (const day of days.values()) assert.equal(new Set(day.flat()).size, day.flat().length);
}
assert.deepEqual(roundRobin(4), [[0, 3], [1, 2], [0, 2], [3, 1], [0, 1], [2, 3]]);

const [A, B, C, D] = ["A", "B", "C", "D"];
const gm = groupMatches([A, B, C, D], [[3, 0], [1, 1], [2, 1], [0, 2], [2, 1], [1, 1]]);
assert.equal(gm[1].winner, null); // draw
const table = standings([A, B, C, D], gm);
assert.deepEqual(table.map((r) => [r.team, r.pts, r.gf - r.ga]), [["A", 9, 5], ["B", 4, 1], ["C", 2, -1], ["D", 1, -5]]);
assert.deepEqual([table[1].w, table[1].d, table[1].l, table[1].p], [1, 1, 1, 3]);
// Level on points → goal difference decides.
const gd = standings(["P", "Q"], [{ a: "P", b: "Q", score: [1, 1], winner: null }, { a: "Q", b: "P", score: null, winner: null }]);
assert.deepEqual(gd.map((r) => r.p), [1, 1]);
// Unplayed fixtures don't count.
assert.equal(standings([A, B, C, D], groupMatches([A, B, C, D], [])).every((r) => r.p === 0), true);

const tables = ["A", "B", "C", "D"].map((g) => [`${g}1`, `${g}2`, `${g}3`].map((team) => ({ team })));
assert.deepEqual(groupSeeds(tables, [true, true, true, true]), ["A1", "B2", "C1", "D2", "B1", "A2", "D1", "C2"]);
assert.deepEqual(groupSeeds(tables, [true, false, true, true]), ["A1", null, "C1", "D2", null, "A2", "D1", "C2"]); // B incomplete → TBD
assert.deepEqual(groupSeeds(tables.slice(0, 2), [true, true]), ["A1", "B2", "B1", "A2"]);

// ---- registration ----
const existing = [
  { name: "CS Strikers", status: "approved", players: [{ rollNo: "CS24-101", name: "Insan" }] },
  { name: "Alumni XI", status: "rejected", players: [{ rollNo: "AL20-001", name: "Old Boy" }] },
];
assert.deepEqual(registrationErrors({ name: "New Team", rollNos: ["ME24-001", "AL20-001"] }, existing), []); // rejected team frees roll nos + name
assert.equal(registrationErrors({ name: " cs strikers ", rollNos: ["ME24-001"] }, existing).length, 1);
assert.match(registrationErrors({ name: "X", rollNos: ["me24-001", "ME24 001".replace(" ", "-")] }, existing)[0], /twice.*ME24-001/);
assert.match(registrationErrors({ name: "X", rollNos: ["cs24-101 "] }, existing)[0], /CS24-101 \(Insan\) already plays for CS Strikers/);

// ---- host wizard ----
assert.equal(formatError("knockout", 16), null);
assert.match(formatError("knockout", 12), /4, 8, 16/);
assert.equal(formatError("groups", 16), null);
assert.match(formatError("groups", 4), /Groups of 4/);
assert.equal(formatError("league", 6), null);
assert.equal(matchCount("knockout", 16), 15);
assert.equal(matchCount("league", 6), 15);
assert.equal(matchCount("groups", 16), 24 + 7); // 4 groups × 6, then QF/SF/F
const cap = { matches: 31, pitches: 2, matchMins: 40, bufferMins: 10, start: "2026-12-05", end: "2026-12-06", from: "16:00", to: "22:30" };
assert.deepEqual(capacity(cap), { days: 2, needed: 16 * 50, available: 2 * 390, fits: false });
assert.equal(capacity({ ...cap, pitches: 3 }).fits, true); // 11 slots × 50 = 550 ≤ 780
assert.equal(capacity({ ...cap, end: "2026-12-04" }).fits, false); // end before start

// ---- schedule ----
assert.equal(minutesOf("Mon, Nov 30 • 7:00 PM"), 19 * 60);
assert.equal(minutesOf("Sat, Dec 19 • 12:30 PM"), 12 * 60 + 30);
assert.equal(minutesOf("Sat, Dec 19 • 12:05 AM"), 5);
assert.equal(minutesOf("TBC"), null);
assert.equal(formatTime(19 * 60 + 45), "7:45 PM");
assert.equal(formatTime(0), "12:00 AM");
assert.equal(shiftWhen("Mon, Nov 30 • 7:00 PM", 45), "Mon, Nov 30 • 7:45 PM");
assert.equal(shiftWhen("Mon, Nov 30 • 11:30 AM", 30), "Mon, Nov 30 • 12:00 PM");
assert.equal(shiftWhen("TBC", 30), "TBC");
assert.equal(dayOf("Mon, Nov 30 • 7:00 PM"), "Mon, Nov 30");

// ---- forfeits ----
assert.deepEqual(forfeitScore(0, 3), [0, 3]);
assert.deepEqual(forfeitScore(1, 3), [3, 0]);
const T = (id) => ({ id });
const [ta, tb, tc, td] = ["a", "b", "c", "d"].map(T);
// Group: unplayed fixtures against the DQ'd team are awarded; played results stand.
// roundRobin(4) = (0,3) (1,2) (0,2) (3,1) (0,1) (2,3); d is out.
const gf = groupForfeits([ta, tb, tc, td], [[1, 1]], new Set(["d"]), 3);
assert.deepEqual(gf.results[0], [1, 1]); // a v d already played → stands
assert.deepEqual(gf.results[3], [0, 3]); // d v b → b wins
assert.deepEqual(gf.results[5], [3, 0]); // c v d → c wins
assert.equal(gf.results[1], null); // b v c untouched
assert.deepEqual(gf.auto, [3, 5]);
assert.deepEqual(groupForfeits([ta, tb], [], new Set(["a", "b"]), 3).results, [null]); // both out → no award
// Bracket: the DQ'd team's tie is awarded, and the winner's next tie waits for its opponent.
let bf = bracketForfeits([ta, tb, tc, td], [], new Set(["b"]), 3);
assert.deepEqual(bf.results[0][0], [3, 0]);
assert.equal(bf.rounds[1][0].a, ta);
assert.equal(bf.rounds[1][0].score, null);
// A DQ'd team that already won its QF forfeits the next tie once the opponent is known.
bf = bracketForfeits([ta, tb, tc, td], [[[2, 0], [1, 0]]], new Set(["a"]), 3);
assert.deepEqual(bf.results[1][0], [0, 3]);
assert.equal(bf.rounds[1][0].winner, tc);
assert.deepEqual(bf.auto, [[1, 0]]);

console.log("bracket + stats + groups + registration + host + schedule + forfeit checks passed");
