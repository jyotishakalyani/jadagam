// Check ashtakavarga.js against PyJHora (tools/ashtakavarga_reference.json): the BAV of the 7 grahas and the Lagna,
// the SAV, the prastara, the trikona and ekadhipatya sodhanas and the rasi, graha and sodhya pindas; and the worked
// examples of P.V.R. Narasimha Rao's ch. 12 (Charts 6 and 7).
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
// The worked examples of P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 12.
{
  const { ashtakavarga, sodhyaPindas } = await import("../ashtakavarga.js");
  const book = (what, got, want) => { checks++; if (!same(got, want)) { bad++; console.log(`Book ${what}:\n  JS   ${JSON.stringify(got)}\n  book ${JSON.stringify(want)}`); } };
  // Chart 6 (P.V. Narasimha Rao), the positions as Exercise 18's answer gives them: Shukra in Mesha, Surya, Mangal and
  // Budha in Mithuna, Guru and Shani in Simha, Chandra in Meena, the Lagna in Kanya (Rahu and Ketu are not needed).
  const s6 = [2, 11, 2, 2, 4, 0, 4, -1, -1];
  const c6 = ashtakavarga(s6, 5);
  book("Chart 6 BAV (Exercise 19)", c6.bav.slice(0, 7), [[5,3,5,3,4,4,2,3,5,4,5,5],[3,2,5,3,6,3,4,5,5,5,3,5],[4,3,4,3,4,3,2,5,1,3,3,4],
    [7,4,7,4,4,3,4,4,4,3,6,4],[4,3,5,6,3,7,4,3,5,6,5,5],[8,7,4,3,3,2,4,6,4,4,4,3],[3,3,4,3,2,3,2,3,4,5,3,4]]);
  book("Chart 6 SAV (Exercise 20)", c6.sav, [34,25,34,25,26,25,22,29,28,30,29,30]);
  book("Chart 6 Budha after trikona sodhana (Example 40)", trikonaSodhana(c6.bav)[3], [3,1,3,0,0,0,0,0,0,0,2,0]);
  const occ6 = Array.from({ length: 12 }, (_, r) => [0, 2, 4, 5, 11].includes(r));
  const p6 = sodhyaPindas(c6.bav, s6, occ6);
  book("Chart 6 Budha's SoAV (Example 41)", p6.sodhita[3], [3,1,3,0,0,0,0,0,0,0,2,0]);
  book("Chart 6 Budha's rasi, graha and sodhya pinda (Example 43)", [p6.rasi[3], p6.graha[3], p6.sodhya[3]], [77, 75, 152]);
  // Chart 7 (Exercise 22): Shani, Chandra and Rahu in Mesha, Ketu and Guru in Tula, the Lagna in Vrischika, Budha and
  // Mangal in Dhanus, Surya in Makara, Shukra in Kumbha. The book prints 5 for Shukra in Tula, a misprint: its own SAV
  // total there (31) needs 3.
  const s7 = [9, 0, 8, 8, 6, 10, 0, 0, 6];
  const c7 = ashtakavarga(s7, 7);
  book("Chart 7 BAV", c7.bav.slice(0, 7), [[4,2,3,4,6,5,5,3,2,6,6,2],[6,3,5,3,5,5,6,3,3,4,4,2],[3,2,3,4,2,5,4,3,3,4,3,3],
    [4,6,4,3,4,7,4,5,6,3,5,3],[4,4,3,5,6,5,6,4,6,4,3,6],[3,5,5,4,6,2,3,6,5,2,7,4],[3,2,2,3,5,6,3,4,1,3,6,1]]);
  book("Chart 7 SAV", c7.sav, [27,24,25,26,34,35,31,28,26,26,34,21]);
  const occ7 = Array.from({ length: 12 }, (_, r) => [0, 6, 7, 8, 9, 10].includes(r));
  const p7 = sodhyaPindas(c7.bav, s7, occ7);
  book("Chart 7 SoAV", p7.sodhita.slice(0, 7), [[2,0,0,2,4,3,2,1,0,4,3,0],[3,0,1,1,2,1,2,1,0,1,0,0],[1,0,0,1,0,3,1,0,1,2,0,0],
    [0,3,0,0,0,4,0,2,2,0,1,0],[0,0,0,1,2,1,3,0,2,0,0,0],[0,3,2,0,3,0,0,2,2,0,4,0],[2,0,0,2,4,4,1,3,0,1,4,0]]);
  // The book's pindas come out with Kanya's rasimana 5 (PyJHora's default), not the 6 of its Table 28.
  book("Chart 7 pindas", [p7.rasi.slice(0, 7), p7.graha.slice(0, 7), p7.sodhya.slice(0, 7)],
    [[152,85,52,95,68,154,162],[81,55,43,33,56,54,63],[233,140,95,128,124,208,225]]);
}
console.log(`Charts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
