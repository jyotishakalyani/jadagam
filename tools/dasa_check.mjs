// Checks dasas.js against P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 15.5.2 and 16-18:
// stronger rasis (the examples PyJHora's pvr_tests.py lists, Exercise 26 from the book's chart), the Vimsottari
// balance and star variations (Ex. 50-51, 58), Ashtottari (Ex. 59-61), the Narayana progressions of Table 40 and the
// Narayana dasas of Ex. 66, 68, 71-73, 75 and Exercise 27; then runs the whole dasa analysis on the life-check charts.
//   node tools/dasa_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=73";
import { findYogas, strongerRasi } from "../yogas.js?v=73";
import { functionalAnalysis } from "../functional.js?v=73";
import { charaKarakas } from "../karakas.js?v=73";
import { longevity, pairSpan, combinePairs } from "../longevity.js?v=73";
import { positions, narayana, narayanaProgression, ashtottari, ashtottariStart, vimsottariChoice, dasaAnalysis } from "../dasas.js?v=73";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, errors = 0, gaps = 0;
const ok = (what, want, got) => {
  checks++; const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w !== g) { errors++; console.log(`FAIL ${what}: book ${w}, here ${g}`); }
};
// A known difference with the book, explained; printed but not counted as an error (an unexpected match is reported).
const gap = (what, want, got, why) => {
  const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w === g) console.log(`NOW MATCHES ${what}: ${w} (remove it from the known differences)`);
  else { gaps++; console.log(`known: ${what}: book ${w}, here ${g} — ${why}`); }
};
const R = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const N = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"];
const mk = (date, time, lat, lon, tz) => {
  const c = engine.chart({ date, time, lat, lon, tz, ayanamsa: "LAHIRI" });
  c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables);
  c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30));
  return c;
};
const jdOf = (c, ymd) => { const [y, m, d] = ymd.split("-").map(Number); return swe.julday(y, m, d, 12); };

// ---------------------------------------------------------------- stronger rasi (§15.5.2)
const sr = (c, n, a, b) => { const p = positions(c, n); return R[strongerRasi(tables, p.L, p.P, a, b)[0]]; };
const SR = [ // birth data from PyJHora pvr_tests.stronger_rasi_tests_1: [what, date, time, lat, lon, tz, n, [[r1, r2, stronger]]]
  ["Ex. 30 / Chart 1", "2000-04-09", "17:55:00", 42.5, -71.2, -4, 1, [[0, 7, "Ar"], [2, 5, "Ge"], [6, 1, "Li"]]],
  ["Ex. 23 / Chart 8", "1946-12-02", "06:45:00", 38.1, 15.65, 1, 1, [[7, 1, "Sc"]]],
  ["Ex. 26 / Chart 12 D10", "1958-08-16", "07:05:00", 43.6, -83.8833, -4, 10, [[0, 6, "Ar"], [7, 1, "Sc"], [9, 3, "Cp"]]],
  ["Exercise 27 / Chart 21", "1960-11-25", "00:22:00", 38.9, -77.0333, -5, 1, [[10, 4, "Aq"]]],
  ["Ex. 66 / Chart 23", "1912-08-08", "19:38:00", 13, 77.5833, 5.5, 1, [[10, 4, "Le"]]],
  ["Ex. 68 / Chart 24", "1955-10-28", "21:18:00", 47.6, -122.3333, -8, 1, [[2, 8, "Ge"]]],
  ["Ex. 71 / Chart 27 D4", "1970-04-04", "17:50:00", 16.25, 81.2, 5.5, 4, [[9, 3, "Cp"], [4, 10, "Le"], [5, 11, "Vi"]]],
  ["Ex. 72 / Chart 28 D9", "1971-09-12", "08:25:00", 16.2167, 80.3833, 5.5, 9, [[2, 8, "Ge"]]],
  ["Ex. 73 / Chart 29 D9", "1969-07-08", "10:47:00", 16.95, 82.25, 5.5, 9, [[5, 11, "Vi"]]],
  ["Exercise 30 / Chart 32 D10", "1961-07-25", "17:10:00", 22.7333, 75.8333, 5.5, 10, [[8, 2, "Sg"]]],
  ["Ex. 76 / Chart 34", "1911-02-06", "02:04:00", 41.6333, -89.7833, -6, 1, [[1, 7, "Ta"]]],
];
const charts = {};
for (const [what, d, t, la, lo, tz, n, pairs] of SR) {
  const c = charts[what] = mk(d, t, la, lo, tz);
  pairs.forEach(([a, b, w]) => ok(`${what}: stronger of ${R[a]} and ${R[b]}`, w, sr(c, n, a, b)));
}
// Exercise 26 from the book's own D10 (PyJHora's chart_12): Ke Ar, Ve Ta, Lagna Vi, Ra Li, Ma+Ju Sc, Me+Mo Sg, Su Cp,
// Sa Pi. Degrees are not given; 15° each, so rule 6 is not reached.
{
  const at = { 8: 0, 5: 1, 7: 6, 2: 7, 4: 7, 3: 8, 1: 8, 0: 9, 6: 11 };
  const P = Array.from({ length: 9 }, (_, id) => [at[id], 15]), L = [5, 15];
  [[0, 6, "Ar"], [7, 1, "Sc"], [8, 2, "Sg"], [9, 3, "Cp"], [10, 4, "Aq"], [11, 5, "Pi"]].forEach(([a, b, w]) =>
    (a === 10 ? gap : ok)(`Exercise 26: stronger of ${R[a]} and ${R[b]}`, w, R[strongerRasi(tables, L, P, a, b)[0]],
      "the book says Surya (in Cp) does not aspect Le, but Cp has rasi drishti on Le; the chart's positions are PyJHora's reconstruction"));
}

