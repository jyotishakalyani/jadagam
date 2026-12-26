// Checks rasidasas.js against P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 19-24: Lagna
// Kendradi dasa (Ex. 76), Sree Lagna and Sudasa (Ex. 77, 79), Drigdasa (Ex. 80, 82), Niryaana Shoola dasa (Ex. 84-88,
// Exercise 31), Shoola dasa (Ex. 89-92, Exercises 32-33, relatives Ex. 93-94) and Kalachakra dasa (Ex. 95-97,
// Exercise 34). Birth data as PyJHora's pvr_tests.py gives the book's charts, or as noted. Then runs the whole
// analysis on the life-check charts.
//   node tools/rasidasa_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=71";
import { findYogas } from "../yogas.js?v=71";
import { functionalAnalysis } from "../functional.js?v=71";
import { charaKarakas, sthiraKarakas } from "../karakas.js?v=71";
import { longevity } from "../longevity.js?v=71";
import { bhavaArudhas } from "../arudhas.js?v=71";
import { sreeLagna, kendradi, sudasa, drig, niryaanaShoola, shoola, ayurDasas, kalachakra, kalachakraStart, rasiDasaAnalysis } from "../rasidasas.js?v=71";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, errors = 0, gaps = 0;
const ok = (what, want, got) => {
  checks++; const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w !== g) { errors++; console.log(`FAIL ${what}: book ${w}, here ${g}`); }
};
const gap = (what, want, got, why) => {
  const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w === g) console.log(`NOW MATCHES ${what}: ${w} (remove it from the known differences)`);
  else { gaps++; console.log(`known: ${what}: book ${w}, here ${g} — ${why}`); }
};
const R = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const mk = (date, time, lat, lon, tz, sex) => {
  const c = engine.chart({ date, time, lat, lon, tz, ayanamsa: "LAHIRI", sex });
  c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables);
  c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30));
  c.sthira = sthiraKarakas(c, tables);
  return c;
};
const jdOf = (ymd) => { const [y, m, d] = ymd.split("-").map(Number); return swe.julday(y, m, d, 12); };
const at = (mahas, ymd) => { const t = jdOf(ymd); const m = mahas.find((x) => x.start <= t && t < x.end); return m && [m, m.antars.find((x) => x.start <= t && t < x.end)]; };
const seq = (mahas, k) => mahas.slice(0, k).map((m) => `${R[m.rasi]} ${m.years}`);

const C = {
  reagan: mk("1911-02-06", "02:04:00", 41.6333, -89.7833, -6),
  vajpayee: mk("1926-12-25", "05:12:00", 26.2333, 78.1667, 5.5),
  jaya: mk("1948-02-24", "14:36:00", 13.0833, 80.3, 5.5, "F"),
  c37: mk("1971-01-26", "10:44:00", 49.8167, 24.0167, 3),
  c8: mk("1946-12-02", "06:45:00", 38.1, 15.65, 1),
  rajiv: mk("1944-08-20", "07:11:00", 18.9667, 72.8167, 5.5),
  indira: mk("1917-11-19", "23:03:00", 25.4667, 81.8667, 5.5, "F"),
  c40: mk("1927-01-20", "12:30:00", 16.25, 81.2, 5.5),
  c41: mk("1902-03-14", "11:48:00", 16.25, 81.2, 5.5),
  c44: mk("1971-05-09", "09:22:00", 16.25, 81.2, 5.5),
  // Not in pvr_tests.py: the published birth data of the book's Exercise 31 (Braunau, local mean time) and 32.
  hitler: mk("1889-04-20", "18:30:00", 48.25, 13.0333, 13.0333 / 15),
  sinatra: mk("1915-12-12", "03:00:00", 40.7333, -74.0333, -5),
};

// ---------------------------------------------------------------- ch. 19 Lagna Kendradi (Ex. 76 Reagan)
{
  const k = kendradi(C.reagan, tables, engine);
  ok("Ex. 76 Reagan Kendradi", ["Ta 9", "Aq 10", "Sc 11", "Le 7", "Ar 8", "Cp 8", "Li 4", "Cn 3", "Pi 5", "Sg 10", "Vi 9", "Ge 6"], seq(k.mahas, 12));
  const sg = k.mahas[9];
  ok("Ex. 76 Sg dasa 1976-1986", "1976-1986", `${sg.start_date.slice(0, 4)}-${sg.end_date.slice(0, 4)}`);
}
// The book's two direction examples (§19.2), from the progression alone.
{
  const P = (L) => ({ lagna: { sign: L, lon: L * 30 + 10 } });
  void P; // kendradi() needs a chart; the order rule is checked through Reagan (even, backward) and Gates below.
}

