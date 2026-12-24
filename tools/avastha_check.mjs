// Checks avasthas.js against P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 15: the age examples
// of §15.4.1, Example 49 and Exercise 24 (Sayanaadi states), and runs every avastha reading on the 60 test charts.
// PyJHora has no avasthas, so there is no reference to compare with.
//   node tools/avastha_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=40";
import { findYogas } from "../yogas.js?v=40";
import { combustRetro } from "../readings.js?v=40";
import { ageState, AGE, sayanaadiIndex, ghatiAtBirth, avasthaReadings, SAYANAADI } from "../avasthas.js?v=40";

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
[[3, "Gamana"], [4, "Nrityalipsaa"], [5, "Sabhaa"]].forEach(([id, w]) => ok(`Ex. 49 ${c49.planets[id].name}`, w, st(sayanaadiIndex(c49, id))));
// Exercise 24: 1927-11-08 08:30 LMT at 67E03 24N52 (Karachi).
const c24 = ex({ date: "1927-11-08", time: "08:30:00", lat: 24 + 52 / 60, lon: 67.05, tz: 67.05 / 15, ayanamsa: "LAHIRI" });
[[0, "Sabhaa"], [2, "Nidraa"], [4, "Aagama"]].forEach(([id, w]) => ok(`Ex. 24 ${c24.planets[id].name}`, w, st(sayanaadiIndex(c24, id))));
// Every reading on the 60 charts: no undefined or NaN.
let items = 0, bad = 0;
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input); c.found = findYogas(c, tables); c.combustRetro = combustRetro(c);
  const R = avasthaReadings(c, tables); items += R.items.length;
  for (const t of [...R.items.map((i) => i.text), ...["Marriage", "Career", "Children", "Health"].flatMap((tp) => R.factors(tp, 7, 0).map((f) => f.text))]) if (/undefined|NaN/.test(t)) { bad++; console.log("BAD", t); }
}
swe.close();
console.log(`Book checks: ${checks}, errors: ${errors}. Readings on the 60 charts: ${items}, broken: ${bad}.`);