// ---------------------------------------------------------------- longevity (ch. 14)
{ // Example 47: Lagna Ta, HL Ar, Chandra Ta, Budha Cn, Shukra Cp, Shani Ge -> long, long, middle -> long life, 108 years.
  const sp = [pairSpan(9, 3), pairSpan(1, 2), pairSpan(1, 0)];
  ok("Ex. 47 pairs", ["long", "long", "middle"], sp);
  const r = combinePairs(sp, false);
  ok("Ex. 47 result", "long 108", `${r.span} ${r.years}`);
}
{ // Exercise 23 (Chart 8): died at 50.
  const lv = longevity(charts["Ex. 23 / Chart 8"], tables);
  ok("Exercise 23 main marakas", ["Guru", "Rahu", "Shukra"], lv.marakas.map((m) => N[m.id]).map((x) => ({ Ju: "Guru", Ra: "Rahu", Ve: "Shukra", Su: "Surya", Mo: "Chandra", Ma: "Mangal", Me: "Budha", Sa: "Shani", Ke: "Ketu" }[x])).sort());
  ok("Exercise 23 Budha may be a maraka", true, lv.maybe.some((m) => m.id === 3));
  ok("Exercise 23 Rudra", "Me", N[lv.rudra]);
  ok("Exercise 23 Trishoola", ["Li", "Aq", "Ge"], lv.trishoola.map((x) => R[x]));
  ok("Exercise 23 Maheswara", "Ju", N[lv.mahesh]);
  ok("Exercise 23 three pairs", ["middle", "middle", "short", "middle"], [...lv.pairs.map((p) => p.span), lv.three.span]);
  ok("Exercise 23 eighth lord method", "Sc Me 12 short", `${R[lv.eighth.ref]} ${N[lv.eighth.lord]} ${lv.eighth.house} ${lv.eighth.span}`);
}

// ---------------------------------------------------------------- Vimsottari (ch. 16)
{ // Ex. 50-51: 2000-04-28 05:50, 4 hours west of GMT (place not given), Chandra 2°23' Kumbha in Dhanishta.
  const c = mk("2000-04-28", "05:50:00", 40, -70, -4);
  const moon = c.planets[1].lon, frac = 1 - ((moon % (360 / 27)) / (360 / 27));
  ok("Ex. 50 Chandra's star", 22, Math.floor(moon / (360 / 27)));
  ok("Ex. 50 unrun fraction ~0.32125", true, Math.abs(frac - 0.32125) < 0.01);
  ok("Ex. 50 first dasa", "Mangal", c.dasha.mahas[0].name);
  [[4, "Shani"], [5, "Budha"], [8, "Surya"]].forEach(([k, w]) => ok(`Ex. 51 from the ${k}th star`, w, engine.vimsottari(c, k).mahas[0].name));
}
{ // Ex. 58: B.V. Raman died 1998-12-20 in Shukra-Surya from the birth star, Budha-Rahu from the 8th star (Leo strongest).
  const c = charts["Ex. 66 / Chart 23"], t = jdOf(c, "1998-12-20");
  const at = (d) => { const m = d.mahas.find((x) => x.start <= t && t < x.end), b = m.bhuktis.find((x) => x.start <= t && t < x.end); return `${m.name}-${b.name}`; };
  gap("Ex. 58 birth star", "Shukra-Surya", at(c.dasha), "the book uses 360-day savana years for nakshatra dasas, the site PyJHora's solar years");
  ok("Ex. 58 8th star", "Budha-Rahu", at(engine.vimsottari(c, 8)));
  ok("Ex. 58 variation chosen for longevity", 8, vimsottariChoice(c, tables).longevity);
}

