// Check the chara karakas in karakas.js against PyJHora (tools/karaka_reference.json): house.chara_karakas and
// charts.chara_karakas under each of the four methods, and house.sthira_karakas. The rasi degrees come from engine.js, as on the site.
//   node tools/karaka_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { charaKarakas, sthiraKarakas, KARAKAS } from "../karakas.js";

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
  checks++;
  const st = sthiraKarakas(c, tables);
  if (st.join() !== r.sthira.join()) { bad++; console.log(`${label}  sthira karakas: JS ${st.map((i) => N[i])}  PyJHora ${r.sthira.map((i) => N[i])}`); }
}
// The book's Example 28 (P.V.R. Narasimha Rao, ch. 8): Surya 12Ge47, Chandra 20Ar28, Mangal 13Ge51, Budha 25Ge18,
// Guru 5Ta40, Shukra 17Ge21, Shani 2Ta28, Rahu 1Cn43. The book gives AK Rahu, AmK Budha, BK Chandra, MK Shukra,
// PiK Mangal, PK Surya, GK Guru, DK Shani (its table prints "Venus" for the DK, a misprint: 2Ta28 is Shani).
{
  const dm = (d, m) => d + m / 60;
  const ex = [dm(12, 47), dm(20, 28), dm(13, 51), dm(25, 18), dm(5, 40), dm(17, 21), dm(2, 28), dm(1, 43)];
  const got = charaKarakas(ex, 1), want = [7, 3, 1, 5, 2, 0, 4, 6];
  checks++;
  if (got.join() !== want.join()) { bad++; console.log(`Book Example 28:\n  JS   ${show(got)}\n  book ${show(want)}`); }
}
console.log(`Charts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
swe.close();
