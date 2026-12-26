// Does judging each area of life on its own (areaperiods.mjs) fit real lives better than one tone for a whole period?
// Reads tools/life_events.json: 12 lives seen while the rule was thought out, and 15 unseen ones written down before it was run.
// For each event: the score of its area in the Vimsottari period at the date, ranked against the same area through the same
// life (0 to 100, one date a month from birth to the last event). A good event should rank above 50, a hard one below; the
// fit is the mean distance to the right side (0 = chance), and p how often random dates do as well. Ranking within one area
// keeps an area whose events are all hard (a death) from scoring by its average alone. Neighbouring events share periods,
// so the true p is somewhat larger. Also checks the rule itself and prints the share of each tone on the 60 test charts.
//   node tools/area_tones.mjs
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
import { PERIOD_CUT } from "../periods.js?v=76";
import { areaPeriod, areaGraha, LIFE_AREAS, areaTone } from "./areaperiods.mjs?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, bad = 0; const ok = (w, c) => { checks++; if (!c) { bad++; console.log("FAILED: " + w); } };
const mk = (input) => { const c = engine.chart(input); c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c);
  c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas }); c.real = Object.fromEntries(realStrength(grahaStrength(c), c.judged, undefined, subathuvam(c)).map((x) => [x.id, x])); return c; };
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

// Hand-worked: Mesha Lagna, Shani in Tula. For career (H10, Makara) Shani owns the 1st and 2nd from it (+1, +0.5) and sits in the 10th (+0.5).
{ const P = Array.from({ length: 9 }, (_, id) => ({ id, name: "g" + id, sign: id === 6 ? 6 : 3, lon: 0 })), c = { lagna: { sign: 0 }, planets: P };
  const nat = { ben: new Set([4, 5]), mal: new Set([6]) }, by = (k) => LIFE_AREAS.find((a) => a.key === k);
  ok("Shani for career", areaGraha(c, by("career"), 6, nat).s === 2);
  ok("Shani for marriage: 4th and 5th from it, a malefic there", areaGraha(c, by("marriage"), 6, nat).s === 0.5 + 1 + 0.5 - 0.5);
  c.real = { 6: { score: 100 } }; ok("full strength gives it fully", areaGraha(c, by("career"), 6, nat).s === 3);
  P[6].sign = 5; const w = (x) => { c.real = { 6: { score: x } }; return areaGraha(c, by("father"), 6, nat).s; }; ok("strength keeps the direction", Math.sign(w(0)) === Math.sign(w(100))); }

const lives = read("./life_events.json");
const measure = (label, people) => {
  const rows = [];
  for (const p of people) {
    const c = mk(p.input), lv = longevity(c, tables), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp, memo = {};
    const jd = (d) => { const [y, m, dd] = d.split("-").map(Number); return swe.julday(y, m, dd, 12); };
    const scores = (t) => { const m = c.dasha.mahas.find((x) => x.start <= t && t < x.end), b = m?.bhuktis.find((x) => x.start <= t && t < x.end); if (!b) return null;
      return (memo[m.lord + "-" + b.lord] ??= (() => { const o = Object.fromEntries(areaPeriod(c, [m.lord, b.lord]).map((a) => [a.key, a.score])), v = vimsottariReading(c, tables, c.dasha, t, lv);
        const parts = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]]; if (m.lord !== b.lord) parts.push([(R[m.lord][b.lord] + R[b.lord][m.lord] - 4) / 4, 0.4]);
        o.whole = parts.reduce((x, [q, w]) => x + q * w, 0) / parts.reduce((x, [, w]) => x + w, 0); return o; })()); };
    const end = Math.max(...p.events.map((e) => jd(e.date))), all = []; for (let t = c.jd + 1; t <= end; t += 30.44) { const s = scores(t); if (s) all.push(s); }
    for (const e of p.events) { const s = scores(jd(e.date)); if (s) rows.push({ e, s, all }); }
  }
  const good = rows.filter((r) => r.e.tone === "good").length;
  console.log(`${label}: ${people.length} lives, ${rows.length} events (${good} good, ${rows.length - good} hard)`);
  const rank = (all, k, v) => { let n = 0; for (const s of all) n += s[k] < v ? 1 : s[k] === v ? 0.5 : 0; return n / all.length; };
  const wt = (s) => (s >= PERIOD_CUT[1] ? "good" : s <= PERIOD_CUT[0] ? "hard" : "mixed");
  for (const [name, key, tone] of [["one tone for the period", () => "whole", wt], ["each area on its own", (r) => r.e.area, areaTone]]) {
    const line = (rs) => { const side = (r, v) => (r.e.tone === "good" ? 1 : -1) * (rank(r.all, key(r), v) - 0.5), fit = rs.reduce((a, r) => a + side(r, r.s[key(r)]), 0) / rs.length;
      const pre = rs.map((r) => r.all.map((s) => side(r, s[key(r)]))); let ge = 0; for (let i = 0; i < 4000; i++) { let a = 0; for (const q of pre) a += q[Math.floor(rnd() * q.length)]; if (a / rs.length >= fit) ge++; }
      const t = rs.map((r) => tone(r.s[key(r)])), hit = rs.filter((r, i) => t[i] === r.e.tone).length, mix = t.filter((x) => x === "mixed").length;
      return `right ${hit}, wrong ${rs.length - hit - mix}, mixed ${mix}; fit ${(100 * fit).toFixed(1)}, p ${(ge / 4000).toFixed(2)}`; };
    console.log(`  ${name}: ${line(rows)}`);
    if (key({ e: {} }) !== "whole") for (const a of [...new Set(rows.map((r) => r.e.area))].sort()) { const rs = rows.filter((r) => r.e.area === a); console.log(`      ${a} (${rs.length}): ${line(rs)}`); }
  }
};
measure("Seen while the rule was made", lives.people);
measure("Unseen", lives.unseen.people);
const T = { good: 0, mixed: 0, hard: 0 }, all = [];
for (const r of read("./yoga_reference.json")) { const c = mk(r.input); for (let m = 0; m < 9; m++) for (let b = 0; b < 9; b++) for (const a of areaPeriod(c, [m, b])) { T[a.tone]++; all.push(a.score); ok("a finite score", Number.isFinite(a.score)); } }
all.sort((a, b) => a - b); const q = (x) => all[Math.floor(all.length * x)].toFixed(2);
console.log(`Tones on the 60 test charts: ${Object.entries(T).map(([k, v]) => `${k} ${Math.round(100 * v / all.length)}%`).join(", ")}; quartiles ${q(0.25)}, ${q(0.5)}, ${q(0.75)}.`);
console.log(`Checks: ${checks}. Errors: ${bad}.`);
swe.close?.(); if (bad) process.exitCode = 1;
