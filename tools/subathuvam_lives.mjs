// Do the predictions fit known lives better with subathuvam.js than without? Written, with this pass mark, BEFORE it was run.
// Lives: tools/life_events.json, the 12 "seen" and 15 "unseen" lives, each event called good or hard beforehand.
// Measure: the Vimsottari period score (as the page works it out, without transits) at each event; AUC = the chance that a
// good event scores above a hard one of the same life (0.5 = a coin). Old = live rules; new = the grade's points in Real
// strength and its tone (weight 1) in the dasa lords.
// PASS needs all three:
//   1. all 27 lives together: new AUC at least 0.02 above old;
//   2. the 15 unseen lives alone: new AUC not more than 0.02 below old;
//   3. all 27 together: (right - wrong) calls not lower than old.
// First run (25 Dec 2026): AUC 0.547 -> 0.561, unseen 0.541 -> 0.558, right-wrong 22 -> 24: FAIL on point 1. Afterwards one rule was
// corrected from E-004 (an enemy's rasi alone is no harm), so later runs are no longer a clean test.
// Second version (his order for Shani, status judged first, 15° = clear): the rules were changed from his articles, not from these
// lives, but the lives had been seen, so a pass here would need new lives to confirm it.
// Its result (25 Dec 2026): AUC 0.547 -> 0.557, unseen 0.541 -> 0.551, right-wrong 22 -> 14: FAIL on points 1 and 3.
// Third version (a subathuva Surya, Mangal or Shani passes on some light; parivartana with any benefic counts):
// AUC 0.547 -> 0.544, unseen 0.541 -> 0.550, right-wrong 22 -> 19: FAIL on points 1 and 3.
// Fourth version (Chandra malefic from Krishna shashthi, growing with the tithi; Budha malefic when with a malefic):
// AUC 0.547 -> 0.558, unseen 0.541 -> 0.567, right-wrong 22 -> 19: FAIL on points 1 and 3.
//   node tools/subathuvam_lives.mjs person "Name"   prints one life event by event
// Also printed, not part of the pass: a bootstrap over lives, and each half.
//   node tools/subathuvam_lives.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=74";
import { findYogas } from "../yogas.js?v=74";
import { judgeGrahas } from "../conditions.js?v=74";
import { shadbala } from "../shadbala.js?v=74";
import { grahaStrength, realStrength } from "../strength.js?v=74";
import { subathuvam } from "../subathuvam.js?v=74";
import { functionalAnalysis } from "../functional.js?v=74";
import { relations } from "../pvr.js?v=74";
import { longevity } from "../longevity.js?v=74";
import { vimsottariReading } from "../dasas.js?v=74";
import { periodTone } from "../periods.js?v=74";
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const data = read("./life_events.json"), rows = [], cnt = {};
for (const [set, people] of [["seen", data.people], ["unseen", data.unseen.people]]) people.forEach((p, i) => {
  const c = engine.chart(p.input); c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c);
  c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
  const lv = longevity(c, tables), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp, light = subathuvam(c);
  light.forEach((l) => (cnt[l.label] = (cnt[l.label] || 0) + 1));
  const reals = { old: realStrength(grahaStrength(c), c.judged), new: realStrength(grahaStrength(c), c.judged, undefined, light) };
  for (const e of p.events) {
    const [y, m, d] = e.date.split("-").map(Number), r = { who: set + i, name: p.name, set, good: e.tone === "good", ev: e };
    for (const k of ["old", "new"]) {
      c.lightTone = k === "new"; c.real = Object.fromEntries(reals[k].map((x) => [x.id, x]));
      const v = vimsottariReading(c, tables, c.dasha, swe.julday(y, m, d, 12), lv); if (!v) continue;
      const a = v.maha.lord, b = v.bhukti.lord, parts = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]]; if (a !== b) parts.push([(R[a][b] + R[b][a] - 4) / 4, 0.4]);
      r.lords = [a, b]; r.read ??= {}; r.read[k] = [c.real[a].score, c.real[b].score]; r.light = light; r[k] = parts.reduce((x, [q, w]) => x + q * w, 0) / parts.reduce((x, [, w]) => x + w, 0);
    }
    if (r.old !== undefined) rows.push(r);
  }
});
if (process.argv[2] === "person") {
  const N = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"], rs = rows.filter((r) => r.name === process.argv[3]);
  rs[0].light.forEach((l) => console.log(`${N[l.id]}: ${l.label} ${l.net.toFixed(2)} ${l.sookshma ? "[sookshma: " + l.sookshma + "]" : ""} | for: ${l.help.map((h) => h.text).join("; ")} | against: ${l.harm.map((h) => h.text).join("; ")}`));
  rs.forEach((r) => console.log(`${r.ev.date} | ${r.ev.what} | ${r.ev.tone} | ${N[r.lords[0]]}-${N[r.lords[1]]} (${r.light[r.lords[0]].label}, ${r.light[r.lords[1]].label}) | ${periodTone(r.old)} ${r.old.toFixed(2)} | ${periodTone(r.new)} ${r.new.toFixed(2)}`));
}
const pairs = (rs, k) => { let w = 0, n = 0; for (const a of rs) if (a.good) for (const b of rs) if (!b.good && a.who === b.who) { n++; w += a[k] > b[k] ? 1 : a[k] === b[k] ? 0.5 : 0; } return [w, n]; };
const auc = (rs, k) => { const [w, n] = pairs(rs, k); return w / n; };
const calls = (rs, k) => { let r = 0, w = 0; rs.forEach((x) => { const t = periodTone(x[k]); if (t === "mixed") return; (t === "good") === x.good ? r++ : w++; }); return { right: r, wrong: w, mixed: rs.length - r - w }; };
if (process.argv[2] === "person") { const rs = rows.filter((r) => r.name === process.argv[3]); for (const k of ["old", "new"]) console.log(k, "AUC", auc(rs, k).toFixed(3), JSON.stringify(calls(rs, k))); process.exit(0); }
const res = {};
for (const [nm, rs] of [["all 27", rows], ["12 seen", rows.filter((r) => r.set === "seen")], ["15 unseen", rows.filter((r) => r.set === "unseen")]]) {
  res[nm] = {}; for (const k of ["old", "new"]) { const c = calls(rs, k); res[nm][k] = { auc: auc(rs, k), ...c }; console.log(`${nm.padEnd(10)} ${k}: AUC ${auc(rs, k).toFixed(3)}; right ${c.right}, wrong ${c.wrong}, mixed ${c.mixed} of ${rs.length}`); }
}
const who = [...new Set(rows.map((r) => r.who))], P = who.map((w) => { const rs = rows.filter((r) => r.who === w); return [pairs(rs, "old"), pairs(rs, "new"), rs[0].name]; });
let s = 11; const rnd = () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, diffs = [];
for (let i = 0; i < 4000; i++) { let o = 0, w = 0, n = 0; for (let j = 0; j < P.length; j++) { const x = P[Math.floor(rnd() * P.length)]; o += x[0][0]; w += x[1][0]; n += x[0][1]; } diffs.push((w - o) / n); }
diffs.sort((a, b) => a - b); console.log(`new minus old, bootstrap over lives: 95% from ${diffs[100].toFixed(3)} to ${diffs[3899].toFixed(3)}`);
console.log("lives better / same / worse:", P.filter((x) => x[1][0] > x[0][0]).length, P.filter((x) => x[1][0] === x[0][0]).length, P.filter((x) => x[1][0] < x[0][0]).length);
console.log("grades:", JSON.stringify(cnt));
const A = res["all 27"], U = res["15 unseen"], t = [A.new.auc >= A.old.auc + 0.02, U.new.auc >= U.old.auc - 0.02, A.new.right - A.new.wrong >= A.old.right - A.old.wrong];
console.log(`1 ${t[0]}  2 ${t[1]}  3 ${t[2]}  => ${t.every(Boolean) ? "PASS" : "FAIL"}`);
if (process.argv[2] === "list") rows.filter((r) => periodTone(r.old) !== periodTone(r.new)).forEach((r) => console.log(`${r.name} ${r.ev.date} ${r.ev.tone} "${r.ev.what}": ${periodTone(r.old)} -> ${periodTone(r.new)}`));
