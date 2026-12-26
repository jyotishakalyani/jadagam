// Do the dasa tones fit real lives? Reads tools/life_events.json (12 public lives, events called good or hard before any
// tone was looked at) and compares each dasa system's score at the date, with and without the Real strength. For every
// system: right (good event in a supportive period, hard event in a testing one), wrong (the reverse), mixed; and AUC, the
// chance that a good event scores above a hard one of the same life (0.5 = no better than a coin). p is the share of
// 5000 random shufflings of the labels within each life that do at least as well; neighbouring events share periods, so the
// true p is somewhat larger. This measures; it sets no weights and is not a pass/fail check.
//   node tools/event_tones.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { findYogas } from "../yogas.js?v=76";
import { judgeGrahas } from "../conditions.js?v=76";
import { shadbala } from "../shadbala.js?v=76";
import { grahaStrength, realStrength } from "../strength.js?v=76";
import { subathuvam } from "../subathuvam.js?v=76";
import { functionalAnalysis } from "../functional.js?v=76";
import { charaKarakas, sthiraKarakas } from "../karakas.js?v=76";
import { relations } from "../pvr.js?v=76";
import { dasaAnalysis, narayanaReading, vimsottariReading } from "../dasas.js?v=76";
import { rasiDasaAnalysis, dasaSetAt } from "../rasidasas.js?v=76";
import { PERIOD_CUT } from "../periods.js?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const V = { good: 1, mixed: 0, hard: -1 }, main = (s) => (s >= 1 ? "good" : s <= -0.5 ? "hard" : "mixed"), period = (s) => (s >= PERIOD_CUT[1] ? "good" : s <= PERIOD_CUT[0] ? "hard" : "mixed");
const rows = []; // { who, ev, [system]: { off: [score, tone], on: [...] } }
for (const [who, p] of read("./life_events.json").people.entries()) {
  const c = engine.chart(p.input);
  c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
  c.chara = charaKarakas(c.planets.map((x) => ((x.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, tables);
  const real = Object.fromEntries(realStrength(grahaStrength(c), c.judged, undefined, subathuvam(c)).map((x) => [x.id, x])), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp;
  const evs = p.events.map((e) => ({ who, name: p.name, ev: e, S: {} }));
  for (const mode of ["off", "on"]) {
    c.real = mode === "on" ? real : undefined;
    const ms = Date.UTC(1950, 0, 1), D = dasaAnalysis(c, tables, engine, ms), RD = rasiDasaAnalysis(c, tables, engine, ms, D.lv);
    for (const r of evs) {
      const [y, m, d] = r.ev.date.split("-").map(Number), t = swe.julday(y, m, d, 12), put = (k, s, tone) => ((r.S[k] ??= {})[mode] = [s, tone]);
      const v = vimsottariReading(c, tables, c.dasha, t, D.lv);
      if (v) { const a = v.maha.lord, b = v.bhukti.lord, parts = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]]; if (a !== b) parts.push([(R[a][b] + R[b][a] - 4) / 4, 0.4]);
        const s = parts.reduce((x, [q, w]) => x + q * w, 0) / parts.reduce((x, [, w]) => x + w, 0); put("Vimsottari period", s, period(s)); }
      const n = narayanaReading(c, tables, D.nd, t);
      if (n) { put("Narayana dasa", n.score, n.tone); put("Narayana antardasa", V[n.aTone], n.aTone); }
      const set = dasaSetAt(c, tables, D, RD, t, true), one = (sys, k = sys) => { const x = set.find((q) => q.sys === sys); if (x) put(k, x.score, main(x.score)); };
      ["Ashtottari dasa", "Ashtottari antardasa", "Kendradi dasa", "Sudasa", "Kalachakra dasa", "Drigdasa"].forEach((s) => one(s));
      const w = set.reduce((x, q) => x + q.weight, 0), all = set.reduce((x, q) => x + q.score * q.weight, 0) / w; put("All dasas together", all, main(all));
    }
  }
  rows.push(...evs);
}
swe.close?.();
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const auc = (rs, lab) => { let w = 0, n = 0; // pairs within one life only
  for (let i = 0; i < rs.length; i++) for (let j = 0; j < rs.length; j++) if (rs[i].who === rs[j].who && lab[i] && !lab[j]) { n++; w += rs[i].s > rs[j].s ? 1 : rs[i].s === rs[j].s ? 0.5 : 0; } return w / n; };
const shuffled = (rs, lab) => { const out = lab.slice(), g = {}; rs.forEach((r, i) => (g[r.who] ??= []).push(i));
  Object.values(g).forEach((ix) => { for (let i = ix.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[ix[i]], out[ix[j]]] = [out[ix[j]], out[ix[i]]]; } }); return out; };
console.log(`${rows.length} events of ${new Set(rows.map((r) => r.who)).size} lives: ${rows.filter((r) => r.ev.tone === "good").length} good, ${rows.filter((r) => r.ev.tone === "hard").length} hard.`);
for (const k of Object.keys(rows[0].S)) for (const mode of ["off", "on"]) {
  const rs = rows.filter((r) => r.S[k]?.[mode]).map((r) => ({ who: r.who, s: r.S[k][mode][0], tone: r.S[k][mode][1], ev: r.ev.tone })), lab = rs.map((r) => r.ev === "good");
  const hit = rs.filter((r) => r.tone === r.ev).length, mixed = rs.filter((r) => r.tone === "mixed").length, a = auc(rs, lab), sh = (e) => { const x = rs.filter((r) => r.ev === e); return `${Math.round(100 * x.filter((r) => r.tone === "good").length / x.length)}/${Math.round(100 * x.filter((r) => r.tone === "hard").length / x.length)}`; };
  let ge = 0; for (let i = 0; i < 5000; i++) if (auc(rs, shuffled(rs, lab)) >= a - 1e-9) ge++;
  console.log(`${k.padEnd(21)} ${mode === "on" ? "with strength   " : "without strength"} right ${hit}, wrong ${rs.length - hit - mixed}, mixed ${mixed}; supportive/testing % at good events ${sh("good")}, at hard events ${sh("hard")}; AUC ${a.toFixed(2)}, p ${(ge / 5000).toFixed(2)}`);
}
if (process.argv[2] === "list") rows.forEach((r) => console.log(`${r.name} ${r.ev.date} ${r.ev.tone} ${r.ev.what}: ${Object.entries(r.S).map(([k, v]) => k + " " + v.on?.[1]).join(", ")}`));
