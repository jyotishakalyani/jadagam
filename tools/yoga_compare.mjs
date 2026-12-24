// Check yogas.js against PyJHora's answers for the test charts (tools/yoga_reference.json).
//   node tools/yoga_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { findYogas, YOGA_KEYS, BOOK_YOGA_KEYS, BOOK_RULE } from "../yogas.js";
// Yogas where yogas.js follows the book, not PyJHora (BOOK_RULE in yogas.js), are counted but not compared.
const KEYS = [...YOGA_KEYS, ...BOOK_YOGA_KEYS].filter((k) => !BOOK_RULE[k]);

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph();
await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let charts = 0, checks = 0, bad = 0;
const seen = new Map(KEYS.map((k) => [k, 0])), jsSeen = new Map([...YOGA_KEYS, ...BOOK_YOGA_KEYS].map((k) => [k, 0]));
const fail = (label, what, js, py) => { bad++; console.log(`${label}  ${what}: JS ${JSON.stringify(js)}  PyJHora ${JSON.stringify(py)}`); };
for (const ref of read("./yoga_reference.json")) {
  const c = engine.chart(ref.input), y = findYogas(c, tables);
  const label = `${ref.input.date} ${ref.input.time} ${ref.input.ayanamsa}`;
  charts++;
  y.yogas.forEach((k) => jsSeen.set(k, jsSeen.get(k) + 1));
  for (const k of KEYS) {
    checks++;
    const js = y.yogas.includes(k), py = ref.yogas.includes(k);
    if (py) seen.set(k, seen.get(k) + 1);
    if (js !== py) fail(label, k, js, py);
  }
  for (const k of ["dharma_karmadhipati_raja_yoga", "vipareetha_raja_yoga", "neecha_bhanga_raja_yoga"]) {
    checks++;
    if (!same(y.raja[k] || [], ref.raja[k] || [])) fail(label, k, y.raja[k] || [], ref.raja[k] || []);
  }
  const d = y.doshas, r = ref.doshas;
  const dosha = {
    kala_sarpa: [d.kala_sarpa.present, r.kala_sarpa],
    manglik: [[d.manglik.present, d.manglik.exceptions], r.manglik],
    pitru: [[d.pitru.present, d.pitru.reasons], r.pitru],
    guru_chandal: [[d.guru_chandal.present, d.guru_chandal.jupiter_stronger], r.guru_chandal],
    ganda_moola: [d.ganda_moola.present, r.ganda_moola],
    kalathra: [d.kalathra.present, r.kalathra],
    ghata: [d.ghata.present, r.ghata],
    shrapit: [d.shrapit.present, r.shrapit],
    benefics: [y.benefics, ref.benefics],
    malefics: [y.malefics, ref.malefics],
    tithi: [y.tithi, ref.tithi],
  };
  for (const [k, [js, py]] of Object.entries(dosha)) { checks++; if (!same(js, py)) fail(label, k, js, py); }
}
console.log(`\nCharts: ${charts}. Checks: ${checks}. Mismatches: ${bad}.`);
console.log("Yogas found by PyJHora in these charts (key: number of charts):");
console.log([...seen].map(([k, n]) => `${k}:${n}`).join("  "));
console.log("Found by the book's rule (not compared):", Object.keys(BOOK_RULE).map((k) => `${k}:${jsSeen.get(k)}`).join("  "));
swe.close();
process.exitCode = bad ? 1 : 0;
