// Tests the predictions against lives that are known (tools/life_charts.json): each topic verdict against what
// happened, the serious/caution flags, and whether the dasa periods running at dated events belong to the right
// grahas. Then rewrites the status table in tools/life_shortcomings.md, so a known shortcoming shows as fixed (or
// back) on every run.
//   node tools/life_check.mjs
// An event "hits" when the mahadasa or bhukti lord at its date is a lord of, or sits in, one of the event's houses,
// or is one of its karakas. Such sets are broad, so each event also shows the chance of a hit by luck
// (1 - (1 - k/9)^2 for k grahas in the set): a hit only counts for much when that chance is low.
import { readFileSync, writeFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { findYogas } from "../yogas.js?v=76";
import { combustRetro, periodOutlook } from "../readings.js?v=76";
import { judgeGrahas } from "../conditions.js?v=76";
import { applyRealStrength } from "../strength.js?v=76";
import { shadbala } from "../shadbala.js?v=76";
import { topicVerdicts } from "../verdicts.js?v=76";
import { charaKarakas, sthiraKarakas, KARAKAS } from "../karakas.js?v=76";
import { vargaReadings } from "../vargaread.js?v=76";
import { argalaOn } from "../argala.js?v=76";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const cat = (v) => (v.band === "mixed" ? (v.lean > 0 ? "mixed+" : v.lean < 0 ? "mixed-" : "mixed") : v.band);
const status = {}; // sh id -> [ok, text]
const note = (sh, ok, text) => { if (!sh) return; const s = status[sh]; status[sh] = s ? [s[0] && ok, s[1] + "; " + text] : [ok, text]; };
let pass = 0, total = 0, hits = 0, events = 0, luck = 0;
const out = [];

for (const L of read("./life_charts.json").charts) {
  const c = engine.chart(L.input);
  c.found = findYogas(c, tables); c.combustRetro = combustRetro(c); c.judged = judgeGrahas(c, tables, { shadbala: shadbala(engine, c)?.grahas }); applyRealStrength(c); c.outlook = periodOutlook(c, engine);
  c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, tables);
  c.areas = vargaReadings(c, tables);
  const V = topicVerdicts(c, tables);
  out.push(`\n=== ${L.name} (Lagna ${["Mesha","Vrishabha","Mithuna","Kataka","Simha","Kanya","Tula","Vrischika","Dhanus","Makara","Kumbha","Meena"][c.lagna.sign]})`);
  for (const [t, e] of Object.entries(L.topics)) {
    const v = V.get(t), got = cat(v), ok = e.cat.includes(got);
    total++; if (ok) pass++;
    out.push(`${ok ? "PASS" : "FAIL"}  ${t}: ${got} (expected ${e.cat.join("/")}) — ${e.why}${e.sh ? ` [${e.sh}]` : ""}`);
    note(e.sh, ok, `${L.name} ${t}: ${got}, expected ${e.cat.join("/")}`);
  }
  for (const [t, e] of Object.entries(L.flags || {})) {
    const v = V.get(t), ok = e.level.includes(v.level);
    total++; if (ok) pass++;
    out.push(`${ok ? "PASS" : "FAIL"}  ${t} flag: ${v.level || "none"} (expected ${e.level.join("/")}) — ${e.why}${e.sh ? ` [${e.sh}]` : ""}`);
    note(e.sh, ok, `${L.name} ${t} flag: ${v.level || "none"}`);
  }
  for (const e of L.argala || []) {
    const A = argalaOn(c.planets[e.graha].sign, c.planets.map((p) => p.sign), c.judged, [e.graha]).filter((a) => !a.obstructed);
    const who = [...new Set(A.flatMap((a) => a.by))], ok = e.has.every((id) => who.includes(id)) && (e.not || []).every((id) => !who.includes(id));
    total++; if (ok) pass++;
    out.push(`${ok ? "PASS" : "FAIL"}  argala on ${NAMES[e.graha]}: ${who.map((id) => NAMES[id]).join(", ") || "none"} — ${e.why}${e.sh ? ` [${e.sh}]` : ""}`);
    note(e.sh, ok, `${L.name} argala on ${NAMES[e.graha]}: ${who.map((id) => NAMES[id]).join(", ") || "none"}`);
  }
  const lordOf = (h) => tables.house_owners[(c.lagna.sign + h - 1) % 12];
  for (const e of L.events) {
    const set = new Set();
    e.houses.forEach((h) => { set.add(lordOf(h)); c.planets.filter((p) => p.house === h).forEach((p) => set.add(p.id)); });
    e.karakas.forEach((k) => set.add(typeof k === "number" ? k : c.chara[KARAKAS.findIndex((x) => x.key === k)]));
    const m = c.dasha.mahas.find((x) => x.start_date <= e.date && e.date < x.end_date);
    const b = m?.bhuktis.findLast((x) => x.start_date <= e.date);
    const ok = !!m && (set.has(m.lord) || set.has(b?.lord));
    const chance = 1 - (1 - set.size / 9) ** 2;
    events++; if (ok) hits++; luck += chance;
    out.push(`${ok ? "HIT " : "MISS"}  ${e.date} ${e.what}: ${m?.name}–${b?.name}; grahas for it: ${[...set].map((id) => NAMES[id]).join(", ")} (chance by luck ${Math.round(chance * 100)}%)${e.sh ? ` [${e.sh}]` : ""}`);
    note(e.sh, ok, `${L.name} ${e.what}: ${m?.name}–${b?.name}`);
  }
  // SH20: the marriage window (the main one, or the early possibility) must hold the date of the first marriage.
  // Births before 1970 use lower windows (lifeline.js, LIFE.marriage.event.older): people married younger then.
  const wed = L.events.find((e) => /marriage/.test(e.what));
  const ev = c.areas.find((a) => a.key === "marriage")?.life?.event;
  if (wed && ev) {
    const inP = (q) => q && q.b.start_date.slice(0, 10) <= wed.date && wed.date < q.b.end_date.slice(0, 10);
    const ok = inP(ev.period) || inP(ev.early), pr = (q) => q ? `${q.maha.name}–${q.b.name} ${q.b.start_date.slice(0, 4)}–${q.b.end_date.slice(0, 4)}` : "none";
    total++; if (ok) pass++;
    out.push(`${ok ? "PASS" : "FAIL"}  marriage timing ${wed.date}: main ${pr(ev.period)}, early ${pr(ev.early)} [SH20]`);
    note("SH20", ok, `${L.name} married ${wed.date.slice(0, 4)}: main ${pr(ev.period)}, early ${pr(ev.early)}`);
  }
  // SH10: no dates after death in the timing texts of a chart whose native has died.
  const dy = +L.died.slice(0, 4);
  const late = c.areas.flatMap((a) => (a.summary + " " + JSON.stringify(a.timing || "")).match(/\b(1[89]|20)\d\d\b/g) || []).filter((y) => +y > dy + 1);
  note("SH10", !late.length, `${L.name}: ${late.length ? `timing texts quote ${[...new Set(late)].slice(0, 3).join(", ")}, after death in ${dy}` : "no dates after death"}`);
}
swe.close();

