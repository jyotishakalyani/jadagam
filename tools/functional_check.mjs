// Checks functional.js (P.V.R. Narasimha Rao, ch. 13) against the book's tables and worked examples, then runs the
// readings over the 60 test charts (tools/yoga_reference.json) to catch errors.
//   node tools/functional_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js";
import { findYogas } from "../yogas.js";
import { judgeGrahas } from "../conditions.js";
import { applyRealStrength } from "../strength.js";
import { shadbala } from "../shadbala.js";
import { AREAS } from "../vargaread.js";
import { TABLE30, functionalNature, baadhaka, baadhakaHarm, relativeHouseSign, relativeLagnas, functionalAnalysis, functionalReadings, areaBaadhakas } from "../functional.js";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json");
let checks = 0, bad = 0;
const eq = (what, got, want) => { checks++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };

// Table 31 (baadhaka sthaana and baadhakas for Mesha..Meena).
const T31 = [[10, [6, 7]], [9, [6]], [8, [4]], [1, [5]], [0, [2]], [11, [4]], [4, [0]], [3, [1]], [2, [3]], [7, [2, 8]], [6, [5]], [5, [3]]];
T31.forEach(([st, lords], s) => { const b = baadhaka(s); eq(`Table 31 rasi ${s}`, [b.sthaana, [...b.lords].sort()], [st, [...lords].sort()]); });
// §13.3: D-10 Lagna in Mithuna -> Guru is the baadhaka; Kumbha (its 9th) -> Tula, Shukra.
eq("§13.3 Mithuna", baadhaka(2).lords, [4]);
eq("§13.3 Kumbha", [baadhaka(10).sthaana, baadhaka(10).lords], [6, [5]]);
// Aditya Guruji's own examples for the baadhaka lord. Grahas not named are put where they do not touch it.
{ const lvl = (L, id, signs) => baadhakaHarm({ lagna: { sign: L }, planets: signs.map((s, i) => ({ id: i, sign: s, lon: s * 30 + 10 + i / 10 })) }, id)?.level;
  //                                            Su Ch Ma Bu Gu Sk Sa Ra Ke
  eq("Mithuna, Guru alone in Dhanus", lvl(2, 4, [10, 4, 11, 10, 8, 9, 0, 9, 3]), 2);
  eq("Kumbha, Shukra alone in Tula", lvl(10, 5, [5, 1, 4, 5, 8, 6, 5, 8, 2]), 2);
  eq("Kumbha, Shukra exalted in Meena", lvl(10, 5, [10, 1, 9, 10, 8, 11, 10, 9, 3]), 1);
  eq("Kumbha, Shukra in Vrishabha", lvl(10, 5, [0, 4, 0, 0, 8, 1, 0, 9, 3]), 0);
  eq("Vrischika, waxing Chandra in Dhanus seen by Guru and Shukra", lvl(7, 1, [2, 8, 3, 2, 2, 2, 3, 0, 6]), 1);
  eq("Mithuna, Guru exalted with Budha", lvl(2, 4, [2, 7, 1, 3, 3, 2, 2, 1, 7]), 1);
  eq("Makara, Mangal in Vrischika", lvl(9, 2, [0, 3, 7, 0, 2, 11, 3, 3, 9]), 2);
  eq("Vrischika, Chandra with Ketu seen by Mangal", lvl(7, 1, [11, 1, 10, 10, 6, 11, 10, 7, 1]), 0);
  eq("not a baadhaka lord", baadhakaHarm({ lagna: { sign: 2 }, planets: [] }, 0), null);
}
// §13.2 Table 30: every Lagna lists each of Surya..Shani once, except Chandra for Mesha, Tula and Makara.
TABLE30.forEach((row, L) => {
  const all = [...row[1], ...row[2], ...row[3]].sort();
  eq(`Table 30 rasi ${L}`, all, [0, 1, 2, 3, 4, 5, 6].filter((id) => !(id === 1 && [0, 6, 9].includes(L))));
  row[0].forEach((y) => eq(`Table 30 yogakaraka ${L}`, row[1].includes(y), true));
});
eq("Chandra for Mesha, waxing / waning", [functionalNature(0, 1, true), functionalNature(0, 1, false)], ["malefic", "neutral"]);
// §13.4.2: D-7 Lagna Mithuna -> 1st child Shukra (Tula), 2nd Guru (Dhanus); Kataka -> Guru (Meena), Shani (Makara).
eq("§13.4.2 Mithuna children", [relativeHouseSign(2, 5, true), relativeHouseSign(2, 7, true)], [6, 8]);
eq("§13.4.2 Kataka children", [relativeHouseSign(3, 5, true), relativeHouseSign(3, 7, true)], [11, 9]);

const swe = new SwissEph();
await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const prep = (input) => { const c = engine.chart(input); c.found = findYogas(c, tables); c.judged = judgeGrahas(c, tables, { shadbala: shadbala(engine, c)?.grahas }); applyRealStrength(c); return c; };
// Example 45: Rajiv Gandhi (20 August 1944, 07:11, Mumbai). D-3 Lagna Dhanus; the 3rd lord Shani sits exalted in Tula,
// the lagna of the first younger sibling (Sanjay Gandhi).
{
  const c = prep({ date: "1944-08-20", time: "07:11:00", lat: 18.975, lon: 72.8258, tz: 5.5, ayanamsa: "LAHIRI" });
  const y = relativeLagnas(c, tables).find((r) => r.key === "younger1");
  eq("Example 45 D-3 Lagna, 3rd lord, younger sibling's lagna, Shani in it", [y.L, y.lord, y.lagna, y.inLagna.includes(6)], [8, 6, 6, true]);
}
let charts = 0, lines = 0;
for (const r of read("./yoga_reference.json")) {
  const c = prep(r.input);
  try {
    const FA = functionalAnalysis(c, tables);
    lines += functionalReadings(c, tables, FA).length + relativeLagnas(c, tables).length + areaBaadhakas(c, AREAS).length;
    charts++;
  } catch (e) { bad++; console.log(`${r.input.date} ${r.input.time}: ${e.stack}`); }
}
console.log(`Book checks and charts: ${checks} checks, ${charts} charts (${lines} readings). Errors: ${bad}.`);
swe.close();
