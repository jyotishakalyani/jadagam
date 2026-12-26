// Each event judged by the houses and significations of its dasa lords, with subathuvam. Written, with the pass mark, BEFORE it
// was run. A TEST ONLY: it includes deaths, so nothing here is imported by the page, and no result about death may be shown.
// Rule, after Aditya Guruji (E-008: a dasa lord gives its karakatva first, then its houses; E-002, D-013: a subathuva graha gives
// mainly the good side of a house; E-015: fully in its own mahadasa, partly in a bhukti). The weights are this site's own.
// For the house H of the event's area, each dasa lord with tone t (-1 ... +1, subathuvam.js):
//   link = karaka of the area 0.5, owns H 1, sits in H 0.75, aspects H 0.5 (at most 1.5; 0.25 with no link); result = t x link;
//   for a person (spouse, parent, child, sibling, oneself) it also takes away 0.5 as a maraka (owns or sits in the 2nd or 7th from
//   H) and 0.5 for the 8th or 12th from H; a subathuva graha takes only half of that, a harmful one half as much again.
//   Rahu and Ketu act for the lord of their rasi. Mahadasa lord 1, bhukti lord 0.8.
// Measure (as tools/area_tones.mjs): the score at the event ranked against the same area through the same life; fit = mean
// distance to the right side x 100 (0 = chance), p from random dates.
// PASS, for changing what the page says, needs all three: (1) all 27 lives: fit at least 1 above today's one-tone reading, and
// p < 0.05; (2) the 15 unseen lives: fit not below today's; (3) without the deaths, fit above 0. Deaths are reported apart.
// Result (26 Dec 2026): fit by houses 1.0 (p 0.28) against 3.2 today; unseen 0.5 against 3.7: FAIL on points 1 and 2.
//   node tools/subathuvam_areas.mjs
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
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json")), data = read("./life_events.json");
const LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4], ASP = { 6: [3, 7, 10], 2: [4, 7, 8], 4: [5, 7, 9] };
const AREA = { career: [10, [0, 3, 4, 6]], marriage: [7, [5]], children: [5, [4]], mother: [4, [1]], father: [9, [0]], siblings: [3, [2]], health: [1, [0, 1]] };
const lordScore = (c, light, area, id) => {
  const [h, kar] = AREA[area], H = (c.lagna.sign + h - 1) % 12, P = c.planets, by = id > 6 ? LORD[P[id].sign] : id, t = light[id].tone;
  const at = ((P[id].sign - H + 12) % 12) + 1, owns = LORD.map((l, r) => (l === by ? ((r - H + 12) % 12) + 1 : 0)).filter(Boolean);
  const link = (kar.includes(id) ? 0.5 : 0) + (owns.includes(1) ? 1 : 0) + (at === 1 ? 0.75 : 0) + ((ASP[id] || [7]).some((k) => (P[id].sign + k - 1) % 12 === H) ? 0.5 : 0);
  let s = t * (link ? Math.min(1.5, link) : 0.25);
  if (area !== "career") { const has = (...x) => x.some((n) => at === n || owns.includes(n)), k = t > 0.2 ? 0.5 : t < 0 ? 1.5 : 1; s -= k * ((has(2, 7) ? 0.5 : 0) + (has(8, 12) ? 0.5 : 0)); }
  return s; };
const isDeath = (e) => e.area !== "career" && /\bdies\b|assassinated/.test(e.what);
const rows = [];
for (const [set, people] of [["seen", data.people], ["unseen", data.unseen.people]]) for (const p of people) {
  const c = engine.chart(p.input); c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
  const lv = longevity(c, tables), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp, light = subathuvam(c), B = grahaStrength(c);
  const real = { old: realStrength(B, c.judged), light: realStrength(B, c.judged, undefined, light) }, memo = {};
  const at = (t) => { const m = c.dasha.mahas.find((x) => x.start <= t && t < x.end), b = m?.bhuktis.find((x) => x.start <= t && t < x.end); if (!b) return null;
    return (memo[m.lord + "-" + b.lord] ??= (() => { const o = {};
      for (const k of ["old", "light"]) { c.lightTone = k === "light"; c.real = Object.fromEntries(real[k].map((x) => [x.id, x])); const v = vimsottariReading(c, tables, c.dasha, t, lv), q = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]];
        if (m.lord !== b.lord) q.push([(R[m.lord][b.lord] + R[b.lord][m.lord] - 4) / 4, 0.4]); o[k] = q.reduce((a, [s, w]) => a + s * w, 0) / q.reduce((a, [, w]) => a + w, 0); }
      for (const a in AREA) o[a] = (lordScore(c, light, a, m.lord) + 0.8 * lordScore(c, light, a, b.lord)) / 1.8;
      return o; })()); };
  const jd = (d) => { const [y, m, dd] = d.split("-").map(Number); return swe.julday(y, m, dd, 12); }, end = Math.max(...p.events.map((e) => jd(e.date))), all = [];
  for (let t = c.jd + 1; t <= end; t += 30.44) { const s = at(t); if (s) all.push(s); }
  for (const e of p.events) { const s = at(jd(e.date)); if (s) rows.push({ set, name: p.name, e, s, all }); }
}
let seed = 7; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const fit = (rs, key) => { const side = (r, v) => { const k = key(r); let n = 0; for (const s of r.all) n += s[k] < v ? 1 : s[k] === v ? 0.5 : 0; return (r.e.tone === "good" ? 1 : -1) * (n / r.all.length - 0.5); };
  const f = rs.reduce((a, r) => a + side(r, r.s[key(r)]), 0) / rs.length, pre = rs.map((r) => { const m = new Map(); return r.all.map((s) => { const v = s[key(r)]; if (!m.has(v)) m.set(v, side(r, v)); return m.get(v); }); });
  let ge = 0; for (let i = 0; i < 3000; i++) { let a = 0; for (const q of pre) a += q[Math.floor(rnd() * q.length)]; if (a / rs.length >= f) ge++; } return { f: 100 * f, p: ge / 3000 }; };
const K = { "today, one tone": () => "old", "subathuvam, one tone": () => "light", "subathuvam by houses": (r) => r.e.area }, out = {};
for (const [nm, f] of [["all 27", () => true], ["unseen", (r) => r.set === "unseen"], ["without deaths", (r) => !isDeath(r.e)], ["deaths only", (r) => isDeath(r.e)], ["own death", (r) => isDeath(r.e) && r.e.area === "health"], ["family deaths", (r) => isDeath(r.e) && r.e.area !== "health"],
  ["Sri Aurobindo", (r) => r.name === "Sri Aurobindo"], ["Gandhi", (r) => r.name === "Mohandas Gandhi"], ...Object.keys(AREA).map((a) => ["area " + a, (r) => r.e.area === a])]) {
  const rs = rows.filter(f); out[nm] = Object.fromEntries(Object.entries(K).map(([k, g]) => [k, fit(rs, g)]));
  console.log(`${nm.padEnd(15)} ${String(rs.length).padStart(3)}  ` + Object.entries(out[nm]).map(([k, x]) => `${k}: ${x.f.toFixed(1)} (p ${x.p.toFixed(2)})`).join(" | ")); }
const H = "subathuvam by houses", O = "today, one tone", t = [out["all 27"][H].f >= out["all 27"][O].f + 1 && out["all 27"][H].p < 0.05, out.unseen[H].f >= out.unseen[O].f, out["without deaths"][H].f > 0];
console.log(`1 ${t[0]}  2 ${t[1]}  3 ${t[2]}  => ${t.every(Boolean) ? "PASS" : "FAIL"}`);
swe.close?.();
