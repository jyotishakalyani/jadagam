// Calibrates the transit tone cuts (transits.js TONE_CUT): samples the sky every 41 days through the first 80 years of
// each of the 60 reference charts, reads it with skyReading (dasa lords weighted as on the site), and sets the cuts at
// the 25th and 75th percentiles of the overall score and of each area's score. Writes them between CUTS-BEGIN/END.
//   node tools/transit_calibrate.mjs [--dry]
import { readFileSync, writeFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=66";
import { chartAshtakavarga } from "../ashtakavarga.js?v=66";
import { transitContext, skyAt, skyReading, TONE_CUT } from "../transits.js?v=66";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const S = { score: [], m: [], h: [], r: [], s: [] };
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input); c.av = chartAshtakavarga(c);
  const ctx = transitContext(c, tables), tz = c.input.tz;
  for (let jd = c.jd + 20; jd < c.jd + 80 * 365.25; jd += 41) {
    const m = c.dasha.mahas.find((x) => x.start <= jd && jd < x.end), b = m && m.bhuktis.find((x) => x.start <= jd && jd < x.end);
    const R = skyReading(ctx, skyAt(engine, jd - tz / 24, c.input.ayanamsa), m ? [m.lord, b && b.lord] : []);
    S.score.push(R.score); for (const k of ["m", "h", "r", "s"]) S[k].push(R.dom[k]);
  }
}
const pct = (a, q) => { const x = [...a].sort((p, q2) => p - q2); return x[Math.floor(q * (x.length - 1))]; };
const r3 = (v) => Math.round(v * 1000) / 1000;
// No spiritual "loss" for a mere absence of gain: its lower cut stays below zero.
const cut = Object.fromEntries(Object.entries(S).map(([k, a]) => [k, [k === "s" ? Math.min(r3(pct(a, 0.25)), -0.05) : r3(pct(a, 0.25)), r3(pct(a, 0.75))]]));
console.log(`samples per series: ${S.score.length}`);
for (const k of Object.keys(S)) console.log(`${k}: was ${JSON.stringify(TONE_CUT[k])}, now ${JSON.stringify(cut[k])} (median ${r3(pct(S[k], 0.5))})`);
if (!process.argv.includes("--dry")) {
  const p = new URL("../transits.js", import.meta.url), src = readFileSync(p, "utf8");
  const line = `export const TONE_CUT = ${JSON.stringify(cut).replace(/"(\w+)":/g, "$1: ").replace(/,(?=\w)/g, ", ").replace(/\[/g, "[").replace(/,(?=-?\d)/g, ", ")};`;
  writeFileSync(p, src.replace(/(\/\/ CUTS-BEGIN\n)[^\n]*(\n\/\/ CUTS-END)/, `$1${line}$2`));
  console.log("transits.js updated");
}
