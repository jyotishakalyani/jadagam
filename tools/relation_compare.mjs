// Check the temporary and compound relationships in pvr.js against PyJHora (tools/relation_reference.json),
// and against the book's worked examples 4 and 5 for Sree Rama's chart.
//   node tools/relation_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { relations, COMPOUND } from "../pvr.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), ref = read("./relation_reference.json");
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const N = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
let charts = 0, checks = 0, bad = 0;
const check = (label, signs, want) => {
  const { comp } = relations(signs, tables.planet_relations);
  for (let p = 0; p < 9; p++) for (let q = 0; q < 9; q++) {
    if (p === q) continue;
    checks++;
    if (comp[p][q] !== want[p][q]) { bad++; console.log(`${label}  ${N[p]} → ${N[q]}: JS ${comp[p][q]}  PyJHora ${want[p][q]}`); }
  }
};
for (const r of ref.charts) {
  const c = engine.chart(r.input), label = `${r.input.date} ${r.input.time} ${r.input.ayanamsa}`, signs = c.planets.map((p) => p.sign);
  charts++;
  if (signs.join() !== r.signs.join()) { bad++; console.log(`${label}  rasis differ: JS ${signs}  PyJHora ${r.signs}`); }
  check(label, signs, r.compound);
}
check("Sree Rama", ref.rama.signs, ref.rama.compound);
// The book's Example 5 in words: Surya's adhimitras Chandra, Mangal, Guru; mitra Budha; sama Shukra; adhisatru Shani.
// Chandra's adhimitras Surya, Budha; mitra Shani; satru Mangal, Guru, Shukra.
const { comp } = relations(ref.rama.signs, tables.planet_relations);
const book = { 0: { 1: 4, 2: 4, 4: 4, 3: 3, 5: 2, 6: 0 }, 1: { 0: 4, 3: 4, 6: 3, 2: 1, 4: 1, 5: 1 } };
for (const [p, row] of Object.entries(book)) for (const [q, v] of Object.entries(row)) {
  checks++;
  if (comp[p][q] !== v) { bad++; console.log(`Book example 5: ${N[p]} → ${N[q]}: JS ${COMPOUND[comp[p][q]]}, book ${COMPOUND[v]}`); }
}
console.log(`Charts: ${charts} + Sree Rama. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
