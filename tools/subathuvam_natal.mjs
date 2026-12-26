// Does the strength of a graha in the birth chart go with the kind of life, whatever dasa runs? Today's Real strength against
// the one with subathuvam's grades. Pairs, measures and pass mark were written BEFORE any chart was scored. A test only (it uses
// length of life); the page never loads it. Births: Open Gauquelin Database (CC-BY-SA 4.0), all with a universal time and place;
// lives (children, length of life, Wikipedia editions): Wikidata (CC0). The data stay outside the repo.
// Pairs, by the usual karakas: sport and military Mangal; politics and medicine Surya; science, writing and business Budha;
// acting, painting and music Shukra; number of children Guru and the 5th lord; length of life Shani and the lagna lord;
// fame (Wikipedia editions) Surya and the 10th lord.
// Measure: each group against the people of other professions born in the same two years and country, since the slow grahas
// follow the year (children, length of life, fame: rank within ten years of birth). z = difference over its standard error.
// One pair counts only at |z| > 2.95 (16 pairs, two sided 5% in all). All pairs together: sum of z / 4.
// IMPROVEMENT needs both: the new strength's combined z > 1.64; and new minus today's above 0 in 95% of 1000 resamples.
// Result (26 Dec 2026), 21152 charts: all pairs together today z 1.67, subathuvam 1.59, difference -0.08 (-0.78 to 0.67); no pair
// reaches 2.95: NO IMPROVEMENT SHOWN. (That run took 1000 resamples, 2.4 minutes; the default is now 400.)
//   node tools/subathuvam_natal.mjs build <dir> <shard> <shards> ; node tools/subathuvam_natal.mjs test <dir> [resamples]
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const [, , cmd, dir, shard, shards] = process.argv, J = (p) => JSON.parse(readFileSync(p, "utf8"));
if (cmd === "build") {
  const imp = (f) => import(`../${f}.js?v=74`), read = (p) => J(new URL(p, import.meta.url));
  const SwissEph = (await import("../vendor/swisseph-wasm/src/swisseph.js")).default, { Engine } = await imp("engine"), { findYogas } = await imp("yogas"), { judgeGrahas } = await imp("conditions"), { shadbala } = await imp("shadbala"),
    { grahaStrength, realStrength } = await imp("strength"), { subathuvam } = await imp("subathuvam");
  const tables = read("../data/tables.json"), swe = new SwissEph(); await swe.initSwissEph(); const engine = new Engine(swe, tables, read("../data/predictions.json")), out = [], bad = [];
  J(`${dir}/people.json`).forEach((p, i) => { if (i % +shards !== +shard) return; try {
    const c = engine.chart({ ...p.input, ayanamsa: "LAHIRI", name: "x" }); c.found = findYogas(c, tables); c.shadbala = shadbala(engine, c); c.judged = judgeGrahas(c, tables, { shadbala: c.shadbala?.grahas });
    const B = grahaStrength(c), light = subathuvam(c), sc = (l) => { const o = Array(9).fill(null); for (const r of realStrength(B, c.judged, undefined, l)) o[r.id] = r.score; return o; };
    out.push({ i, L: c.lagna.sign, old: sc(null), new: sc(light) });
  } catch (e) { bad.push(e.message); } });
  writeFileSync(`${dir}/nat${shard}.json`, JSON.stringify(out)); console.log(shard, out.length, "charts;", bad.length, "failed", bad.slice(0, 2)); process.exit(0);
}
const P = J(`${dir}/people.json`), LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4], NM = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const R = readdirSync(dir).filter((f) => /^nat\d+\.json$/.test(f)).flatMap((f) => J(`${dir}/${f}`)).map((r) => ({ ...P[r.i], ...r }));
for (const r of R) { r.y = +r.input.date.slice(0, 4); r.st = r.cy + Math.floor(r.y / 2); r.st10 = Math.floor(r.y / 10); const q = Math.floor((+r.input.date.slice(5, 7) - 1) / 3); r.sts = r.cy + Math.floor(r.y / 6) + "q" + q; }
let seed = 11; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const val = (r, k, g) => r[k][typeof g === "number" ? g : LORD[(r.L + g.lord - 1) % 12]];
// Slope of strength on x inside strata (x: 0/1 for a group, rank 0-1 for a quantity); z from the residual spread.
const fitz = (rs, k, g, x, st) => { const G = new Map(); for (const r of rs) { let s = G.get(r[st]); if (!s) G.set(r[st], (s = [0, 0, 0, 0, 0, 0])); const v = val(r, k, g), u = x(r); s[0]++; s[1] += u; s[2] += v; s[3] += u * u; s[4] += v * v; s[5] += u * v; }
  let xx = 0, vv = 0, xv = 0, n = 0; for (const [c, u, v, uu, w, uv] of G.values()) if (c > 1) { xx += uu - u * u / c; vv += w - v * v / c; xv += uv - u * v / c; n += c - 1; }
  const b = xv / xx; return { b, z: b / Math.sqrt((vv - b * xv) / (n - 1) / xx) }; };