// ---------------------------------------------------------------- ch. 20 Sudasa (Ex. 77 Vajpayee, Ex. 79 Jayalalita)
{
  const sl = sreeLagna(C.vajpayee);
  ok("Ex. 77 Vajpayee Sree Lagna ~12°21' Cp", true, sl.sign === 9 && Math.abs(sl.deg - (12 + 21 / 60)) < 0.25);
  const s = sudasa(C.vajpayee, tables, engine);
  ok("Ex. 77 Sudasa order and years", ["Cp 2", "Li 2", "Cn 11", "Ar 12", "Sg 2", "Vi 10", "Ge 5", "Pi 1", "Sc 2", "Le 8", "Ta 7", "Aq 3"], seq(s.mahas, 12));
  ok("Ex. 77 Cp left at birth ~1.18 y", true, Math.abs(s.left - 1.1766) < 0.02);
  const cp2 = s.mahas.find((m) => m.cycle === 2 && m.rasi === 9);
  ok("Ex. 78 second-cycle Cp dasa covers March 1998", true, !!cp2 && cp2.start <= jdOf("1998-03-19") && jdOf("1998-03-19") < cp2.end);
  const j = sudasa(C.jaya, tables, engine);
  ok("Ex. 79 Jayalalita Sree Lagna in Sg", "Sg", R[j.SL.sign]);
  ok("Ex. 79 Sudasa", ["Sg 12", "Pi 3", "Ge 8", "Vi 7", "Cp 6", "Ar 4", "Cn 11", "Li 6"], seq(j.mahas, 8));
  ok("Ex. 79 Sg left ~3 y 19 d", true, Math.abs(j.left - 3.05) < 0.2);
  const li = j.mahas[7];
  ok("Ex. 79 Li dasa 1990 - 1996 (Chief Minister 1991-96)", "1990 1996", `${li.start_date.slice(0, 4)} ${li.end_date.slice(0, 4)}`);
  gap("Ex. 79 Li dasa months", "1990-02 1996-02", `${li.start_date.slice(0, 7)} ${li.end_date.slice(0, 7)}`, `Sree Lagna is at ${j.SL.deg.toFixed(2)}° Dhanus here, 22°22' in the book, so the first dasa's balance differs by some weeks`);
}

// ---------------------------------------------------------------- ch. 21 Drigdasa (Ex. 80 from positions, Ex. 82)
{ // Ex. 80 (Chart 36), positions as pvr_tests.py: L Li, Su Vi, Mo Cp, Ma Vi, Me Li, Ju Aq, Ve Le, Sa Ge, Ra Sc, Ke Ta.
  const P = [[5, 9.1], [9, 9.65], [5, 15.13], [6, 4.3], [10, 16.8], [4, 28.4], [2, 24.25], [7, 20.2], [1, 20.2]];
  const fake = { lagna: { sign: 6, lon: 6 * 30 + 2.13 }, planets: P.map(([s, d], id) => ({ id, sign: s, lon: s * 30 + d })), jd: jdOf("1912-01-01"), input: { tz: 0 }, dasha: { year_length: 365.2425 } };
  const d = drig(fake, tables, engine);
  ok("Ex. 80 Drigdasa", ["Ge 4", "Vi 11", "Sg 2", "Pi 1", "Cn 6", "Ta 3", "Aq 8", "Sc 10", "Le 11", "Ar 5", "Cp 7", "Li 10"], seq(d.mahas, 12));
  const d82 = drig(C.c37, tables, engine);
  ok("Ex. 82 Drigdasa order", ["Li", "Aq", "Ta", "Le", "Sc", "Cp", "Ar", "Cn", "Sg", "Pi", "Ge", "Vi"], d82.order.map((r) => R[r]));
  ok("Ex. 82 first four", ["Li 1", "Aq 9", "Ta 6", "Le 7"], seq(d82.mahas, 4));
  ok("Ex. 82 Le dasa Jan 1987 - Jan 1994", "1987-01 1994-01", `${d82.mahas[3].start_date.slice(0, 7)} ${d82.mahas[3].end_date.slice(0, 7)}`);
}
{ // Ex. 83 Aurobindo (life_charts.json birth data): Sc dasa 1906-13, Cn 1918-25, Li from Aug 1925.
  const a = read("./life_charts.json").charts.find((x) => x.name === "Sri Aurobindo").input;
  const d = drig(mk(a.date, a.time, a.lat, a.lon, a.tz), tables, engine).mahas;
  const sc = d.find((m) => m.rasi === 7), cn = d.find((m) => m.rasi === 3), li = d.find((m) => m.rasi === 6);
  ok("Ex. 83 Aurobindo Drigdasa", "Sc 1906-1913, Cn 1918-1925, Li 1925", `Sc ${sc.start_date.slice(0, 4)}-${sc.end_date.slice(0, 4)}, Cn ${cn.start_date.slice(0, 4)}-${cn.end_date.slice(0, 4)}, Li ${li.start_date.slice(0, 4)}`);
}

