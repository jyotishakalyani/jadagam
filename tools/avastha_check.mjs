// Checks avasthas.js against P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 15: the age examples
// of §15.4.1, Example 49 and Exercise 24 (Sayanaadi states, and cheshta, drishti or vicheshta from Table 37), and runs every avastha reading on the 60 test charts.
// PyJHora has no avasthas, so there is no reference to compare with.
//   node tools/avastha_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=50";
import { findYogas } from "../yogas.js?v=50";
import { combustRetro } from "../readings.js?v=50";
import { ageState, AGE, sayanaadiIndex, ghatiAtBirth, avasthaReadings, SAYANAADI, cheshta, nameSound } from "../avasthas.js?v=50";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, errors = 0;
const ok = (what, want, got) => { checks++; if (want !== got) { errors++; console.log(`FAIL ${what}: book ${want}, here ${got}`); } };
// §15.4.1: 23° Kataka Kumaara, 19° Tula Vriddha, 14° Dhanus Yuva, 27° Meena Saisava.
[[3, 23, "Kumaara"], [6, 19, "Vriddha"], [8, 14, "Yuva"], [11, 27, "Saisava"]].forEach(([s, d, w]) => ok(`age ${d}° in rasi ${s}`, w, AGE[ageState(s, d)][0]));
const st = (i) => SAYANAADI[i - 1].split(" ")[0];
// Example 49: 1970-04-04 17:50 IST, Machilipatnam 81E12 16N15. M = 25, G = 30, L = 6.
const ex = (input) => { const c = engine.chart(input); return c; };
const c49 = ex({ date: "1970-04-04", time: "17:50:00", lat: 16.25, lon: 81.2, tz: 5.5, ayanamsa: "LAHIRI" });
ok("Ex. 49 G", 30, ghatiAtBirth(c49.sunrise_mins));
ok("Ex. 49 M", 25, Math.floor(c49.planets[1].lon / (360 / 27)) + 1);
ok("Ex. 49 L", 6, c49.lagna.sign + 1);
// The name starts with "V", sound 1 in Table 37: Budha cheshta, Guru drishti, Shukra cheshta.
ok("Table 37 V", 1, nameSound("V")?.num);
[[3, "Gamana", "Cheshta"], [4, "Nrityalipsaa", "Drishti"], [5, "Sabhaa", "Cheshta"]].forEach(([id, w, c]) => {
  ok(`Ex. 49 ${c49.planets[id].name}`, w, st(sayanaadiIndex(c49, id)));
  ok(`Ex. 49 ${c49.planets[id].name} strength`, c, cheshta(sayanaadiIndex(c49, id), 1, id));
});
// Exercise 24: 1927-11-08 08:30 LMT at 67E03 24N52 (Karachi).
const c24 = ex({ date: "1927-11-08", time: "08:30:00", lat: 24 + 52 / 60, lon: 67.05, tz: 67.05 / 15, ayanamsa: "LAHIRI" });
// The name starts with "L", sound 5: Surya cheshta, Mangal drishti, Guru cheshta.
ok("Table 37 L", 5, nameSound("L")?.num);
[[0, "Sabhaa", "Cheshta"], [2, "Nidraa", "Drishti"], [4, "Aagama", "Cheshta"]].forEach(([id, w, c]) => {
  ok(`Ex. 24 ${c24.planets[id].name}`, w, st(sayanaadiIndex(c24, id)));
  ok(`Ex. 24 ${c24.planets[id].name} strength`, c, cheshta(sayanaadiIndex(c24, id), 5, id));
});
// Table 37 from Roman names: Shiva 2 (palatal sh), Ganesh 3, Ravi 4, Bhaskar 1, Chandra 5, Khyati 2, Arun 1.
[["Shiva", 2], ["Ganesh", 3], ["Ravi", 4], ["Bhaskar", 1], ["Chandra", 5], ["Khyati", 2], ["Arun", 1], ["Omkar", 5]].forEach(([n, w]) => ok(`Table 37 ${n}`, w, nameSound(n)?.num));
// Every reading on the 60 charts: no undefined or NaN.
let items = 0, bad = 0;
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input); c.found = findYogas(c, tables); c.combustRetro = combustRetro(c);
  const R = avasthaReadings(c, tables); items += R.items.length;
  for (const t of [...R.items.map((i) => i.text), ...["Marriage", "Career", "Children", "Health"].flatMap((tp) => R.factors(tp, 7, 0).map((f) => f.text))]) if (/undefined|NaN/.test(t)) { bad++; console.log("BAD", t); }
}
swe.close();
console.log(`Book checks: ${checks}, errors: ${errors}. Readings on the 60 charts: ${items}, broken: ${bad}.`);
