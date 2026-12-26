// Checks periods.js: how the 81 mahadasa-bhukti texts are sorted into good and hard results (hand-worked cases), and the
// strength-weighed reading of the Vimsottari periods over the 60 test charts (tools/yoga_reference.json). Prints the share
// of each tone, from which PERIOD_CUT is set, and the dasa lords' tones with and without the Real strength.
//   node tools/period_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { findYogas } from "../yogas.js?v=76";
import { judgeGrahas } from "../conditions.js?v=76";
import { shadbala } from "../shadbala.js?v=76";
import { grahaStrength, realStrength } from "../strength.js?v=76";
import { subathuvam } from "../subathuvam.js?v=76";
import { functionalAnalysis } from "../functional.js?v=76";
import { relations } from "../pvr.js?v=76";
import { longevity } from "../longevity.js?v=76";
import { vimsottariReading } from "../dasas.js?v=76";
import { splitResults, periodReading } from "../periods.js?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), texts = read("../data/predictions.json");
let checks = 0, bad = 0;
const ok = (what, cond) => { checks++; if (!cond) { bad++; console.log("FAILED: " + what); } };
// [maha, bhukti, kind, result]
[[2, 1, "hard", "loss of wealth"], [2, 1, "other", "change of residence"], [2, 1, "hard", "fretting and litigation"], [2, 2, "good", "freedom from illness"],
  [2, 2, "good", "end the unfortunate period"], [2, 2, "hard", "enemies"], [1, 8, "good", "decadence of enemies"], [8, 5, "hard", "loss of property, fame and honour"],
  [3, 5, "good", "disappearance of all dangers"], [3, 5, "hard", "royal disfavour"], [5, 1, "hard", "troubles with wife, children, land, family"], [1, 4, "hard", "no peace of mind"],
  [4, 4, "good", "peace of mind"], [6, 3, "good", "victory over enemies"], [0, 4, "good", "success through obstacles"], [7, 3, "hard", "in the latter 12 months enemies increase through his own action"],
  [3, 2, "good", "if not married betrothal in this period"], [7, 1, "good", "total disappearance of enemies and sickness"], [7, 1, "hard", "increase of enemies"]].forEach(([m, b, kind, r]) =>
  ok(`${m}-${b}: "${r}" is ${kind}`, splitResults(texts.dasha[m].bhuktis[b])[kind].includes(r)));
ok("Surya not afflicted: no danger to father", !JSON.stringify(splitResults(texts.dasha[0].bhuktis[0])).includes("father"));
ok("Surya afflicted: danger to father", splitResults(texts.dasha[0].bhuktis[0], true).hard.includes("danger to father"));
let n = 0, other = 0;
for (const m in texts.dasha) texts.dasha[m].bhuktis.forEach((t, i) => { const s = splitResults(t, true); ok(`${m}-${i} has results`, s.good.length + s.hard.length > 1);
  ok(`${m}-${i} is clean`, !/afflicted|\bif the\b|\s{2}|^\s|undefined/.test([...s.good, ...s.hard, ...s.other].join("|"))); n += s.good.length + s.hard.length + s.other.length; other += s.other.length; });
console.log(`81 texts: ${n} results, ${other} of them neutral.`);

const swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, texts), share = (o) => { const s = Object.values(o).reduce((a, b) => a + b, 0); return Object.entries(o).sort().map(([k, v]) => `${k} ${Math.round(100 * v / s)}%`).join(", "); };
const scores = [], T = { period: {}, "lords, Real strength": {}, "lords, before": {}, strength: {}, "testing without a testing lord": {} }, inc = (o, k) => (o[k] = (o[k] || 0) + 1);
for (const r of read("./yoga_reference.json")) {
  const c = engine.chart(r.input);
  c.found = findYogas(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas }); c.fa = functionalAnalysis(c, tables);
  const real = Object.fromEntries(realStrength(grahaStrength(c), c.judged, undefined, subathuvam(c)).map((x) => [x.id, x])), lv = longevity(c, tables);
  const R = relations(c.planets.map((p) => p.sign), tables.planet_relations).comp;
  c.dasha.mahas.forEach((m, i) => m.bhuktis.forEach((b, j) => {
    if (b.end < c.jd || b.start > c.jd + 80 * 365.25 || (i + j) % 2) return; // every other bhukti up to 80 years
    const start = Math.max(b.start, c.jd), mid = (start + b.end) / 2;
    delete c.real; const V0 = vimsottariReading(c, tables, c.dasha, mid, lv);
    c.real = real;
    const x = periodReading(c, tables, { lords: [m.lord, b.lord], start, end: b.end, text: texts.dasha[m.lord].bhuktis[b.index] }, { rel: m.lord === b.lord ? 4 : R[m.lord][b.lord] + R[b.lord][m.lord], lv });
    ok(`${r.input.date} ${m.name}-${b.name} reads`, x && !/undefined|NaN/.test(JSON.stringify(x)) && x.S >= 0 && x.S <= 100);
    if (!x) return;
    [V0.maha.read, V0.bhukti.read].forEach((y) => inc(T["lords, before"], y.tone)); [x.maha, x.bhukti].forEach((y) => inc(T["lords, Real strength"], y.tone));
    // The period must not contradict its own lords.
    if (x.tone === "hard") ok(`${r.input.date} ${m.name}-${b.name}: testing, though both lords read supportive`, !(x.maha.tone === "good" && x.bhukti.tone === "good"));
    if (x.tone === "good") ok(`${r.input.date} ${m.name}-${b.name}: supportive, though a lord reads testing and none supportive`, [x.maha.tone, x.bhukti.tone].includes("good") || ![x.maha.tone, x.bhukti.tone].includes("hard"));
    ok("strong lords never bring the hard results alone", !(x.word === "strong" && x.lean === "hard"));
    if (x.tone === "hard" && ![x.maha.tone, x.bhukti.tone].includes("hard")) inc(T["testing without a testing lord"], [x.maha.tone, x.bhukti.tone].sort().join("+"));
    inc(T.period, x.tone); inc(T.strength, x.word); scores.push(x.score);
  }));
}
scores.sort((a, b) => a - b);
const q = (p) => scores[Math.floor(p * scores.length)].toFixed(2);
Object.entries(T).forEach(([k, o]) => console.log(`${k}: ${share(o)}`));
console.log(`Period score quartiles: ${q(0.25)}, ${q(0.5)}, ${q(0.75)}`);
console.log(`Checks: ${checks}; periods read: ${scores.length}. Errors: ${bad}.`);
swe.close?.();
process.exitCode = bad ? 1 : 0;
