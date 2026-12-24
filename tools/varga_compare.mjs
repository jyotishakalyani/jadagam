// Check vargas.js against PyJHora's divisional charts for the test charts (tools/varga_reference.json).
//   node tools/varga_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { vargaSign } from "../vargas.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, read("../data/tables.json"), read("../data/predictions.json"));
const NAMES = ["Lagna", "Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
let charts = 0, checks = 0, bad = 0;
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input), label = `${ref.input.date} ${ref.input.time} ${ref.input.ayanamsa}`;
  const bodies = [[c.lagna.sign, c.lagna.lon % 30], ...c.planets.map((p) => [p.sign, p.lon % 30])];
  charts++;
  for (const [n, signs] of Object.entries(ref.vargas)) {
    bodies.forEach(([s, d], i) => {
      checks++;
      const js = vargaSign(Number(n), s, d);
      if (js !== signs[i]) { bad++; console.log(`${label}  D${n} ${NAMES[i]} (${s}, ${d.toFixed(6)}°): JS ${js}  PyJHora ${signs[i]}`); }
    });
  }
}
console.log(`Charts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
