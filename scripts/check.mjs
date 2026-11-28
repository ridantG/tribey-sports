// Run: npm run check
import assert from "node:assert/strict";
import { buildBracket, setResult, roundName } from "../src/lib/bracket.ts";
import { playerRecords, leaders, matchKey } from "../src/lib/stats.ts";
import { registrationErrors } from "../src/lib/registration.ts";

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
const recs = playerRecords([X, Y, Z, W], rounds, stats, ["goals", "yellow"]);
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

// ---- registration ----
const existing = [
  { name: "CS Strikers", status: "approved", players: [{ rollNo: "CS24-101", name: "Insan" }] },
  { name: "Alumni XI", status: "rejected", players: [{ rollNo: "AL20-001", name: "Old Boy" }] },
];
assert.deepEqual(registrationErrors({ name: "New Team", rollNos: ["ME24-001", "AL20-001"] }, existing), []); // rejected team frees roll nos + name
assert.equal(registrationErrors({ name: " cs strikers ", rollNos: ["ME24-001"] }, existing).length, 1);
assert.match(registrationErrors({ name: "X", rollNos: ["me24-001", "ME24 001".replace(" ", "-")] }, existing)[0], /twice.*ME24-001/);
assert.match(registrationErrors({ name: "X", rollNos: ["cs24-101 "] }, existing)[0], /CS24-101 \(Insan\) already plays for CS Strikers/);

console.log("bracket + stats + registration checks passed");
