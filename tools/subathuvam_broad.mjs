// The strength with subathuvam's grades against today's, on many lives that no rule of this site has seen. Labels, measures and
// pass mark were written BEFORE any chart was scored. A test only: it includes deaths, and the page never loads it.
// Births: Open Gauquelin Database (opengauquelin.org, CC-BY-SA 4.0), linked to Wikidata (CC0) by exact birth date and name, 12 or
// more Wikipedia editions. Events: every date Wikidata gives to the day, called by TYPE alone. Good: marriage, child born, award,
// office begins. Hard: spouse, child, parent or sibling dies, divorce, own death. At most the 3 earliest of a type for a life;
// nothing after the person's own death. The data stay outside the repo.
// Measure: AUC within a life = chance that a good event scores above a hard one of the same life, averaged over lives (each life
// with both kinds counts once). Control for age: the same ages and events read on other people's charts (1000 rounds); a rule that
// knows something must beat them (p < 0.05).
// PASS to switch the strength on: the 95% interval (bootstrap over lives) of new minus today's AUC lies above -0.01.
// IMPROVEMENT, the only result that may be called better predictions: that interval lies above 0, and new beats the control.
// Result (26 Dec 2026), 1351 lives, 3873 events, 698 lives with both kinds: today 0.519, strength 0.516 (-0.015 to +0.008), with
// the dasa tone 0.491 (-0.053 to -0.005): FAIL, keep off. The first run said PASS only because of its faulty random numbers.
// The word "nodes" at the end of either command tests the order in which Rahu and Ketu give results instead (strength.js nodeGivers), by the same
// pass mark, fixed before that run; "small star" only cuts their nakshatra term to a quarter.
// Result (26 Dec 2026): before 0.520, givers 0.518 (-0.008 to +0.003), small star 0.521; in the 1218 events of periods it changes 0.463 -> 0.459: PASS, no improvement.
// Since 26 Dec 2026 the strength takes the light as x8, at most +/-16, with no top limit; the results above are of the first form,
// the grades' +16 ... -21 with limits of 35% and 60%. The new form (one word, "strength"): old 0.518, new 0.519 (-0.007 to +0.008): PASS,
// no improvement; right share of the definite calls 50.2% -> 49.7%.
//   node tools/subathuvam_broad.mjs build <dir> <shard> <shards>   (tables of dasa scores for each chart)
//   node tools/subathuvam_broad.mjs test <dir>
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const [, , cmd, dir, shard, shards] = process.argv, J = (p) => JSON.parse(readFileSync(p, "utf8")), NODES = process.argv.includes("nodes"), KS = NODES ? ["before", "givers", "small star"] : ["old", "strength", "strength+tone"];
if (cmd === "build") {
  const B = "../", V = "?v=76", imp = (f) => import(`${B}${f}.js${V}`), read = (p) => J(new URL(p, import.meta.url));
  const SwissEph = (await import("../vendor/swisseph-wasm/src/swisseph.js")).default, { Engine } = await imp("engine"), { findYogas } = await imp("yogas"), { judgeGrahas } = await imp("conditions"), { shadbala } = await imp("shadbala"),
    { grahaStrength, realStrength, REAL_WEIGHTS } = await imp("strength"), { subathuvam } = await imp("subathuvam"), { functionalAnalysis } = await imp("functional"), { relations } = await imp("pvr"), { longevity } = await imp("longevity"), { vimsottariReading } = await imp("dasas");
  const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph(); const engine = new Engine(swe, tables, read("../data/predictions.json")), out = [], bad = [];
  J(`${dir}/lives.json`).forEach((p, i) => { if (i % +shards !== +shard) return; try {
    const c = engine.chart(p.input); c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
    const lv = longevity(c, tables), R = relations(c.planets.map((x) => x.sign), tables.planet_relations).comp, S = grahaStrength(c), light = subathuvam(c), T = [];
    const real = { old: realStrength(S, c.judged), strength: realStrength(S, c.judged, undefined, light) }; real["strength+tone"] = real.strength;
    if (NODES) { const W = REAL_WEIGHTS; real.before = realStrength(S, c.judged, { ...W, giver: 0 }); real.givers = realStrength(S, c.judged); // the same, the nodes alone with a quarter of the nakshatra term
      const q = realStrength(S, c.judged, { ...W, giver: 0, star: W.star / 4 }); real["small star"] = real.before.map((r, i) => (i > 6 ? q[i] : r)); }
    for (const m of c.dasha.mahas) for (const b of m.bhuktis) { if (b.end <= c.jd || b.start > c.jd + 36525) continue; const row = [b.start - c.jd, b.end - c.jd];
      for (const k of KS) { c.real = Object.fromEntries(real[k].map((x) => [x.id, x])); c.lightTone = k === "strength+tone"; const v = vimsottariReading(c, tables, c.dasha, (Math.max(b.start, c.jd) + b.end) / 2, lv), q = [[v.maha.read.score, 1], [v.bhukti.read.score, 0.8]];
        if (m.lord !== b.lord) q.push([(R[m.lord][b.lord] + R[b.lord][m.lord] - 4) / 4, 0.4]); row.push(+(q.reduce((a, [s, w]) => a + s * w, 0) / q.reduce((a, [, w]) => a + w, 0)).toFixed(4)); } T.push(row); }
    out.push({ q: p.q, T, ev: p.events.map((e) => { const [y, m, d] = e.date.split("-").map(Number); return { age: swe.julday(y, m, d, 12) - c.jd, good: e.good, kind: e.kind }; }) });
  } catch (e) { bad.push(p.label + ": " + e.message); } });
  writeFileSync(`${dir}/tab${shard}.json`, JSON.stringify(out)); console.log(shard, out.length, "charts;", bad.length, "failed", bad.slice(0, 3)); process.exit(0);
}
const { periodTone } = await import("../periods.js?v=76");
const L = readdirSync(dir).filter((f) => /^tab\d+\.json$/.test(f)).flatMap((f) => J(`${dir}/${f}`)).sort((a, b) => (a.q < b.q ? -1 : 1));
// mulberry32. The first run used a linear generator whose products overflow a double, which skewed the intervals.
let seed = +process.argv[4] || 11; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const at = (T, age) => T.find((r) => r[0] <= age && age < r[1]);
const auc = (T, ev, k) => { let w = 0, n = 0; const s = ev.map((e) => at(T, e.age)?.[2 + k]); ev.forEach((a, i) => { if (a.good) ev.forEach((b, j) => { if (!b.good && s[i] !== undefined && s[j] !== undefined) { n++; w += s[i] > s[j] ? 1 : s[i] === s[j] ? 0.5 : 0; } }); }); return n ? w / n : null; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, both = L.filter((p) => p.ev.some((e) => e.good) && p.ev.some((e) => !e.good));
const kinds = {}; for (const p of L) for (const e of p.ev) kinds[e.kind] = (kinds[e.kind] || 0) + 1;
console.log(`${L.length} lives, ${L.reduce((n, p) => n + p.ev.length, 0)} events; ${both.length} lives with both kinds`, JSON.stringify(kinds));
const run = (name, set) => { const A = KS.map((_, k) => set.map((p) => auc(p.T, p.ev, k))), ctl = KS.map(() => []);
  for (let r = 0; r < 1000; r++) { const sh = set.map((p) => L[Math.floor(rnd() * L.length)].T); KS.forEach((_, k) => ctl[k].push(mean(set.map((p, i) => auc(sh[i], p.ev, k)).filter((x) => x !== null)))); }
  const res = KS.map((k, i) => { const d = A[i].map((x, j) => x - A[0][j]), bs = []; for (let r = 0; r < 20000; r++) { let s = 0; for (let j = 0; j < d.length; j++) s += d[Math.floor(rnd() * d.length)]; bs.push(s / d.length); } bs.sort((a, b) => a - b);
    return { a: mean(A[i]), c: mean(ctl[i]), p: (ctl[i].filter((x) => x >= mean(A[i])).length + 1) / 1001, lo: bs[500], hi: bs[19499], se: Math.sqrt(mean(d.map((x) => (x - mean(d)) ** 2)) / d.length) }; });
  console.log(`${name} (${set.length} lives)`); res.forEach((r, i) => console.log(`   ${KS[i].padEnd(14)} AUC ${r.a.toFixed(3)}; other people's charts ${r.c.toFixed(3)}, p ${r.p.toFixed(3)}` + (i ? `; minus today's ${(r.a - res[0].a).toFixed(3)} (95% ${r.lo.toFixed(4)} to ${r.hi.toFixed(4)}; standard error ${r.se.toFixed(4)})` : ""))); return res; };
const X = run("All", both), s = X[1];
const drop = (f) => both.map((p) => ({ ...p, ev: p.ev.filter(f) })).filter((p) => p.ev.some((e) => e.good) && p.ev.some((e) => !e.good));
if (NODES) { const node = (p, e) => { const r = at(p.T, e.age); return r && (r[2] !== r[3] || r[2] !== r[4]); }; console.log(`${L.reduce((n, p) => n + p.ev.filter((e) => node(p, e)).length, 0)} events in a changed period of Rahu or Ketu`); run("Only events there", both.map((p) => ({ ...p, ev: p.ev.filter((e) => node(p, e)) })).filter((p) => p.ev.some((e) => e.good) && p.ev.some((e) => !e.good))); }
run("Without own death", drop((e) => e.kind !== "own death")); run("Without awards and offices", drop((e) => !["award", "office begins"].includes(e.kind)));
KS.forEach((k, i) => { let r = 0, w = 0, m = 0; for (const p of L) for (const e of p.ev) { const v = at(p.T, e.age)?.[2 + i]; if (v === undefined) continue; const t = periodTone(v); if (t === "mixed") m++; else (t === "good") === e.good ? r++ : w++; } console.log(`   calls, ${k}: right ${r}, wrong ${w}, mixed ${m}; right share of the definite ${(100 * r / (r + w)).toFixed(1)}%`); });
console.log(s.lo > -0.01 ? "=> PASS (may be switched on)" : "=> FAIL (keep off)", s.lo > 0 && s.p < 0.05 ? "IMPROVEMENT" : "no improvement shown");
