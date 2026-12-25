// Check shadbala.js against PyJHora (tools/bala_reference.json, written by tools/bala_reference.py): every part
// of strength.shad_bala on the 60 test charts, and the inputs it rests on (sunrise, sunset, midnight, day and
// night length, bhava madhyas, tithi, benefics and malefics, declinations, mean longitudes).
// Values rounded to 0.01 by PyJHora must match exactly; unrounded inputs within 1e-6 (hours, degrees).
//   node tools/bala_compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { shadbala } from "../shadbala.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), ref = read("./bala_reference.json");
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const PARTS = ["uchcha", "saptavargaja", "ojayugma", "kendra", "drekkana", "sthana", "dig", "nathonnatha", "paksha", "tribhaga",
  "abda", "masa", "vaara", "hora", "ayana", "yuddha", "kaala", "cheshta", "naisargika", "drik", "total", "rupas", "ratio"];
const bad = {}, checks = {};
const note = (what, ok, label, got, want) => {
  checks[what] = (checks[what] || 0) + 1;
  if (ok) return;
  bad[what] = (bad[what] || 0) + 1;
  if (bad[what] <= 3) console.log(`${label}  ${what}:\n  JS      ${JSON.stringify(got)}\n  PyJHora ${JSON.stringify(want)}`);
};
const near = (a, b, eps = 1e-6) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= eps);
for (const r of ref.charts) {
  const c = engine.chart(r.input), label = `${r.input.date} ${r.input.time} ${r.input.ayanamsa} ${r.input.lat},${r.input.lon}`;
  const s = shadbala(engine, c);
  if (!s) { note("computed", false, label, null, "values"); continue; }
  const k = s.sky;
  note("sun", near([k.rise, k.set, k.midnight, k.day, k.night], [r.sun.rise, r.sun.set, r.sun.midnight, r.sun.day, r.sun.night]), label,
    [k.rise, k.set, k.midnight, k.day, k.night], r.sun);
  note("bhava madhya", near(k.bhavaMadhya, r.bhava_madhya), label, k.bhavaMadhya, r.bhava_madhya);
  note("tithi", k.tithi === r.tithi, label, k.tithi, r.tithi);
  note("benefics/malefics", JSON.stringify([k.benefics, k.malefics]) === JSON.stringify([r.benefics, r.malefics]), label,
    [k.benefics, k.malefics], [r.benefics, r.malefics]);
  note("declinations", near(k.declinations, r.declinations), label, k.declinations, r.declinations);
  note("mean longitudes", near(k.mean, r.mean), label, k.mean, r.mean);
  for (const part of PARTS) {
    const want = r[part].slice(0, 7);
    note(part, JSON.stringify(s[part]) === JSON.stringify(want), label, s[part], want);
  }
}
let total = 0, wrong = 0;
for (const what of Object.keys(checks)) {
  total += checks[what]; wrong += bad[what] || 0;
  console.log(`${what.padEnd(18)} ${checks[what] - (bad[what] || 0)}/${checks[what]}`);
}
console.log(`${ref.charts.length} charts, ${total} checks, ${wrong} mismatches`);
process.exitCode = wrong ? 1 : 0;
