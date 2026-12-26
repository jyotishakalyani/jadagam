// The Real strength with subathuvam's grades (+16 ... -21) in place of +4 for each benefic, -4 for each malefic and -5 for severe
// affliction; the dasa lords get NO tone of their own from the grade. Written, with the condition below, BEFORE it was run.
// The purpose is to follow Aditya Guruji's order, exceptions and degrees instead of a plain count; this checks that the
// predictions, which read the Real strength, do not get worse. SWITCH ON only if all three hold on tools/life_events.json:
//   1. all 27 lives: AUC of the Vimsottari score not more than 0.01 below today's;
//   2. the 15 unseen lives: the same; 3. all 27: right minus wrong calls not more than 5 lower.
// Better by 0.02 or more on (1) would count as an improvement of the predictions; anything between is "no difference shown".
// Result: met here (0.547 -> 0.541), but FAILED on 1351 new lives (tools/subathuvam_broad.mjs), so it stays off.
// Since 26 Dec 2026 the strength takes the light as x8, at most +/-16, with no top limit; the results above are of the first form,
// the grades' +16 ... -21 with limits of 35% and 60%. The new form: 0.544 -> 0.545, condition met, no difference shown; it is on by the user's choice.
//   node tools/subathuvam_strength.mjs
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
import { periodTone } from "../periods.js?v=76";
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8")), tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json")), data = read("./life_events.json"), rows = [], KS = ["old", "new"];
const mk = (input) => { const c = engine.chart(input); c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
  const B = grahaStrength(c); return { c, real: { old: realStrength(B, c.judged), new: realStrength(B, c.judged, undefined, subathuvam(c)) } }; };
for (const [set, people] of [["seen", data.people], ["unseen", data.unseen.people]]) for (const p of people) {
  const { c, real } = mk(p.input), lv = longevity(c, tables), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp;
  for (const e of p.events) { const r = { who: p.name, set, good: e.tone === "good" }; for (const k of KS) { c.real = Object.fromEntries(real[k].map((x) => [x.id, x]));
    const v = vimsottariReading(c, tables, c.dasha, swe.julday(...e.date.split("-").map(Number), 12), lv); if (!v) continue; const a = v.maha.lord, b = v.bhukti.lord, q = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]];
    if (a !== b) q.push([(R[a][b] + R[b][a] - 4) / 4, 0.4]); r[k] = q.reduce((x, [s, w]) => x + s * w, 0) / q.reduce((x, [, w]) => x + w, 0); } if (r.old !== undefined) rows.push(r); } }
const auc = (rs, k) => { let w = 0, n = 0; for (const a of rs) if (a.good) for (const b of rs) if (!b.good && a.who === b.who) { n++; w += a[k] > b[k] ? 1 : a[k] === b[k] ? 0.5 : 0; } return w / n; };
const calls = (rs, k) => { let r = 0, w = 0; for (const x of rs) { const t = periodTone(x[k]); if (t !== "mixed") (t === "good") === x.good ? r++ : w++; } return [r, w, rs.length - r - w]; }, out = {};
for (const [nm, f] of [["all 27", () => 1], ["seen", (r) => r.set === "seen"], ["unseen", (r) => r.set === "unseen"], ["Sri Aurobindo", (r) => r.who === "Sri Aurobindo"], ["Gandhi", (r) => r.who === "Mohandas Gandhi"]]) { const rs = rows.filter(f);
  out[nm] = KS.map((k) => ({ a: auc(rs, k), c: calls(rs, k) })); console.log(nm, KS.map((k, i) => `${k}: AUC ${out[nm][i].a.toFixed(3)}, right/wrong/mixed ${out[nm][i].c.join("/")}`).join(" | ")); }
const [A, U] = [out["all 27"], out.unseen], t = [A[1].a >= A[0].a - 0.01, U[1].a >= U[0].a - 0.01, A[1].c[0] - A[1].c[1] >= A[0].c[0] - A[0].c[1] - 5];
console.log(t.join(" "), t.every(Boolean) ? "=> SWITCH ON" : "=> KEEP OFF", A[1].a >= A[0].a + 0.02 ? "(improvement)" : "(no difference shown)");
const V = { old: {}, new: {} }, diff = []; let n = 0, moved = 0;
for (const r of read("./yoga_reference.json")) { const { real } = mk(r.input); real.old.forEach((o, i) => { const w = real.new[i]; n++; V.old[o.verdict] = (V.old[o.verdict] || 0) + 1; V.new[w.verdict] = (V.new[w.verdict] || 0) + 1; diff.push(w.score - o.score); if (o.verdict !== w.verdict) moved++; if (!Number.isFinite(w.score)) console.log("BAD"); }); }
console.log(`60 test charts, ${n} grahas: today ${JSON.stringify(V.old)}, new ${JSON.stringify(V.new)}; verdict changes ${moved}; mean change ${(diff.reduce((a, b) => a + b, 0) / n).toFixed(1)}, from ${Math.min(...diff)} to ${Math.max(...diff)}`);
swe.close?.();