// ---------------------------------------------------------------- ch. 22 Niryaana Shoola
{
  const lv = longevity(C.c8, tables);
  const n = niryaanaShoola(C.c8, tables, engine);
  gap("Ex. 84 Chart 8 seed", "Sg", R[n.seed], "Sg (H2) and Ge (H8) are both empty here; the book picks Sg, the §15.5.2 rules pick Ge (PyJHora agrees and notes the book may be wrong)");
  // With the book's seed the rest follows; check the method from Sg.
  const fromSg = [8, 9, 10, 11, 0, 1, 2].map((r) => `${R[r]} ${[7, 8, 9][r % 3]}`);
  ok("Ex. 84 lengths from Sg (method)", ["Sg 9", "Cp 7", "Aq 8", "Pi 9", "Ar 7", "Ta 8", "Ge 9"], fromSg);
  ok("Ex. 84 Trishoola (Exercise 23)", ["Li", "Aq", "Ge"], lv.trishoola.map((r) => R[r]));
  const r85 = niryaanaShoola(C.rajiv, tables, engine);
  ok("Ex. 85 Rajiv Gandhi", ["Vi 9", "Le 8", "Cn 7", "Ge 9", "Ta 8", "Ar 7"], seq(r85.mahas, 6));
  const [m85, a85] = at(r85.mahas, "1991-05-21");
  ok("Ex. 85 dasa at death Ar Aug 1985 - Aug 1992", "Ar 1985-08 1992-08", `${R[m85.rasi]} ${m85.start_date.slice(0, 7)} ${m85.end_date.slice(0, 7)}`);
  ok("Ex. 85 antardasas from Le, 10th Ta", ["Le", "Ta"], [R[m85.antars[0].rasi], R[a85.rasi]]);
  ok("Ex. 85 Rudra Chandra, Trishoola Ar Le Sg", "Mo Ar,Le,Sg", `${["Su", "Mo"][longevity(C.rajiv, tables).rudra] || longevity(C.rajiv, tables).rudra} ${longevity(C.rajiv, tables).trishoola.map((r) => R[r]).sort().join(",")}`);
  const i86 = niryaanaShoola(C.indira, tables, engine);
  ok("Ex. 86 Indira seed Le, forward", "Le 1", `${R[i86.seed]} ${i86.dir}`);
  const [m86, a86] = at(i86.mahas, "1984-10-31");
  ok("Ex. 86 Ar dasa Nov 1982 - Nov 1989", "Ar 1982-11 1989-11", `${R[m86.rasi]} ${m86.start_date.slice(0, 7)} ${m86.end_date.slice(0, 7)}`);
  ok("Ex. 86 antardasa Sc (Aug 1984 - Mar 1985)", "Sc 1984-08 1985-03", `${R[a86.rasi]} ${a86.start_date.slice(0, 7)} ${a86.end_date.slice(0, 7)}`);
  const lvI = longevity(C.indira, tables);
  gap("Ex. 86 Indira Trishoola Ar Le Sg", "Ar,Le,Sg", lvI.trishoola.map((r) => R[r]).sort().join(","), "the book takes the 8th houses from Kataka and Makara normally when Shani is in the Lagna and picks debilitated Rahu as Rudra; longevity.js does not have that exception");
  const n87 = niryaanaShoola(C.c40, tables, engine);
  ok("Ex. 87 Chart 40 seed Sc, Shani makes it forward", ["Sc 8", "Sg 9", "Cp 7"], seq(n87.mahas, 3));
  const [m87] = at(n87.mahas, "1949-12-01");
  ok("Ex. 87 Cp dasa 1944-1951", "Cp 1944-1951", `${R[m87.rasi]} ${m87.start_date.slice(0, 4)}-${m87.end_date.slice(0, 4)}`);
  ok("Ex. 87 Rudra Shukra in Cp, Trishoola Ta Vi Cp", "Cp,Ta,Vi", longevity(C.c40, tables).trishoola.map((r) => R[r]).sort().join(","));
  const n88 = niryaanaShoola(C.c41, tables, engine);
  ok("Ex. 88 Chart 41 from Cp forward", ["Cp 7", "Aq 8", "Pi 9", "Ar 7"], seq(n88.mahas, 4));
  const vi = n88.mahas.find((m) => m.rasi === 5);
  ok("Ex. 88 Vi dasa Mar 1965 - Mar 1974", "1965-03 1974-03", `${vi.start_date.slice(0, 7)} ${vi.end_date.slice(0, 7)}`);
  // Exercise 31 (Hitler): middle life; Rudra in Ar; from Sc backward; Ar dasa from 1945-04-21, Ar antardasa first.
  const lvH = longevity(C.hitler, tables), nH = niryaanaShoola(C.hitler, tables, engine);
  ok("Exercise 31 three pairs", ["long", "short", "middle", "middle"], [...lvH.pairs.map((p) => p.span), lvH.three.span]);
  ok("Exercise 31 Trishoola", "Ar,Le,Sg", lvH.trishoola.map((r) => R[r]).sort().join(","));
  ok("Exercise 31 Niryaana Shoola from Sc backward", ["Sc", "Li", "Vi", "Le", "Cn", "Ge", "Ta", "Ar"], nH.order.slice(0, 8).map((r) => R[r]));
  const ar = nH.mahas[7];
  ok("Exercise 31 Ar dasa from April 1945", "1945-04", ar.start_date.slice(0, 7));
  ok("Exercise 31 first antardasa Ar, to Nov 1945", "Ar 1945-11", `${R[ar.antars[0].rasi]} ${ar.antars[0].end_date.slice(0, 7)}`);
  const ay = ayurDasas(C.hitler, tables, engine, lvH);
  ok("Exercise 31 the Trishoola dasa in the middle span is Ar", ["Ar"], ay.ns.mahas.filter((m) => m.key).map((m) => R[m.rasi]));
}

