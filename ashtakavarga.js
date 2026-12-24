// Ashtakavarga, ported line by line from PyJHora horoscope/chart/ashtakavarga.py with PyJHora's default settings
// (const.py: no reverse ashtakavarga, no consolidated houses, the Lagna not counted in the SAV, all six
// Parasara/Varahamihira rules on, the "alternate" rasimana multipliers).
//
//   binna (BAV)   — for each of Surya..Shani and the Lagna, a bindu in a rasi for each giver (the 7 grahas and the
//                   Lagna) that has that rasi among its benefic places counted from itself
//   SAV           — the sum of the 7 grahas' BAVs per rasi (the Lagna's BAV is not added; the total is always 337)
//   sodhana       — trikona sodhana (reduce each triad of trine rasis), then ekadhipatya sodhana (reduce the two
//                   rasis that share a lord, by whether they are occupied)
//   sodhya pinda  — rasi pinda (bindus after sodhana × rasimana) + graha pinda (bindus in each graha's rasi × grahamana)
//
// Ids: 0 Surya .. 6 Shani, 7 the Lagna (not Rahu). Rasis: 0 Mesha .. 11 Meena.

import { vargaSign } from "./vargas.js?v=39";
import { AREAS } from "./vargaread.js?v=39";

// const.ashtaka_varga_dict[target][giver] = the houses (1..12) counted from the giver where the target gets a bindu.
export const AV_DICT = [
  [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
  [[3,6,7,8,10,11],[1,3,6,7,9,10,11],[2,3,5,6,10,11],[1,3,4,5,7,8,10,11],[1,2,4,7,8,10,11],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
  [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
  [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
  [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
  [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,4,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
  [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
  [[3,4,6,10,11,12],[3,6,10,11,12],[1,3,6,10,11],[1,2,4,6,8,10,11],[1,2,4,5,6,7,9,10,11],[1,2,3,4,5,8,9],[1,3,4,6,10,11],[3,6,10,11]],
];
// const.ashtakavarga_rasi_owners: the five pairs of rasis with one lord (Mangal, Shukra, Guru, Budha, Shani).
const DUAL_PAIRS = [[0, 7], [2, 5], [8, 11], [1, 6], [9, 10]];
// RASIMANA_ALTERNATE: Kanya 5. PVR's Table 28 prints 6 for Kanya, but the book's own answers to Exercise 22 (Chart 7) come
// out with 5, so PyJHora's default is kept (tools/ashtakavarga_compare.mjs checks those answers).
export const RASIMANA = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12];
export const GRAHAMANA = [5, 5, 8, 5, 10, 7, 5];
const MOON = 1, MARS = 2, JUPITER = 4, VENUS = 5;

// The Parasara/Varahamihira rules (PyJHora p_v_* settings, all true by default) as an edit of the table.
function workingDict(opts = {}) {
  const o = { moon9FromMoon: true, moonNot9FromMars: true, moon2FromJupiter: true, moonNot12FromJupiter: true,
    venus4FromMars: true, venusNot5FromMars: true, ...opts };
  const w = AV_DICT.map((t) => t.map((l) => l.slice()));
  const put = (list, h, on) => {
    const i = list.indexOf(h);
    if (on && i < 0) { list.push(h); list.sort((a, b) => a - b); }
    if (!on && i >= 0) list.splice(i, 1);
  };
  put(w[MOON][MOON], 9, o.moon9FromMoon);
  put(w[MOON][MARS], 9, !o.moonNot9FromMars);
  put(w[MOON][JUPITER], 2, o.moon2FromJupiter);
  put(w[MOON][JUPITER], 12, !o.moonNot12FromJupiter);
  put(w[VENUS][MARS], 4, o.venus4FromMars);
  put(w[VENUS][MARS], 5, !o.venusNot5FromMars);
  return w;
}

// signs: the rasi (0..11) of Surya..Shani (more entries, Rahu and Ketu, are ignored); lagna: the Lagna's rasi.
// Returns { bav: [8][12], sav: [12], prastara: [8][10][12] } — prastara[target][giver][rasi] is 1 where that giver
// gives a bindu, and prastara[target][9] holds the totals (PyJHora's [-1] row; row 8 stays empty, as in PyJHora).
export function ashtakavarga(signs, lagna, opts) {
  const pos = (g) => (g === 7 ? lagna : signs[g]);
  const bav = Array.from({ length: 8 }, () => Array(12).fill(0));
  const prastara = Array.from({ length: 8 }, () => Array.from({ length: 10 }, () => Array(12).fill(0)));
  workingDict(opts).forEach((givers, p) => givers.forEach((houses, op) => {
    for (const h of houses) {
      const r = (h - 1 + pos(op)) % 12;
      bav[p][r] += 1;
      prastara[p][op][r] = 1;
      prastara[p][9][r] += 1;
    }
  }));
  const sav = Array.from({ length: 12 }, (_, r) => bav.slice(0, 7).reduce((s, row) => s + row[r], 0));
  return { bav, sav, prastara };
}

// _trikona_sodhana. For each of the 8 rows and each triad (r, r+4, r+8): any zero → no change; all equal → all zero;
// else subtract the lowest from all three. (PyJHora's version also changes the BAV it is given; this one copies it.)
export function trikonaSodhana(bav) {
  const b = bav.map((row) => row.slice());
  for (let p = 0; p < 8; p++) {
    for (let r = 0; r < 4; r++) {
      const [x, y, z] = [b[p][r], b[p][r + 4], b[p][r + 8]];
      if (x === 0 || y === 0 || z === 0) continue;
      const m = x === y && y === z ? x : Math.min(x, y, z);
      b[p][r] -= m; b[p][r + 4] -= m; b[p][r + 8] -= m;
    }
  }
  return b;
}

// _ekadhipatya_sodhana, for Surya..Shani only (the Lagna row is kept). occupied[r]: any graha, Rahu, Ketu or the
// Lagna in rasi r (PyJHora tests the chart's rasi string for being empty, and the Lagna's "L" counts).
export function ekadhipatyaSodhana(bavT, occupied) {
  const b = bavT.map((row) => row.slice());
  for (let p = 0; p < 7; p++) {
    for (const [r1, r2] of DUAL_PAIRS) {
      const o1 = occupied[r1], o2 = occupied[r2];
      if (b[p][r1] === 0 || b[p][r2] === 0 || (o1 && o2)) continue; // rules 1 and 2
      if (!o1 && !o2) { // rule 4: both empty
        const m = b[p][r1] !== b[p][r2] ? Math.min(b[p][r1], b[p][r2]) : 0;
        b[p][r1] = m; b[p][r2] = m;
      } else { // rule 3: one occupied. The empty one goes to 0 when it is not higher, else to the occupied one's value.
        const [full, empty] = o1 ? [r1, r2] : [r2, r1];
        b[p][empty] = b[p][empty] <= b[p][full] ? 0 : b[p][full];
      }
    }
  }
  return b;
}

// sodhaya_pindas: both sodhanas, then the pindas of Surya..Shani and the Lagna (8 entries each).
export function sodhyaPindas(bav, signs, occupied) {
  const s = ekadhipatyaSodhana(trikonaSodhana(bav), occupied);
  const rasi = s.map((row) => row.reduce((t, v, r) => t + v * RASIMANA[r], 0));
  const graha = s.map((row) => GRAHAMANA.reduce((t, m, g) => t + m * row[signs[g]], 0));
  return { sodhita: s, rasi, graha, sodhya: rasi.map((v, i) => v + graha[i]) };
}

// Everything for an engine.js chart: BAV, SAV, the sodhita (reduced) BAV and the pindas.
// Everything for an engine.js chart, in the rasi chart (n = 1) or a divisional chart (n = 2..60): BAV, SAV, the
// sodhita (reduced) BAV and the pindas. PVR §12.5: ashtakavarga is cast the same way in every divisional chart.
export function chartAshtakavarga(chart, n = 1) {
  const signs = chart.planets.map((p) => vargaSign(n, p.sign, ((p.lon % 30) + 30) % 30));
  const lagna = vargaSign(n, chart.lagna.sign, ((chart.lagna.lon % 30) + 30) % 30);
  const occupied = Array.from({ length: 12 }, (_, r) => r === lagna || signs.slice(0, 9).includes(r));
  const av = ashtakavarga(signs, lagna);
  return { ...av, ...sodhyaPindas(av.bav, signs, occupied), lagna, signs, n };
}

// ------------------------------------------------------------------ readings
// After P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 12, in our own words:
//   §12.3 a graha in a rasi with 5–8 rekhas in its own BAV is favourable there (benefic from most of the eight
//         references), with 0–3 unfavourable, with 4 neutral — in the birth chart and in transit;
//   §12.4 a rasi with 30 or more rekhas in the SAV is strong: the matters of the bhava in it flourish and grahas
//         transiting it do well; 25–30 is average; under 25 is weak: its matters suffer and transits through it go badly;
//         for a muhurta, the Lagna, Chandra and Surya should be in rasis with 30 or more rekhas in the natal SAV;
//   §12.5 the same in the divisional charts: Example 39 reads the D-10 for career — its Lagna and the Arudha Lagna with
//         30+ rekhas explain success and good name, and a strong 8th house of the D-10 the struggles on the way.
// Reading a strong 6th, 8th or 12th as more of its troubles (and a weak one as fewer) follows that example.
// H11 against H12 for income and expenses is a common rule of thumb, not from the book.
export const PVR12 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 12";
export const SAV_STRONG = 30, SAV_WEAK = 25;
export const savLevel = (v) => (v >= SAV_STRONG ? "strong" : v < SAV_WEAK ? "weak" : "average");
export const bavLevel = (v) => (v >= 5 ? "favourable" : v <= 3 ? "unfavourable" : "neutral");
export const BHAVA_OF = { 1: "the self, body and health", 2: "wealth, family and speech", 3: "courage, siblings, efforts and communication",
  4: "home, mother, property and comforts", 5: "children, intelligence and merit", 6: "enemies, illness and debts",
  7: "marriage and partnerships", 8: "obstacles, sudden events and hidden troubles", 9: "fortune, father and dharma",
  10: "career and standing", 11: "gains and income", 12: "losses, expenses and moksha" };
const BHAVA_TOPIC = { 1: "Personality", 2: "Wealth", 3: "Siblings", 4: "Housing", 5: "Children", 6: "Enemies",
  7: "Marriage", 8: "Health", 9: "Other", 10: "Career", 11: "Wealth", 12: "Travel" };
const DUSTHANA = new Set([6, 8, 12]);
const GRAHA = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"];
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");

// The SAV of each bhava counted from the Lagna of that chart.
export function savByBhava(av) {
  return Array.from({ length: 12 }, (_, i) => {
    const sign = (av.lagna + i) % 12, bindus = av.sav[sign];
    return { house: i + 1, sign, bindus, level: savLevel(bindus) };
  });
}

// One sentence per strong or weak bhava of the rasi chart, and H11 against H12.
export function savReadings(av, rasiNames) {
  const rows = savByBhava(av), items = [];
  for (const r of rows) {
    if (r.level === "average") continue;
    const where = `H${r.house} (${rasiNames[r.sign]}) has ${r.bindus} rekhas in the SAV`;
    const good = DUSTHANA.has(r.house) ? r.level === "weak" : r.level === "strong";
    const text = DUSTHANA.has(r.house)
      ? (r.level === "weak" ? `${where}, few for a dusthana: less of ${BHAVA_OF[r.house]}, which is good.`
        : `${where}, many for a dusthana: more of ${BHAVA_OF[r.house]} to face (as PVR reads a strong 8th in the D-10 for struggles in career).`)
      : (r.level === "strong" ? `${where}, a strong rasi: ${BHAVA_OF[r.house]} flourish, and grahas transiting it bring good results.`
        : `${where}, a weak rasi: ${BHAVA_OF[r.house]} suffer, and grahas transiting it bring poor results.`);
    items.push({ house: r.house, level: r.level, good, text });
  }
  const s = (h) => rows[h - 1].bindus;
  const balance = s(11) > s(12) ? `H11 (${s(11)}) has more rekhas than H12 (${s(12)}): income tends to exceed expenses (a common rule of thumb).`
    : s(11) < s(12) ? `H12 (${s(12)}) has more rekhas than H11 (${s(11)}): expenses tend to run ahead of income, so saving needs care (a common rule of thumb).`
      : `H11 and H12 have the same number of rekhas (${s(11)}): income and expenses tend to balance (a common rule of thumb).`;
  return { rows, items, balance };
}

// §12.3, Example 38: how favourable each graha is in the birth chart, by the rekhas in its own BAV where it sits.
export function natalBav(av, rasiNames) {
  return GRAHA.map((name, g) => {
    const sign = av.signs[g], v = av.bav[g][sign], level = bavLevel(v);
    return { id: g, name, sign, rekhas: v, level,
      text: `${name} in ${rasiNames[sign]} has ${v} of 8 rekhas in its own BAV: ${level === "favourable"
        ? "it is benefic there from most of the eight references, a favourable graha that gives its results well"
        : level === "unfavourable" ? "it is malefic there from most of the eight references, an unfavourable graha whose results come with difficulty"
          : "neutral, neither helped nor held back by the references"}.` };
  });
}

// §12.4: rasis with 30+ rekhas in the natal SAV, good for the Lagna, Chandra and Surya of a muhurta.
export const muhurtaRasis = (av) => av.sav.map((v, r) => [r, v]).filter(([, v]) => v >= SAV_STRONG).map(([r]) => r);

// §12.5: each area of life read from the SAV of the rasi chart and of its divisional chart(s) (vargaread.js AREAS):
// the area's bhavas in the D1; the varga's Lagna, the area's bhavas in the varga, and a strong 8th there.
// alOf(n): the Arudha Lagna's rasi in varga n (for the career reading's D-10, as in Example 39), or null.
export function areaSav(chart, rasiNames, alOf = () => null) {
  const d1 = chartAshtakavarga(chart, 1), cache = { 1: d1 };
  const avOf = (n) => cache[n] || (cache[n] = chartAshtakavarga(chart, n));
  const rel = (av, h) => (av.lagna + h - 1) % 12;
  return AREAS.map((a) => {
    const points = [], parts = [];
    const d1h = a.houses.map((h) => { const v = d1.sav[rel(d1, h)]; points.push(v); return `H${h} ${v}`; });
    parts.push(`in the rasi chart ${d1h.join(", ")}`);
    let struggle = null;
    for (const [n, hs] of a.vargas) {
      const av = avOf(n), L = av.sav[av.lagna];
      points.push(L);
      const bits = [`the Lagna (${rasiNames[av.lagna]}) ${L}`, ...hs.map((h) => { const v = av.sav[rel(av, h)]; points.push(v); return `H${h} ${v}`; })];
      if (a.key === "career" && n === 10) {
        const al = alOf(10);
        if (al !== null && al !== undefined) { const v = av.sav[al]; points.push(v); bits.push(`the Arudha Lagna (${rasiNames[al]}) ${v}`); }
      }
      parts.push(`in the D-${n} ${bits.join(", ")}`);
      const v8 = av.sav[rel(av, 8)];
      if (v8 >= SAV_STRONG && !struggle) struggle = `H8 of the D-${n} also has ${v8} rekhas, which shows struggles and obstacles on the way`;
    }
    const strong = points.filter((v) => v >= SAV_STRONG).length, weak = points.filter((v) => v < SAV_WEAK).length;
    const lean = strong > weak && strong >= points.length / 3 ? "strong" : weak > strong && weak >= points.length / 3 ? "weak" : "average";
    const text = `${a.name} by ashtakavarga (SAV rekhas): ${parts.join("; ")}. ${lean === "strong"
      ? `More of these rasis are strong (30 or more) than weak, so ${a.what} are well supported.`
      : lean === "weak" ? `More of these rasis are weak (under 25) than strong, so ${a.what} need more effort.`
        : `These rasis are mostly average, so ${a.what} come in an ordinary measure.`}${struggle ? ` ${struggle}.` : ""}`;
    return { key: a.key, name: a.name, topic: a.topic, lean, text };
  });
}

// A transit weighed by rekhas (§12.3, §12.4): the graha's own BAV in the rasi (Surya..Shani only) and the rasi's SAV.
export function transitBindus(av, id, sign) {
  const sav = av.sav[sign], bav = id < 7 ? av.bav[id][sign] : null, lv = savLevel(sav);
  const savWord = `${sav} in the SAV (${lv === "strong" ? "a strong rasi, 30 or more" : lv === "weak" ? "a weak rasi, under 25" : "an average rasi"})`;
  let verdict, text;
  if (bav === null) {
    verdict = lv === "strong" ? "good" : lv === "weak" ? "poor" : "mixed";
    text = `Ashtakavarga: Rahu and Ketu have no BAV of their own; this rasi has ${savWord}, so ${verdict === "good" ? "the transit's good side is helped and its bad side softened" : verdict === "poor" ? "the transit's troubles are felt more" : "it neither helps nor hinders much"}.`;
  } else {
    const bl = bavLevel(bav);
    verdict = bl === "favourable" ? "good" : bl === "unfavourable" ? "poor" : "mixed";
    text = `Ashtakavarga: ${bav} of 8 rekhas in its own BAV here, and ${savWord}. ${verdict === "good" ? "With 5 or more rekhas the graha is benefic from most references, so the transit gives good results and a hard transit is much softened." : verdict === "poor" ? "With 3 or fewer rekhas the graha is malefic from most references, so the transit gives poor results; even a favourable one gives less." : "With 4 rekhas the graha is neutral, so the transit's usual reading stands."}${verdict !== "poor" && lv === "weak" ? " The weak rasi still holds it back somewhat." : verdict !== "good" && lv === "strong" ? " The strong rasi still helps somewhat." : ""}`;
  }
  return { bav, sav, verdict, text };
}

// Items for Predictions by topic: the strong and weak bhavas of the rasi chart and each area's divisional SAV.
export function ashtakavargaItems(av, areas, rasiNames) {
  const src = `Ashtakavarga (${PVR12.replace("Vedic Astrology: An Integrated Approach, ", "")})`;
  const out = savReadings(av, rasiNames).items.map((x) => ({ text: x.text, source: src, topic: BHAVA_TOPIC[x.house], fallback: BHAVA_TOPIC[x.house] }));
  areas.forEach((a) => out.push({ text: a.text, source: src, topic: a.topic, fallback: a.topic }));
  return out;
}
