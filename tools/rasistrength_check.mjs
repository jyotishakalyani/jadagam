// Checks how the Real strength of a rasi's lord and grahas enters the rasi dasas (dasas.js, rasidasas.js), over the 60 test
// charts: every dasa is read with and without it. Narayana dasa takes it fully; Kendradi dasa, Sudasa, Kalachakra dasa and
// the varga Narayana dasas a little; Drigdasa not at all; the Shoola dasas may only become more careful, never milder;
// no date changes. Prints the share of each tone before and after.
//   node tools/rasistrength_check.mjs        all 60 charts, about a minute
//   node tools/rasistrength_check.mjs 1/4    the first of four parts, to run side by side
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
import { dasaAnalysis, narayanaReading, rasiStrength } from "../dasas.js?v=76";
import { rasiDasaAnalysis, dasaSetAt } from "../rasidasas.js?v=76";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, bad = 0;
const ok = (what, cond) => { checks++; if (!cond) { bad++; if (bad < 20) console.log("FAILED: " + what); } };
const T = {}, inc = (name, a, b) => { const t = (T[name] ??= { before: {}, after: {}, changed: 0, n: 0 }); t.before[a] = (t.before[a] || 0) + 1; t.after[b] = (t.after[b] || 0) + 1; t.n++; if (a !== b) t.changed++; };
let weakGood = 0, strongHard = 0, heavy = 0, nar = 0;
const [part, parts] = (process.argv[2] || "1/1").split("/").map(Number);
for (const r of read("./yoga_reference.json").filter((_, i) => i % parts === part - 1)) {
  const c = engine.chart(r.input), who = r.input.date;
  c.found = findYogas(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas }); c.fa = functionalAnalysis(c, tables);
  c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, tables);
  const real = Object.fromEntries(realStrength(grahaStrength(c), c.judged, undefined, subathuvam(c)).map((x) => [x.id, x])), ms = Date.parse(who.slice(0, 10) + "T06:00:00Z") + 40 * 365.2425 * 864e5;
  const run = (R) => { c.real = R; const D = dasaAnalysis(c, tables, engine, ms), RD = rasiDasaAnalysis(c, tables, engine, ms, D.lv);
    return { D, RD, nar: D.nd.mahas.map((m) => (m.years ? narayanaReading(c, tables, D.nd, (m.start + m.end) / 2) : null)), set: dasaSetAt(c, tables, D, RD, D.t) }; };
  const A = run(undefined), B = run(real);
  A.nar.forEach((a, i) => { const b = B.nar[i]; if (!a) return; nar++; inc("Narayana", a.tone, b.tone);
    const s = real[b.rules.lord].score; if (b.tone === "good" && s < 45) weakGood++; if (b.tone === "hard" && s >= 70) strongHard++;
    ok(`${who} Narayana dates`, a.maha.start === b.maha.start && a.maha.rasi === b.maha.rasi); ok(`${who} strength text`, !/undefined|NaN/.test(b.strength.text)); });
  // A stronger dasa lagna lord never gives a lower score.
  { const b = B.nar.find(Boolean), l = b.rules.lord, up = { ...real, [l]: { ...real[l], score: Math.min(100, real[l].score + 20) } }; c.real = up;
    ok(`${who} a stronger lord helps`, narayanaReading(c, tables, B.D.nd, (b.maha.start + b.maha.end) / 2).score >= b.score); c.real = real; }
  for (const [name, k] of [["Kendradi", "kd"], ["Sudasa", "su"], ["Kalachakra", "kc"], ["Drig", "dg"]]) A.RD[k].mahas.forEach((a, i) => { const b = B.RD[k].mahas[i];
    inc(name, a.tone, b.tone); ok(`${who} ${name} dates`, a.start === b.start && a.rasi === b.rasi);
    if (name === "Drig") ok(`${who} Drig unchanged`, a.tone === b.tone);
    ok(`${who} ${name}: strength only takes a tone back to mixed`, a.tone === b.tone || b.tone === "mixed"); });
  A.D.areas.forEach((a) => { const b = B.D.areas.find((x) => x.key === a.key); inc("varga Narayana", a.tone, b.tone); ok(`${who} D${a.n} moves a little`, Math.abs(a.score - b.score) <= 0.49); });
  // The Shoola dasas: the same periods marked and spared, the same dates; scores the same or more careful.
  for (const k of ["ns", "sd"]) A.RD.ayur[k].mahas.forEach((a, i) => { const b = B.RD.ayur[k].mahas[i]; ok(`${who} ${k} the same marks`, a.start === b.start && a.why.length === b.why.length && !a.spared === !b.spared && a.inSpan === b.inSpan); if (b.heavy && b.why.length) heavy++; });
  A.set.filter((x) => x.health).forEach((a) => { const b = B.set.find((x) => x.sys === a.sys); ok(`${who} ${a.sys} never milder`, b && b.score <= a.score && b.score >= a.score - 0.21); });
  for (let s = 0; s < 12; s++) { const m = rasiStrength(c, tables, s); ok(`${who} mark in range`, Math.abs(m.mark) <= 1); }
}
const share = (o, n) => ["good", "mixed", "hard"].map((k) => `${k} ${Math.round(100 * (o[k] || 0) / n)}%`).join(", ");
for (const [k, t] of Object.entries(T)) console.log(`${k}: before ${share(t.before, t.n)}; after ${share(t.after, t.n)}; ${Math.round(100 * t.changed / t.n)}% changed (${t.n})`);
console.log(`Narayana, after: supportive with a weak lord ${weakGood}, testing with a strong lord ${strongHard}, of ${nar}. Shoola dasas with a strong maraka or malefic: ${heavy}.`);
console.log(`Checks: ${checks}. Errors: ${bad}.`);
swe.close?.();
if (bad) process.exitCode = 1;
