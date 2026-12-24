// Check the chara karakas in karakas.js against PyJHora (tools/karaka_reference.json): house.chara_karakas and
// charts.chara_karakas under each of the four methods. The rasi degrees come from engine.js, as on the site.
//   node tools/karaka_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { charaKarakas, KARAKAS } from "../karakas.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), ref = read("./karaka_reference.json");
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const N = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const show = (a) => a.map((id, k) => `${KARAKAS[k].key} ${id === null ? "-" : N[id]}`).join(", ");
let charts = 0, checks = 0, bad = 0;
for (const r of ref.charts) {
  const c = engine.chart(r.input), label = `${r.input.date} ${r.input.time} ${r.input.ayanamsa}`;
  const degs = c.planets.map((p) => ((p.lon % 30) + 30) % 30);
  charts++;
  const cases = [["house.chara_karakas", charaKarakas(degs, 1), r.house],
    ...Object.entries(r.methods).map(([m, want]) => [`method ${m}`, charaKarakas(degs, Number(m)), want])];
  for (const [what, got, want] of cases) {
    checks++;
    if (got.join() !== want.map((x) => (x === null ? "" : x)).join()) {
      bad++;
      console.log(`${label}  ${what}:\n  JS      ${show(got)}\n  PyJHora ${show(want)}\n  degrees ${degs.slice(0, 8).map((d) => d.toFixed(4))}`);
    }
  }
}
console.log(`Charts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
