// Calibrates the topic verdicts (verdicts.js): runs the 60 reference charts, takes each topic's raw total, and
// writes the median and spread of each topic into the CAL table of verdicts.js. Rerun after changing the scoring.
//   node tools/verdict_calibrate.mjs
import { readFileSync, writeFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=74";
import { findYogas } from "../yogas.js?v=74";
import { combustRetro, periodOutlook } from "../readings.js?v=74";
import { judgeGrahas } from "../conditions.js?v=74";
import { applyRealStrength } from "../strength.js?v=74";
import { shadbala } from "../shadbala.js?v=74";
import { topicVerdicts } from "../verdicts.js?v=74";
import { charaKarakas, sthiraKarakas } from "../karakas.js?v=74";
import { vargaReadings } from "../vargaread.js?v=74";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const all = {}, charts = [];
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input); c.found = findYogas(c, tables); c.combustRetro = combustRetro(c);
  c.judged = judgeGrahas(c, tables, { shadbala: shadbala(engine, c)?.grahas }); applyRealStrength(c); c.outlook = periodOutlook(c, engine);
  c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, tables);
  c.areas = vargaReadings(c, tables);
  const R = topicVerdicts(c, tables, { raw: true }); charts.push(R);
  for (const [t, v] of R) (all[t] ||= []).push(v);
}
swe.close();
const r2 = (x) => Math.round(x * 100) / 100;
const cal = {};
for (const [t, a] of Object.entries(all)) {
  const s = [...a].sort((x, y) => x - y), med = s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
  const mean = a.reduce((x, y) => x + y, 0) / a.length, sd = Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / a.length);
  cal[t] = [r2(med), r2(Math.max(sd, 0.25))];
}
// The spread after half the chart's own average is taken off (see verdicts.js).
const zs = charts.flatMap((R) => { const z = [...R].map(([t, r]) => (r - cal[t][0]) / cal[t][1]); const m = z.reduce((a, b) => a + b, 0) / z.length; return z.map((x) => x - 0.5 * m); });
const zm = zs.reduce((a, b) => a + b, 0) / zs.length;
cal._k = r2(Math.sqrt(zs.reduce((a, b) => a + (b - zm) ** 2, 0) / zs.length));
const file = new URL("../verdicts.js", import.meta.url);
const src = readFileSync(file, "utf8").replace(/export const CAL = \{[^\n]*\};/, `export const CAL = ${JSON.stringify(cal).replace(/,"/g, ', "')};`);
writeFileSync(file, src);
console.log("CAL", cal);