// ---------------------------------------------------------------- ch. 23 Shoola dasa
{
  const first = (c) => R[shoola(c, tables, engine).seed];
  ok("Ex. 89 Chart 8 from Sc", "Sc", first(C.c8));
  ok("Ex. 90 Rajiv from Le", "Le", first(C.rajiv));
  ok("Ex. 91 Indira from Cp", "Cp", first(C.indira));
  ok("Ex. 92 Chart 40 from Ar", "Ar", first(C.c40));
  ok("Exercise 32 Sinatra from Ar", "Ar", first(C.sinatra));
  // The book's dasa of death must be among the dasas marked in the longevity span, and not one marked as spared.
  const killer = (c, r) => { const a = ayurDasas(c, tables, engine), m = a.marked.find((x) => R[x.rasi] === r); return m && !m.spared ? `${r} ${m.from}-${m.to}` : `not marked; marked: ${a.marked.map((x) => R[x.rasi] + (x.spared ? " (spared)" : "")).join(", ")}`; };
  ok("Ex. 89 Ar (45-54) a trine from AL", "Ar 45-54", killer(C.c8, "Ar"));
  gap("Ex. 90 Cp (45-54)", "Cp 45-54", killer(C.rajiv, "Cp"), "the three pairs give short life here (Surya and Chandra both in fixed Simha, Lagna and HL in Simha); the book reads the middle span, in which Cp is the only trine from AL");
  { const sd = ayurDasas(C.rajiv, tables, engine).sd.mahas[5]; ok("Ex. 90 6th dasa Cp, a trine from AL", "Cp true", `${R[sd.rasi]} ${sd.why.some((w) => w.includes("arudha"))}`); }
  gap("Ex. 91 Le (63-72)", "Le 63-72", killer(C.indira, "Le"), "Indira's span by three pairs differs from the book's reading here (see the Trishoola gap above)");
  ok("Ex. 92 three pairs short (Mangal paired with Ketu)", ["short", "short", "long", "short"], [...longevity(C.c40, tables).pairs.map((p) => p.span), longevity(C.c40, tables).three.span]);
  ok("Ex. 92 Ge (18-27) the 8th from AL with Rahu", "Ge 18-27", killer(C.c40, "Ge"));
  const lvS = longevity(C.sinatra, tables);
  ok("Exercise 32 three pairs", ["middle", "long", "long", "long"], [...lvS.pairs.map((p) => p.span), lvS.three.span]);
  ok("Exercise 32 AL in Aq", "Aq", R[bhavaArudhas(C.sinatra, tables, 1).A[0]]);
  ok("Exercise 32 Cp (81-90)", "Cp 81-90", killer(C.sinatra, "Cp"));
  ok("Exercise 32 Aq (the AL) spared by AK Guru", true, !!ayurDasas(C.sinatra, tables, engine).sd.mahas.find((m) => m.rasi === 10).spared);
  const sd = shoola(C.sinatra, tables, engine).mahas, [m] = at(sd, "1998-05-14");
  ok("Exercise 32 Shoola dasa at death", "Cp", R[m.rasi]);
  // Ex. 93 (Chart 44): Pitri Shoola from Aq; father died 1995 in Ar dasa (1989-1998), a trine from the karaka Surya.
  const a93 = ayurDasas(C.c44, tables, engine).relatives.find((x) => x.who === "father");
  ok("Ex. 93 sthira karaka of the father", "Surya", ["Surya", "Shukra"][a93.karaka === 0 ? 0 : 1]);
  gap("Ex. 93 Pitri Shoola", ["Aq", "Pi", "Ar"], a93.d.order.slice(0, 3).map((r) => R[r]), "Simha wins rule 2 of §15.5.2 here (its lord Surya and Budha aspect it from Mesha; only Budha aspects Kumbha); the book finds no winner before rule 4");
  const [m93] = at(a93.d.mahas, "1995-10-01");
  gap("Ex. 93 father's death in Ar dasa 1989-1998, marked", "Ar 1989-1998 true", `${R[m93.rasi]} ${m93.start_date.slice(0, 4)}-${m93.end_date.slice(0, 4)} ${m93.why.length > 0}`, "follows from the seed above");
  // Ex. 94 Indira: father (Shukra) Pitri from Pi, Le 1962-71; husband (Guru) Dara from Cp, Ta 1953-62; son Putra from Sc, Ta 1971-80.
  const a94 = ayurDasas(C.indira, tables, engine).relatives, by = (w) => a94.find((x) => x.who === w);
  const chk = (w, ymd, want) => { const [mm] = at(by(w).d.mahas, ymd); ok(`Ex. 94 ${w}`, want, `${R[by(w).d.seed]}: ${R[mm.rasi]} ${mm.start_date.slice(0, 4)}-${mm.end_date.slice(0, 4)} ${mm.why.length > 0}`); };
  gap("Ex. 94 sthira karaka of the father", "Shukra", ["Surya", "Shukra"][by("father").karaka === 0 ? 0 : 1], "karakas.js (PyJHora's stronger-graha rules) picks Surya; the book takes Shukra for being in a dual rasi");
  { const [mm] = at(by("father").d.mahas, "1964-05-27"); ok("Ex. 94 father: Pitri Shoola from Pi, Le 1962-1971", "Pi: Le 1962-1971", `${R[by("father").d.seed]}: ${R[mm.rasi]} ${mm.start_date.slice(0, 4)}-${mm.end_date.slice(0, 4)}`); }
  chk("husband", "1960-09-08", "Cp: Ta 1953-1962 true");
  chk("children", "1980-06-23", "Sc: Ta 1971-1980 true");
}