// ---------------------------------------------------------------- Ashtottari (ch. 17)
{
  const s = ashtottariStart(144); // Ex. 59: Chandra at 24° Simha -> Chandra's arc, 16° of 40° left, 6 of 15 years
  ok("Ex. 59 arc lord", 1, [0, 1, 2, 3, 6, 4, 7, 5][s.k]);
  ok("Ex. 59 years left", 6, Math.round(15 * (1 - s.done) * 1000) / 1000);
  const at = (c, ymd) => { const t = jdOf(c, ymd), A = ashtottari(c, engine), m = A.mahas.find((x) => x.start <= t && t < x.end); return [m, m.antars.find((x) => x.start <= t && t < x.end)]; };
  const [m60, a60] = at(charts["Ex. 66 / Chart 23"], "1998-12-20");
  gap("Ex. 60 Raman at death", "Rahu-Budha", `${m60.name}-${a60.name}`, "savana years in the book, solar years here (PyJHora also gives Rahu-Chandra)");
  const indira = mk("1917-11-19", "23:03:00", 25.4667, 81.8667, 5.5);
  const [m61, a61] = at(indira, "1984-10-31");
  ok("Ex. 61 Indira Gandhi mahadasa", "Chandra 1980-1995", `${m61.name} ${m61.start_date.slice(0, 4)}-${m61.end_date.slice(0, 4)}`);
  ok("Ex. 61 antardasa at assassination", "Shani", a61.name);
}

// ---------------------------------------------------------------- Narayana (ch. 18)
// Table 40 (PyJHora const.narayana_dhasa_*_progression).
const T40 = {
  normal: [[0,1,2,3,4,5,6,7,8,9,10,11],[1,8,3,10,5,0,7,2,9,4,11,6],[2,10,6,5,1,9,8,4,0,11,7,3],[3,2,1,0,11,10,9,8,7,6,5,4],[4,9,2,7,0,5,10,3,8,1,6,11],[5,9,1,2,6,10,11,3,7,8,0,4],[6,7,8,9,10,11,0,1,2,3,4,5],[7,2,9,4,11,6,1,8,3,10,5,0],[8,4,0,11,7,3,2,10,6,5,1,9],[9,8,7,6,5,4,3,2,1,0,11,10],[10,3,8,1,6,11,4,9,2,7,0,5],[11,3,7,8,0,4,5,9,1,2,6,10]],
  ketu: [[0,11,10,9,8,7,6,5,4,3,2,1],[1,6,11,4,9,2,7,0,5,10,3,8],[2,6,10,11,3,7,8,0,4,5,9,1],[3,4,5,6,7,8,9,10,11,0,1,2],[4,11,6,1,8,3,10,5,0,7,2,9],[5,1,9,8,4,0,11,7,3,2,10,6],[6,5,4,3,2,1,0,11,10,9,8,7],[7,0,5,10,3,8,1,6,11,4,9,2],[8,0,4,5,9,1,2,6,10,11,3,7],[9,10,11,0,1,2,3,4,5,6,7,8],[10,5,0,7,2,9,4,11,6,1,8,3],[11,7,3,2,10,6,5,1,9,8,4,0]],
};
for (let s = 0; s < 12; s++) {
  const away = (s + 3) % 12, P = (sat, ke) => Array.from({ length: 9 }, (_, id) => [id === 6 ? sat : id === 8 ? ke : away, 10]);
  ok(`Table 40 ${R[s]} normal`, T40.normal[s], narayanaProgression(s, P(away, away)));
  ok(`Table 40 ${R[s]} Shani`, Array.from({ length: 12 }, (_, i) => (s + i) % 12), narayanaProgression(s, P(s, away)));
  ok(`Table 40 ${R[s]} Ketu`, T40.ketu[s], narayanaProgression(s, P(away, s)));
}
const nd = (c, n, k) => narayana(c, tables, engine, n).mahas.slice(0, k).map((m) => `${R[m.rasi]} ${m.years}`);
ok("Ex. 66 Raman", ["Le 1", "Cp 8", "Ge 2", "Sc 9", "Ar 4", "Vi 1", "Aq 9", "Cn 3", "Sg 11", "Ta 3", "Li 10", "Pi 4", "Le 11", "Cp 4", "Ge 10"], nd(charts["Ex. 66 / Chart 23"], 1, 15));
// Exercise 27 (JFK Jr): the answer PyJHora's test expects (seed Aq; Saturn the stronger lord of Aq, Ketu of Sc).
ok("Exercise 27", ["Aq 2", "Vi 11", "Ar 2", "Sc 3", "Ge 4", "Cp 1", "Le 9", "Pi 3", "Li 2", "Ta 7", "Sg 12", "Cn 5"], nd(charts["Exercise 27 / Chart 21"], 1, 12));
ok("Ex. 69 India 1947", ["Ta 2", "Sg 10", "Cn 12", "Aq 7", "Vi 2", "Ar 2", "Sc 7", "Ge 1", "Cp 6", "Le 1", "Pi 5"],
  nd(mk("1947-08-15", "00:00:00", 28.6667, 77.2167, 5.5), 1, 11));
