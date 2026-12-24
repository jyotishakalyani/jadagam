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
export const RASIMANA = [7, 10, 8, 4, 10, 5, 7, 8, 9, 5, 11, 12]; // RASIMANA_ALTERNATE (PVR's book has 6 for Kanya)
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
export function chartAshtakavarga(chart) {
  const signs = chart.planets.map((p) => p.sign), lagna = chart.lagna.sign;
  const occupied = Array.from({ length: 12 }, (_, r) => r === lagna || signs.slice(0, 9).includes(r));
  const av = ashtakavarga(signs, lagna);
  return { ...av, ...sodhyaPindas(av.bav, signs, occupied), lagna, signs };
}

// ------------------------------------------------------------------ readings (the site's, not PyJHora's)
// The usual rules of thumb: the SAV adds up to 337 over 12 rasis, about 28 a rasi, so a bhava with 28 or more
// bindus is strong and one with fewer than 25 is weak. For the dusthanas (H6, H8, H12) the reading turns round:
// fewer bindus means fewer of their troubles. In a graha's own BAV, 4 of 8 is the middle: a graha transiting a
// rasi where it has 5 or more bindus gives good results, 3 or fewer poor ones, whatever the transit's usual reading.
export const SAV_STRONG = 28, SAV_WEAK = 25;
export const BHAVA_OF = { 1: "the self, body and health", 2: "wealth, family and speech", 3: "courage, siblings and efforts",
  4: "home, mother, property and comforts", 5: "children, intelligence and merit", 6: "enemies, illness and debts",
  7: "marriage and partnerships", 8: "obstacles, sudden events and hidden troubles", 9: "fortune, father and dharma",
  10: "career and standing", 11: "gains and income", 12: "losses, expenses and moksha" };
const DUSTHANA = new Set([6, 8, 12]);

// The SAV of each bhava from the Lagna and the strong and weak ones.
export function savByBhava(av) {
  return Array.from({ length: 12 }, (_, i) => {
    const h = i + 1, sign = (av.lagna + i) % 12, bindus = av.sav[sign];
    return { house: h, sign, bindus, level: bindus >= SAV_STRONG ? "strong" : bindus < SAV_WEAK ? "weak" : "middling" };
  });
}

// One sentence per strong or weak bhava, and a few balance rules (H11 against H12, the kendras against the dusthanas).
export function savReadings(av, rasiNames) {
  const rows = savByBhava(av), out = [];
  for (const r of rows) {
    if (r.level === "middling") continue;
    const where = `H${r.house} (${rasiNames[r.sign]}) has ${r.bindus} bindus`;
    if (DUSTHANA.has(r.house)) {
      out.push({ house: r.house, level: r.level, good: r.level === "weak",
        text: r.level === "weak" ? `${where}, few: a dusthana with few bindus brings less of ${BHAVA_OF[r.house]}, which is good.`
          : `${where}, many for a dusthana: more of ${BHAVA_OF[r.house]} to deal with.` });
    } else {
      out.push({ house: r.house, level: r.level, good: r.level === "strong",
        text: r.level === "strong" ? `${where}: a strong bhava, so ${BHAVA_OF[r.house]} flourish and transits through it do well.`
          : `${where}: a weak bhava, so ${BHAVA_OF[r.house]} need more effort, and transits through it give less.` });
    }
  }
  const s = (h) => rows[h - 1].bindus;
  const balance = [];
  balance.push(s(11) > s(12) ? `H11 (${s(11)}) has more bindus than H12 (${s(12)}): income tends to exceed expenses.`
    : s(11) < s(12) ? `H12 (${s(12)}) has more bindus than H11 (${s(11)}): expenses tend to run ahead of income, so saving needs care.`
      : `H11 and H12 have the same number of bindus (${s(11)}): income and expenses tend to balance.`);
  const kt = [1, 4, 7, 10, 5, 9].reduce((t, h) => t + s(h), 0) / 6, du = [6, 8, 12].reduce((t, h) => t + s(h), 0) / 3;
  balance.push(`The kendras and trikonas average ${kt.toFixed(1)} bindus and the dusthanas ${du.toFixed(1)}: ${kt > du + 2 ? "the good bhavas are the better supported, a sound chart." : kt < du ? "the dusthanas are the better supported, so life brings more struggle before results." : "the two are close."}`);
  return { rows, items: out, balance };
}

// A transit weighed by bindus: the graha's own BAV in the rasi (Surya..Shani only) and the rasi's SAV.
export function transitBindus(av, id, sign) {
  const sav = av.sav[sign], bav = id < 7 ? av.bav[id][sign] : null;
  const savWord = sav >= SAV_STRONG ? "a strong rasi" : sav < SAV_WEAK ? "a weak rasi" : "a middling rasi";
  let verdict, text;
  if (bav === null) {
    verdict = sav >= SAV_STRONG ? "good" : sav < SAV_WEAK ? "poor" : "mixed";
    text = `Ashtakavarga: Rahu and Ketu have no BAV of their own; this rasi has ${sav} bindus in the SAV, ${savWord}, so ${verdict === "good" ? "the transit's good side is helped and its bad side softened" : verdict === "poor" ? "the transit's troubles are felt more" : "it neither helps nor hinders much"}.`;
  } else {
    verdict = bav >= 5 ? "good" : bav <= 3 ? "poor" : "mixed";
    text = `Ashtakavarga: ${bav} of 8 bindus in its own BAV here, and ${sav} in the SAV (${savWord}). ${verdict === "good" ? "With 5 or more bindus the transit gives good results; a hard transit is much softened." : verdict === "poor" ? "With 3 or fewer bindus the transit gives poor results; even a favourable one gives less." : "With 4 bindus, the middle, the transit's usual reading stands."}`;
  }
  return { bav, sav, verdict, text };
}
