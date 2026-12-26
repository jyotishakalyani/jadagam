// Do the Life areas verdicts, and the longevity tools, fit real lives? A TEST ONLY: it looks at deaths, so the page never loads
// it and nothing here may be shown. Written before it was run. Data as in tools/subathuvam_natal.mjs (outside the repo).
// Verdicts, rank inside ten years of birth: Children against the number of children, Health against the length of life, Career
// against fame (Wikipedia editions). z of the slope; 3 checks, so |z| > 2.4 counts.
// Death: are the mahadasa and bhukti lords on the day marakas or Rudra more often than at the same age in other people's charts
// (1000 rounds)? Counted plainly, and weighted by Real strength. Length of life: mean years by span of the three pairs.
// Result (26 Dec 2026), 1360 lives, before -> after Life areas took the Real strength: Children z 0.67 -> -0.14, Health -0.53 ->
// -0.92, Career 0.17 -> 0.11; marakas on the day of death p 0.27 -> 0.26 (by strength 0.63 -> 0.62); years lived by span: short 76.0,
// middle 73.1, long 74.7. Nothing beats chance, before or after. The build takes about 3 minutes with 6 processes for both versions.
//   build <dir> <old|new> <shard> <shards> [root] ; test <dir>
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const [, , cmd, dir, mode, sh, shs, root] = process.argv, J = (p) => JSON.parse(readFileSync(p, "utf8"));
if (cmd === "build") {
  const B = root ? `file:///${root}/` : new URL("../", import.meta.url).href, imp = (f) => import(`${B}${f}.js?v=75`), R = (p) => J(new URL(B + p));
  const S = (await import(B + "vendor/swisseph-wasm/src/swisseph.js")).default, [{ Engine }, { findYogas }, { combustRetro, periodOutlook }, { judgeGrahas }, { shadbala }, { topicVerdicts }, { charaKarakas, sthiraKarakas }, { vargaReadings }, st, { longevity }] = await Promise.all(["engine", "yogas", "readings", "conditions", "shadbala", "verdicts", "karakas", "vargaread", "strength", "longevity"].map(imp));
  const swe = new S(); await swe.initSwissEph(); const T = R("data/tables.json"), e = new Engine(swe, T, R("data/predictions.json")), out = [];
  J(`${dir}/people.json`).filter((p) => p.w).forEach((p, i) => { if (i % +shs !== +sh) return; const c = e.chart({ ...p.input, ayanamsa: "LAHIRI", name: "x" }); c.found = findYogas(c, T); c.combustRetro = combustRetro(c); c.judged = judgeGrahas(c, T, { shadbala: shadbala(e, c)?.grahas });
    if (mode === "new") st.applyRealStrength(c); else c.real = Object.fromEntries(st.realStrength(st.grahaStrength(c), c.judged).map((r) => [r.id, r]));
    c.outlook = periodOutlook(c, e); c.chara = charaKarakas(c.planets.map((q) => ((q.lon % 30) + 30) % 30)); c.sthira = sthiraKarakas(c, T); c.areas = vargaReadings(c, T);
    const V = topicVerdicts(c, T), raw = topicVerdicts(c, T, { raw: true }), lv = longevity(c, T), kill = new Set([...lv.marakas.map((m) => m.id), ...lv.rudras]);
    out.push({ i, y: +p.input.date.slice(0, 4), w: p.w, raw: Object.fromEntries(["Children", "Health", "Career"].map((t) => [t, raw.get(t)])), band: V.get("Health").band, span: lv.three.span, k: [...Array(9).keys()].map((g) => (kill.has(g) ? c.real[g].score / 100 : 0)), kn: [...kill],
      d: c.dasha.mahas.flatMap((m) => m.bhuktis.map((b) => [(b.start - c.jd) / 365.2425, (b.end - c.jd) / 365.2425, m.lord, b.lord])) }); });
  writeFileSync(`${dir}/life_${mode}${sh}.json`, JSON.stringify(out)); process.exit(0);
}
let seed = 11; const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
for (const m of ["old", "new"]) {
  const L = readdirSync(dir).filter((f) => new RegExp(`^life_${m}\\d+\\.json$`).test(f)).flatMap((f) => J(`${dir}/${f}`)); console.log(`${m}: ${L.length} lives`);
  for (const [t, k] of [["Children", "children"], ["Health", "life"], ["Career", "fame"]]) { const by = {}; for (const r of L) if (r.w[k] !== null) (by[Math.floor(r.y / 10)] ??= []).push(r);
    let xx = 0, vv = 0, xv = 0, n = 0; for (const l of Object.values(by)) { if (l.length < 2) continue; const s = [...l].sort((a, b) => a.w[k] - b.w[k]), rank = l.map((r) => (s.findIndex((q) => q.w[k] === r.w[k]) + s.findLastIndex((q) => q.w[k] === r.w[k])) / 2 / l.length), a = mean(rank), b = mean(l.map((r) => r.raw[t])); l.forEach((r, i) => { const x = rank[i] - a, v = r.raw[t] - b; xx += x * x; vv += v * v; xv += x * v; }); n += l.length - 1; }
    const s = xv / xx; console.log(`  ${t} verdict against ${k}: n ${n}, z ${(s / Math.sqrt((vv - s * xv) / (n - 1) / xx)).toFixed(2)}`); }
  const D = L.filter((r) => r.w.life !== null && r.w.life > 0), at = (r, a) => r.d.find((q) => q[0] <= a && a < q[1]), age = (r) => r.w.life + 0.5;
  for (const [nm, f] of [["plain count", (r, q) => (r.kn.includes(q[2]) ? 1 : 0) + (r.kn.includes(q[3]) ? 1 : 0)], ["by Real strength", (r, q) => r.k[q[2]] + r.k[q[3]]]]) { const ds = D.filter((r) => at(r, age(r))), o = mean(ds.map((r) => f(r, at(r, age(r))))), c = [];
    for (let i = 0; i < 1000; i++) { const v = []; for (const r of ds) { const s = L[Math.floor(rnd() * L.length)], q = at(s, age(r)); if (q) v.push(f(s, q)); } c.push(mean(v)); } console.log(`  death, marakas and Rudra, ${nm}: ${o.toFixed(3)}; other charts ${mean(c).toFixed(3)}, p ${((c.filter((x) => x >= o).length + 1) / 1001).toFixed(3)} (n ${ds.length})`); }
  const sp = {}; for (const r of D) (sp[r.span] ??= []).push(r.w.life); console.log("  years lived by span: " + Object.entries(sp).map(([k, v]) => `${k} ${mean(v).toFixed(1)} (${v.length})`).join(", "));
}