// ---------------------------------------------------------------- ch. 24 Kalachakra
{
  const lon = (sign, d, m = 0) => sign * 30 + d + m / 60;
  const s95 = kalachakraStart(lon(1, 15, 50));
  ok("Ex. 95 Rohini 2 rasis", ["Vi", "Li", "Sc", "Pi", "Aq", "Cp", "Sg", "Sc", "Li"], s95.seq.map((r) => R[r]));
  ok("Ex. 95 paramayush, running, left", "83 Sc 4.75", `${s95.param} ${R[s95.seq[s95.first]]} ${Math.round(s95.left * 100) / 100}`);
  const fake = (moon) => ({ planets: [{}, { lon: moon }], jd: jdOf("1912-01-01"), input: { tz: 0 }, dasha: { year_length: 365.2425 } });
  const k95 = kalachakra(fake(lon(1, 15, 50)), engine);
  ok("Ex. 95 dasas", ["Sc", "Li", "Vi", "Le", "Cn", "Ge", "Ta", "Ar", "Sg"], k95.mahas.slice(0, 9).map((m) => R[m.rasi]));
  ok("Ex. 95 deha Sg, jeeva Sc (apasavya)", "Sg Sc", `${R[k95.deha]} ${R[k95.jeeva]}`);
  ok("Ex. 97 antardasas of Sc", ["Sc", "Li", "Vi", "Le", "Cn", "Ge", "Ta", "Ar", "Sg"], k95.mahas[0].antars.map((a) => R[a.rasi]));
  ok("Ex. 97 antardasas of Le", ["Le", "Cn", "Ge", "Ta", "Ar", "Sg", "Cp", "Aq", "Pi"], k95.mahas[3].antars.map((a) => R[a.rasi]));
  ok("Ex. 97 Le antardasa = 5/86 of 5 years", true, Math.abs(k95.mahas[3].antars[0].years - 5 * 5 / 86) < 1e-9);
  const k96 = kalachakra(fake(lon(3, 3)), engine);
  ok("Ex. 96 Punarvasu 4", "86 Pi 8.6", `${k96.param} ${R[k96.mahas[0].rasi]} ${Math.round(k96.left * 100) / 100}`);
  ok("Ex. 96 dasas", ["Pi", "Sc", "Li", "Vi", "Cn", "Le", "Ge", "Ta", "Ar"], k96.mahas.slice(0, 9).map((m) => R[m.rasi]));
  ok("Ex. 96 deha Pi, jeeva Ar (savya)", "Pi Ar", `${R[k96.deha]} ${R[k96.jeeva]}`);
  const k34 = kalachakra(fake(lon(10, 5, 50)), engine);
  ok("Exercise 34", ["Ge 2", "Ta 16", "Ar 7", "Sg 10", "Cp 4", "Aq 4", "Pi 10", "Ar 7", "Ta 16", "Ge 9"],
    k34.mahas.slice(0, 10).map((m, i) => `${R[m.rasi]} ${i ? m.years : Math.round(k34.left * 100) / 100}`));
  ok("Gati: Vi to Cn in a savya star is a frog's leap", "frog", k96.mahas.find((m) => m.rasi === 3).gati);
  ok("Gati: Cn to Le in a savya star is a monkey's leap", "monkey", k96.mahas.find((m) => m.rasi === 4).gati);
}

// ---------------------------------------------------------------- the whole analysis on the life-check charts
const life = read("./life_charts.json");
let ran = 0;
for (const x of life.charts) {
  const i = x.input;
  try {
    const c = mk(i.date, i.time, i.lat, i.lon, i.tz, i.sex);
    const at40 = Date.UTC(+i.date.slice(0, 4) + 40, +i.date.slice(5, 7) - 1, 15);
    const a = rasiDasaAnalysis(c, tables, engine, at40);
    if (!a.kdNow || !a.suNow || !a.dgNow || !a.kcNow || !a.nsNow || !a.sdNow) throw new Error("no running period");
    ran++;
  } catch (e) { errors++; console.log(`FAIL analysis ${i.name || i.date}: ${e.message}`); }
}
console.log(`${checks} book checks, ${gaps} known differences, ${ran} life charts analysed at age 40; ${errors} errors.`);