out.push(`\nTopics and flags: ${pass} of ${total} as expected. Events: ${hits} of ${events} hit (about ${luck.toFixed(1)} expected by luck alone).`);
console.log(out.join("\n"));

// SH13: the hits must clearly beat luck (by a quarter of the events) before the timing counts as tested.
note("SH13", hits - luck >= 0.25 * events, `${hits} of ${events} hits against ${luck.toFixed(1)} by luck`);

// The status table in life_shortcomings.md.
const file = new URL("./life_shortcomings.md", import.meta.url);
const md = readFileSync(file, "utf8");
const rows = Object.entries(status).sort(([a], [b]) => parseInt(a.slice(2)) - parseInt(b.slice(2)))
  .map(([sh, [ok, t]]) => `| ${sh} | ${ok ? "fixed" : "open"} | ${t} |`);
const day = new Date().toISOString().slice(0, 10);
const block = `<!-- status:start -->\nLast run ${day}: topics and flags ${pass}/${total} as expected; events ${hits}/${events} hit (${luck.toFixed(1)} expected by luck).\n\n| Id | Status | What the run found |\n|---|---|---|\n${rows.join("\n")}\n<!-- status:end -->`;
writeFileSync(file, md.replace(/<!-- status:start -->[\s\S]*<!-- status:end -->/, block));
for (const [sh, [ok]] of Object.entries(status)) if (ok) console.log(`${sh}: rectified (passes now)`);