const inG = (g) => (r) => (r.groups.includes(g) ? 1 : 0), W = R.filter((r) => r.w);
for (const key of ["children", "life", "fame"]) { const by = {}; for (const r of W) if (r.w[key] !== null) (by[r.st10] ??= []).push(r); for (const l of Object.values(by)) { l.sort((a, b) => a.w[key] - b.w[key]); for (let i = 0; i < l.length;) { let j = i; while (j < l.length && l[j].w[key] === l[i].w[key]) j++; for (let m = i; m < j; m++) l[m]["r_" + key] = (i + j) / 2 / l.length; i = j; } } }
const H = [["sport", 2], ["military", 2], ["politics", 0], ["medicine", 0], ["science", 3], ["writing", 3], ["business", 3], ["acting", 5], ["painting", 5], ["music", 5]].map(([g, id]) => ({ nm: `${g}: ${NM[id]}`, rs: R, x: inG(g), g: id, st: "st", n: R.filter(inG(g)).length }));
for (const [k, g, t] of [["children", 4, "Guru"], ["children", { lord: 5 }, "5th lord"], ["life", 6, "Shani"], ["life", { lord: 1 }, "lagna lord"], ["fame", 0, "Surya"], ["fame", { lord: 10 }, "10th lord"]]) { const rs = W.filter((r) => r["r_" + k] !== undefined); H.push({ nm: `${k}: ${t}`, rs, x: (r) => r["r_" + k], g, st: "st10", n: rs.length }); }
console.log(`${R.length} charts, ${W.length} with a life from Wikidata`);
const comb = (sets, k) => H.reduce((a, h, i) => a + fitz(sets ? sets(h) : h.rs, k, h.g, h.x, h.st).z, 0) / Math.sqrt(H.length);
for (const h of H) { const a = fitz(h.rs, "old", h.g, h.x, h.st), b = fitz(h.rs, "new", h.g, h.x, h.st); console.log(`  ${h.nm.padEnd(22)} n ${String(h.n).padStart(5)}  today ${a.b.toFixed(2).padStart(6)} points, z ${a.z.toFixed(2).padStart(5)} | subathuvam ${b.b.toFixed(2).padStart(6)}, z ${b.z.toFixed(2).padStart(5)}`); }
const N = +(process.argv[4] || 400), o = comb(null, "old"), nw = comb(null, "new"), d = [];
for (let r = 0; r < N; r++) { const A = R.map(() => R[Math.floor(rnd() * R.length)]), B = W.map(() => W[Math.floor(rnd() * W.length)]); const f = (h) => (h.st === "st" ? A : B.filter((x) => h.x(x) !== undefined)); d.push(comb(f, "new") - comb(f, "old")); } d.sort((a, b) => a - b);
console.log(`All pairs: today z ${o.toFixed(2)}, subathuvam z ${nw.toFixed(2)}, difference ${(nw - o).toFixed(2)} (95% ${d[Math.floor(N * 0.025)].toFixed(2)} to ${d[Math.floor(N * 0.975)].toFixed(2)})`);
for (const h of H.slice(0, 10)) h.st = "sts"; console.log(`   same, matched by season of birth too (6 years): today ${comb(null, "old").toFixed(2)}, subathuvam ${comb(null, "new").toFixed(2)}`);
console.log(nw > 1.64 && d[Math.floor(N * 0.05)] > 0 ? "=> IMPROVEMENT" : "=> NO IMPROVEMENT SHOWN");
console.log("Look-round, not part of the mark (90 pairs a side, |z| > 3.45 needed):"); for (const k of ["old", "new"]) { const a = []; for (const h of H.slice(0, 10)) for (let g = 0; g < 9; g++) a.push([h.nm.split(":")[0] + " " + NM[g], fitz(R, k, g, h.x, "st").z]); a.sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])); console.log(`  ${k}: ` + a.slice(0, 6).map(([n, z]) => `${n} ${z.toFixed(2)}`).join(", ")); }
