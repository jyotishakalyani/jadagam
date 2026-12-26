// Check conditions.js on the real texts: every "If ..." clause of the Bhava lords and Grahas in bhavas readings
// (data/predictions.json), judged for each of the 60 test charts (tools/varga_reference.json).
//   node tools/conditions_check.mjs [report.txt]
// Prints how many clauses are judged and how many stay as written, and checks that the topic view (topics.js)
// gets whole sentences (no reason cut in two). With a file name, writes every clause with a sample conclusion.
// conditions.js is the site's own synthesis of Parashari rules, so there is no PyJHora reference to compare with.
import { readFileSync, writeFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { findYogas } from "../yogas.js?v=76";
import { combustRetro } from "../readings.js?v=76";
import { judgeGrahas, judgeText, BHAVA_KARAKA } from "../conditions.js?v=76";
import { shadbala } from "../shadbala.js?v=76";
import { natalItems, byTopic } from "../topics.js?v=76";
import { topicVerdicts } from "../verdicts.js?v=76";
import { charaKarakas, sthiraKarakas } from "../karakas.js?v=76";
import { vargaReadings } from "../vargaread.js?v=76";
import { periodOutlook } from "../readings.js?v=76";
import { applyRealStrength, grahaStrength, realStrength } from "../strength.js?v=76";
import { subathuvam } from "../subathuvam.js?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json"), texts = read("../data/predictions.json"), G = texts.general;
const engine = new Engine(swe, tables, texts);
const sfx = (h) => h + (h === 1 ? "st" : h === 2 ? "nd" : h === 3 ? "rd" : "th");
const seen = new Map(), verdicts = { strong: 0, moderate: 0, weak: 0 };
let realErr = 0, realN = 0;
let afflicted = 0, grahas = 0, broken = [], errors = 0, vErr = 0; const bands = {};
for (const ref of read("./varga_reference.json")) {
  const c = engine.chart(ref.input); c.found = findYogas(c, tables); c.combustRetro = combustRetro(c);
  const J = (c.judged = judgeGrahas(c, tables, { shadbala: shadbala(engine, c)?.grahas })); applyRealStrength(c);
  // The verdicts per topic (verdicts.js) on the area readings.
  try {
    c.outlook = periodOutlook(c, engine); c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, tables);
    c.areas = vargaReadings(c, tables);
    for (const [, v] of topicVerdicts(c, tables)) { bands[v.band] = (bands[v.band] || 0) + 1; if (!v.text || v.remedies.some((r) => /undefined|NaN/.test(r))) vErr++; }
  } catch (err) { vErr++; console.log("VERDICT ERROR", err.message); }
  J.forEach((g) => { verdicts[g.verdict]++; grahas++; if (g.afflicted) afflicted++; });
  // Real strength (strength.js): starts from the book score, adds the listed points, stays in 0..100; the nodes are
  // never afflicted by each other.
  const B = grahaStrength(c);
  for (const r of realStrength(B, J, undefined, subathuvam(c))) {
    const b = B[r.id], sum = Math.max(0, Math.min(100, r.start + r.adds.reduce((a, d) => a + d.points, 0)));
    if ((b.covered && r.start !== b.score) || r.score !== sum || r.score < 0 || r.score > 100
      || (r.id > 6 && r.adds.some((d) => /afflicted by .*(Rahu|Ketu)/.test(d.label) && d.label.includes(r.id === 7 ? "Ketu" : "Rahu"))))
      { realErr++; console.log("REAL STRENGTH", ref.input.date, r.id, JSON.stringify(r)); }
    realN++;
  }
  const lordOf = (h) => tables.house_owners[(c.lagna.sign + h - 1) % 12];
  const log = (cl, r) => {
    const e = seen.get(cl) || { kept: 0, dropped: 0, ex: "" };
    if (r) { if (r.keep) { e.kept++; e.ex = r.text; } else e.dropped++; }
    seen.set(cl, e);
  };
  const run = (t, ctx) => { try { judgeText(t, { chart: c, tables, J, ...ctx, log }); } catch (err) { errors++; console.log("ERROR", err.message, t.slice(0, 80)); } };
  // Every text, judged for this chart's grahas (the placement words then hold only where the chart has them).
  for (let h = 1; h <= 12; h++) for (let w = 1; w <= 12; w++) {
    const lord = lordOf(h);
    run(G.lord_of_a_house_joining_lord_of_another_house[h][w - 1], { subject: lord, subjectWho: `the ${sfx(h)} lord ${c.planets[lord].name}`, other: lordOf(w), karaka: BHAVA_KARAKA[h], h });
  }
  for (let h = 1; h <= 12; h++) G.planets_in_houses[h].forEach((t, i) => run(t, { subject: i, subjectWho: c.planets[i].name, karaka: BHAVA_KARAKA[h], house: h }));
  // The topic view of this chart: brackets must stay balanced in every sentence that carries a reason.
  for (const [, list] of byTopic(natalItems(c, tables))) for (const e of list) {
    const o = (e.text.match(/\(/g) || []).length, k = (e.text.match(/\)/g) || []).length;
    if (o !== k && / (?:is|are) (?:weak|strong|afflicted|in H\d)/.test(e.text)) broken.push(e.text.slice(0, 120));
  }
}
const cond = [...seen].filter(([cl]) => /\b(if|when|unless)\b/i.test(cl));
const judged = cond.filter(([, e]) => e.kept || e.dropped);
console.log(`Grahas judged: ${grahas} (strong ${verdicts.strong}, moderate ${verdicts.moderate}, weak ${verdicts.weak}; afflicted ${afflicted}).`);
console.log(`Conditional clauses: ${cond.length}. Judged: ${judged.length}. Left as written: ${cond.length - judged.length}. Errors: ${errors}. Broken topic sentences: ${broken.length}.`);
console.log(`Real strength: ${realN} grahas, errors: ${realErr}.`);
console.log(`Topic verdicts: ${JSON.stringify(bands)}. Verdict errors: ${vErr + realErr}.`);
broken.slice(0, 5).forEach((b) => console.log("  broken:", b));
if (process.argv[2]) writeFileSync(process.argv[2], cond.map(([cl, e]) => `${cl}\n  [kept ${e.kept}, dropped ${e.dropped}]${e.ex ? " -> " + e.ex : ""}`).join("\n"));
swe.close();
