// Real strength against Aditya Guruji's own verdicts on worked charts (his articles; the codes name them). The bands were set from
// his words, not from the program's output: lost 0-35, harmed or no good 0-60, partly lifted 30-75, strong 70-100, better than
// exalted 85-100. Shown both ways: with the plain count of benefics and malefics
// (before 26 Dec 2026), and the page's percentage, which holds the subathuvam points.
//   node tools/guruji_strength_check.mjs [root of another copy of the site]
import { readFileSync } from "node:fs";
const B = process.argv[2] ? `file:///${process.argv[2]}/` : new URL("../", import.meta.url).href, imp = (f) => import(`${B}${f}.js?v=76`), read = (p) => JSON.parse(readFileSync(new URL(B + p)));
const S = (await import(B + "vendor/swisseph-wasm/src/swisseph.js")).default, [{ Engine }, { findYogas }, { combustRetro }, { judgeGrahas }, { shadbala }, st, { subathuvam }] = await Promise.all(["engine", "yogas", "readings", "conditions", "shadbala", "strength", "subathuvam"].map(imp));
const swe = new S(); await swe.initSwissEph(); const T = read("data/tables.json"), e = new Engine(swe, T, read("data/predictions.json"));
const N = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"], LOST = [0, 35], NOGOOD = [0, 60], PART = [30, 75], STRONG = [70, 100], TOP = [85, 100];
export const CHARTS = [
  ["D-012", "1991-04-25", "21:45", 28.61, 77.21, { 3: STRONG, 2: [45, 100] }], ["D-015", "1993-10-27", "08:00", 13.08, 80.27, { 4: [45, 100], 2: [45, 100] }],
  ["D-020 a", "1993-04-13", "17:30", 8.71, 77.76, { 3: TOP }], ["D-020 b", "1995-05-22", "05:40", 8.71, 77.76, { 4: STRONG }], ["D-026", "1961-05-12", "19:30", 13.08, 80.27, { 2: TOP, 4: TOP }],
  ["D-027", "1936-07-10", "12:50", 11.87, 75.37, { 5: [45, 100], 2: LOST, 6: NOGOOD }], ["D-028", "1969-07-18", "15:30", 8.71, 77.76, { 2: STRONG, 0: STRONG, 1: STRONG }],
  ["D-057", "1968-07-31", "12:00", 13.08, 80.27, { 6: STRONG, 4: STRONG }], ["D-055", "1968-04-16", "10:30", 11.0, 76.96, { 3: PART, 5: LOST }], ["D-058", "2006-09-22", "08:30", 9.93, 78.12, { 3: LOST, 0: LOST }],
  ["D-054", "1979-03-18", "08:40", 9.93, 78.12, { 2: LOST }], ["D-052", "1962-02-27", "16:30", 11.35, 76.79, { 2: NOGOOD, 1: PART }], ["D-048", "1997-03-02", "03:35", 9.93, 78.12, { 6: LOST, 2: LOST }],
  ["D-059 blog", "1965-03-25", "11:55", 9.93, 78.12, { 3: STRONG, 2: NOGOOD }], ["D-050 blog", "2004-09-13", "17:15", 13.08, 80.27, { 5: LOST }], ["D-071 a", "1927-04-17", "06:50", 25.76, 84.15, { 0: TOP, 2: [45, 100] }],
  ["D-071 b", "1933-05-18", "12:30", 13.0, 76.1, { 0: TOP }], ["D-070 a", "1921-06-28", "12:50", 18.44, 79.13, { 3: STRONG, 0: STRONG }], ["D-070 b", "1924-12-25", "05:30", 26.22, 78.18, { 0: STRONG }],
  ["D-045", "1982-08-18", "08:20", 12.23, 79.65, { 4: LOST, 5: LOST }],
];
let n = 0; const hit = [0, 0], off = [0, 0];
for (const [src, date, time, lat, lon, want] of CHARTS) {
  const c = e.chart({ date, time: time + ":00", lat, lon, tz: 5.5, ayanamsa: "LAHIRI", name: "x" }); c.found = findYogas(c, T); c.combustRetro = combustRetro(c); c.judged = judgeGrahas(c, T, { shadbala: shadbala(e, c)?.grahas });
  const B2 = st.grahaStrength(c), r = [st.realStrength(B2, c.judged), st.realStrength(B2, c.judged, undefined, subathuvam(c))];
  for (const [id, [a, b]] of Object.entries(want)) { n++; const v = r.map((x) => x[id].score); v.forEach((x, i) => { if (x >= a && x <= b) hit[i]++; else off[i] += x < a ? a - x : x - b; });
    console.log(`${v[1] >= a && v[1] <= b ? "ok  " : "MISS"} ${src.padEnd(10)} ${N[id].padEnd(7)} wants ${a}-${b}: plain count ${v[0]}, page ${v[1]}${process.argv[3] ? " | " + r[1][id].adds.map((x) => `${x.points} ${x.label}`).join("; ") : ""}`); }
}
console.log(`${n} verdicts: plain count ${hit[0]} right (points off in all ${off[0]}), page ${hit[1]} right (${off[1]})`);
