// Checks jaimini.js: K.N. Rao's Chara dasa order and lengths against hand-worked cases, the India 1947 chart worked by
// hand, and the whole section over the 60 test charts (tools/yoga_reference.json) with both karaka methods.
// PyJHora is not used: nothing here is compared with it.
//   node tools/jaimini_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { findYogas } from "../yogas.js?v=76";
import { judgeGrahas } from "../conditions.js?v=76";
import { applyRealStrength } from "../strength.js?v=76";
import { shadbala } from "../shadbala.js?v=76";
import { jaimini, charaYears, JAREAS } from "../jaimini.js?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), S = tables.house_strengths_of_planets, OWN = tables.house_owners;
let checks = 0, bad = 0;
const eq = (what, got, want) => { checks++; if (JSON.stringify(got) !== JSON.stringify(want)) { bad++; console.log(`${what}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); } };
const swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const prep = (input) => { const c = engine.chart(input); c.found = findYogas(c, tables); c.judged = judgeGrahas(c, tables, { shadbala: shadbala(engine, c)?.grahas }); applyRealStrength(c); return c; };

// India, 15 August 1947: Lagna Vrishabha; Surya, Chandra, Budha, Shukra, Shani in Kataka, Mangal in Mithuna, Guru in
// Tula, Rahu in Vrishabha, Ketu in Vrischika. The 9th from the Lagna, Makara, is even-footed: backward.
{
  const c = prep({ date: "1947-08-15", time: "00:00:00", lat: 28.6139, lon: 77.209, tz: 5.5, ayanamsa: "LAHIRI" }), J = jaimini(c, tables, engine);
  eq("India: dasa order", J.cd.mahas.slice(0, 12).map((m) => m.rasi), [1, 0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
  // Vrishabha to Shukra 2; Mesha to Mangal 2; Meena back to Guru 5; Kumbha back to Shani in Kataka 7 (five grahas there, two with
  // Rahu's rasi at most); Makara back to Shani 6; Dhanus on to Guru 10; Vrischika holds Ketu, so on to Mangal 7; Tula on to
  // Shukra 9; Kanya back to Budha 2; Simha back to Surya 1; Kataka holds Chandra 12; Mithuna on to Budha 1.
  eq("India: dasa years", J.cd.mahas.slice(0, 12).map((m) => m.years), [2, 2, 5, 7, 6, 10, 7, 9, 2, 1, 12, 1]);
  eq("India: antardasas of the first dasa", J.cd.mahas[0].antars.map((a) => a.rasi), [0, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]);
  eq("India: karakas", J.order, [0, 4, 7, 5, 6, 3, 2, 1]); // 27.98 Su, 25.87 Gu, 24.27 Ra, 22.57 Sk, 20.47 Sa, 13.69 Bu, 7.46 Ma, 3.98 Ch
  eq("India: Karakamsa (Surya 27°59′ Kataka, 9th navamsa)", J.KA, 11);
}
// Co-lords: both in the rasi 12; one in it, count to the other.
eq("Vrischika, both lords in it", charaYears([0, 0, 7, 0, 0, 0, 0, 1, 7], S, OWN, 7).years, 12);
eq("Vrischika, Ketu in it, Mangal in Makara", charaYears([0, 0, 9, 0, 0, 0, 0, 1, 7], S, OWN, 7), { lord: 2, years: 2 });
eq("Kumbha, Shani in it, Rahu in Tula", charaYears([0, 0, 0, 0, 0, 0, 10, 6, 0], S, OWN, 10), { lord: 7, years: 4 });

let charts = 0, lines = 0; const tones = {};
for (const r of read("./yoga_reference.json")) {
  const c = prep(r.input);
  for (const method of [1, 2]) {
    try {
      const J = jaimini(c, tables, engine, { method });
      const text = JSON.stringify([J.items, J.padas, J.yogas, J.reads, J.karakas.map(J.how)]);
      if (/undefined|NaN|\[object/.test(text)) throw new Error("a broken text: " + text.match(/.{80}(undefined|NaN|\[object).{20}/)?.[0]);
      if (/ {2}|\.\.|: \./.test(J.items.map((x) => x.text).join("\n"))) throw new Error("bad punctuation: " + J.items.find((x) => / {2}|\.\.|: \./.test(x.text)).text);
      if (J.items.some((x) => !JAREAS.includes(x.area))) throw new Error("an unknown area");
      if (J.cd.mahas.some((m) => m.years < 1 || m.years > 12 || m.antars.length !== 12 || Math.abs(m.antars[11].end - m.end) > 1e-6)) throw new Error("a bad dasa");
      if (J.now.t >= c.jd && J.now.t < c.jd + 120 * 365 && !J.now.antar) throw new Error("no running dasa");
      J.items.forEach((x) => (tones[x.tone] = (tones[x.tone] || 0) + 1));
      [...J.karakas, ...J.padas, ...J.reads].forEach((x) => (tones["scored " + x.tone] = (tones["scored " + x.tone] || 0) + 1));
      lines += J.items.length; charts++;
    } catch (e) { bad++; console.log(`${r.input.date} ${r.input.time} method ${method}: ${e.stack.split("\n").slice(0, 3).join(" ")}`); }
  }
}
console.log(tones);
console.log(`Hand-worked checks: ${checks}; charts read: ${charts} (${lines} readings). Errors: ${bad}.`);
swe.close?.();
process.exitCode = bad ? 1 : 0;
