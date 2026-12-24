// Check ashtakavarga.js against PyJHora (tools/ashtakavarga_reference.json): the BAV of the 7 grahas and the Lagna,
// the SAV, the prastara, the trikona and ekadhipatya sodhanas and the rasi, graha and sodhya pindas.
// The rasis come from engine.js, as on the site; the chart's rasi list is checked against PyJHora's first.
//   node tools/ashtakavarga_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { chartAshtakavarga, trikonaSodhana, ekadhipatyaSodhana } from "../ashtakavarga.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), ref = read("./ashtakavarga_reference.json");
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let charts = 0, checks = 0, bad = 0;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
for (const r of ref.charts) {
  const c = engine.chart(r.input), label = `${r.input.date} ${r.input.time} ${r.input.ayanamsa}`;
  charts++;
  // PyJHora's chart_1d: per rasi, "L" and the graha ids 0..8 joined by "/".
  const chart1d = Array.from({ length: 12 }, (_, s) => [...(c.lagna.sign === s ? ["L"] : []),
    ...c.planets.filter((p) => p.sign === s).map((p) => String(p.id))]);
  const pyRasis = r.chart.map((x) => x.split("/").filter(Boolean).sort().join("/"));
  const av = chartAshtakavarga(c);
  const occupied = r.chart.map((x) => x.trim() !== "");
  const cases = [
    ["rasis", chart1d.map((x) => x.sort().join("/")), pyRasis],
    ["BAV", av.bav, r.bav],
    ["SAV", av.sav, r.sav],
    ["prastara", av.prastara, r.prastara],
    ["trikona sodhana", trikonaSodhana(r.bav), r.trikona],
    ["ekadhipatya sodhana", ekadhipatyaSodhana(r.trikona, occupied), r.ekadhipatya],
    ["pindas", [av.rasi, av.graha, av.sodhya], r.pindas],
  ];
  for (const [what, got, want] of cases) {
    checks++;
    if (!same(got, want)) { bad++; console.log(`${label}  ${what}:\n  JS      ${JSON.stringify(got)}\n  PyJHora ${JSON.stringify(want)}`); }
  }
}
// P.V.R. Narasimha Rao's Chart 7 (PyJHora's own test): Lagna Vrischika; the book's BAV for Surya..Shani and SAV.
{
  const chart7 = ["6/1/7", "", "", "", "", "", "8/4", "L", "3/2", "0", "5", ""];
  const signs = Array(9).fill(0);
  chart7.forEach((x, s) => x.split("/").forEach((t) => { if (t !== "" && t !== "L") signs[Number(t)] = s; }));
  const { ashtakavarga } = await import("../ashtakavarga.js");
  const { bav, sav } = ashtakavarga(signs, 7);
  const bavBook = [[4,2,3,4,6,5,5,3,2,6,6,2],[6,3,5,3,5,5,6,3,3,4,4,2],[3,2,3,4,2,5,4,3,3,4,3,3],[4,6,4,3,4,7,4,5,6,3,5,3],
    [4,4,3,5,6,5,6,4,6,4,3,6],[3,5,5,4,6,2,3,6,5,2,7,4],[3,2,2,3,5,6,3,4,1,3,6,1]];
  const savBook = [27,24,25,26,34,35,31,28,26,26,34,21];
  checks += 2;
  if (!same(bav.slice(0, 7), bavBook)) { bad++; console.log(`Chart 7 BAV: JS ${JSON.stringify(bav.slice(0, 7))}`); }
  if (!same(sav, savBook)) { bad++; console.log(`Chart 7 SAV: JS ${JSON.stringify(sav)}`); }
}
console.log(`Charts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