ok("Ex. 68 Gates", ["Ge 4", "Aq 5", "Li 12", "Vi 12", "Ta 5", "Cp 4", "Sg 8"], nd(charts["Ex. 68 / Chart 24"], 1, 7));
const c71 = charts["Ex. 71 / Chart 27 D4"];
ok("Ex. 71 D4", ["Cp 4", "Sg 0", "Sc 3", "Li 9", "Vi 5", "Le 11"], nd(c71, 4, 6));
{
  const le = narayana(c71, tables, engine, 4).mahas[5];
  ok("Ex. 71 D4 Le dasa from", "1991-04", le.start_date.slice(0, 7));
  ok("Ex. 71 D4 Le antardasas", ["Vi", "Le", "Cn", "Ge"], le.antars.slice(0, 4).map((a) => R[a.rasi]));
}
gap("Ex. 72 D9", ["Ge 12", "Aq 8", "Li 2"], nd(charts["Ex. 72 / Chart 28 D9"], 9, 3), "Shani, lord of Aq, is debilitated at 27° Mesha in this D9 (Aq 10 − 1 = 9); the book's chart must differ");
{
  const c = charts["Ex. 73 / Chart 29 D9"], d = narayana(c, tables, engine, 9);
  ok("Ex. 73 D9", ["Vi 9", "Cp 5", "Ta 11", "Ge 6"], d.mahas.slice(0, 4).map((m) => `${R[m.rasi]} ${m.years}`));
  const a = d.mahas[2].antars[6];
  ok("Ex. 73 7th antardasa of Ta", "Pi 1989", `${R[a.rasi]} ${a.start_date.slice(0, 4)}`);
}
{
  const d = narayana(c71, tables, engine, 16); // Ex. 75 (Chart 33, the same birth as Chart 27)
  ok("Ex. 75 D16", ["Vi 4", "Cp 1", "Ta 3", "Ge 11", "Li 10"], d.mahas.slice(0, 5).map((m) => `${R[m.rasi]} ${m.years}`));
  ok("Ex. 75 Li antardasas from Le forward, 10th Ta", ["Le", "Ta"], [R[d.mahas[4].antars[0].rasi], R[d.mahas[4].antars[9].rasi]]);
}

// ---------------------------------------------------------------- the whole analysis on the life-check charts
const life = read("./life_charts.json");
let ran = 0;
for (const x of life.charts) {
  const i = x.input;
  try {
    const c = mk(i.date, i.time, i.lat, i.lon, i.tz);
    const at40 = Date.UTC(+i.date.slice(0, 4) + 40, +i.date.slice(5, 7) - 1, 15); // at age 40, inside every dasa cycle
    const a = dasaAnalysis(c, tables, engine, at40);
    if (!a.vr || !a.nr || !a.combined) throw new Error("no running period");
    ran++;
  } catch (e) { errors++; console.log(`FAIL analysis ${i.name || i.date}: ${e.message}`); }
}
console.log(`${checks} book checks, ${gaps} known differences, ${ran} life charts analysed at age 40; ${errors} errors.`);
