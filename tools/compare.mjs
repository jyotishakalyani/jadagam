// Check the JavaScript engine against PyJHora's reference charts (tools/reference.json).
//   node tools/compare.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, read("../data/tables.json"), read("../data/predictions.json"));

const arcsec = (a, b) => Math.abs((((a - b) % 360) + 540) % 360 - 180) * 3600;
let worstPos = 0, dateMismatches = 0, other = 0, n = 0;
for (const ref of read("./reference.json")) {
  const c = engine.chart(ref.input);
  const label = `${ref.input.date} ${ref.input.time} ${ref.input.ayanamsa}`;
  const diffs = [arcsec(c.lagna.lon, ref.lagna), ...c.planets.map((p, i) => arcsec(p.lon, ref.planets[i]))];
  worstPos = Math.max(worstPos, ...diffs);
  const retro = c.planets.filter((p) => p.retro).map((p) => p.id);
  const refRetro = ref.retro.filter((id) => id >= 2 && id <= 6);
  if (JSON.stringify(retro) !== JSON.stringify(refRetro)) { other++; console.log(label, "retro", retro, refRetro); }
  if (Math.abs(c.input.ayanamsa_value - ref.ayanamsa_value) > 1e-7) { other++; console.log(label, "ayanamsa", c.input.ayanamsa_value, ref.ayanamsa_value); }
  c.dasha.mahas.forEach((m, i) => {
    const r = ref.mahas[i];
    n++;
    if (m.lord !== r.lord || m.start_date !== r.start || m.end_date !== r.end) { dateMismatches++; console.log(label, "maha", m.name, m.start_date, m.end_date, "vs", r.lord, r.start, r.end); }
    m.bhuktis.forEach((b, j) => {
      n++;
      const [s, e, idx] = r.bhuktis[j];
      if (b.start_date !== s || b.end_date !== e || b.index !== idx) { dateMismatches++; console.log(label, m.name, b.name, b.start_date, b.end_date, "vs", s, e, idx); }
    });
  });
  console.log(`${label}: lagna ${c.lagna.rasi} ${c.lagna.dms}, worst position difference ${Math.max(...diffs).toFixed(3)}″`);
}
console.log(`\nWorst position difference: ${worstPos.toFixed(4)} arcsec. Dasa dates checked: ${n}, mismatched: ${dateMismatches}. Other mismatches: ${other}.`);
swe.close();
