// Dasa analysis after P.V.R. Narasimha Rao, "Vedic Astrology: An Integrated Approach", Part 2, ch. 16-18,
// summarised in our own words. The calculations follow PyJHora (AGPL-3.0), which implements the same book:
//   - Vimsottari from the 1st, 4th, 5th or 8th star (§16.4) and which one the book prefers for this chart (§16.5.2);
//   - Ashtottari (ch. 17): mahadasas as PyJHora; antardasas as the book (from the next lord, ending with the dasa lord);
//   - Narayana dasa (ch. 18) of the rasi chart and of the divisional chart of each area of life (§18.5), with
//     antardasas; the seed and the stronger co-lords by the §15.5 rules (yogas.js strongerRasi / dasaOwner).
// The readings of the running periods are the book's rules applied to this chart; combining them into one view of
// the current period is the site's own step.

import { strongerRasi, dasaOwner, narayanaLength } from "./yogas.js?v=76";
import { vargaSign } from "./vargas.js?v=76";
import { bhavaArudhas } from "./arudhas.js?v=76";
import { longevity } from "./longevity.js?v=76";
import { baadhakaHarm, baadhakaSays, BAADHAKA_MARK } from "./functional.js?v=76";
import { balaOf, groupLeader, capacity, capacityWord } from "./shadbala.js?v=76";

export const PVR16 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 16–18";
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const STARS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha",
  "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula",
  "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const OWNERS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
const ODD_FOOTED = [0, 1, 2, 6, 7, 8];
const ONE_STAR = 360 / 27;
const m12 = (x) => ((x % 12) + 12) % 12;
const rel = (from, s) => m12(s - from) + 1;              // house of rasi s counted from rasi `from`
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th"); // n is 1-12 here
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const EXALTED = 4, OWN = 5, DEBILITATED = 0;
// Rasi drishti: movable rasis aspect the fixed ones except the next; fixed the movable except the previous; dual the other duals.
export const rasiAspects = (a, b) => {
  if (a === b) return false;
  const t = (s) => s % 3; // 0 movable, 1 fixed, 2 dual
  if (t(a) === 0) return t(b) === 1 && b !== (a + 1) % 12;
  if (t(a) === 1) return t(b) === 0 && b !== (a + 11) % 12;
  return t(b) === 2;
};

// ------------------------------------------------------------------ positions in a chart
// { L: [sign, deg], P: [[sign, deg] x 9] } for the rasi chart (n = 1) or the Dn chart (PyJHora: deg = lon·n mod 30).
export function positions(chart, n = 1) {
  const at = (sign, deg) => (n === 1 ? [sign, deg] : [vargaSign(n, sign, deg), (deg * n) % 30]);
  return { n, L: at(chart.lagna.sign, chart.lagna.lon % 30), P: chart.planets.map((p) => at(p.sign, p.lon % 30)) };
}

// ------------------------------------------------------------------ period dates
// Ends as PyJHora: the real (Sun-return) end of each period, guarded by the average year; sub-periods chained, the
// last one ending exactly with its parent.
export function endOf(engine, chart, start, years) {
  if (years <= 0) return start;
  const naive = start + years * chart.dasha.year_length;
  const real = engine.dasaEndJd(start, chart.input.tz, years);
  return Math.abs(real - naive) > 30 ? naive : real;
}
export function split(engine, chart, start, end, years, parts) { // parts: [[key, weight], ...] summing to 1
  const out = [];
  let cursor = start;
  parts.forEach(([key, w], i) => {
    const y = years * w;
    let e;
    if (i === parts.length - 1) e = end;
    else if (y * chart.dasha.year_length < 1) e = cursor + (end - start) * w;
    else e = endOf(engine, chart, cursor, y);
    out.push({ key, start: cursor, end: e, years: y });
    cursor = e;
  });
  return out;
}
export const dated = (engine, x) => Object.assign(x, { start_date: engine.dateOf(x.start), end_date: engine.dateOf(x.end) });
export const nowJd = (chart, nowMs = Date.now()) => nowMs / 86400000 + 2440587.5 + chart.input.tz / 24;
export const running = (arr, t) => arr.find((x) => x.start <= t && t < x.end) || null;

// ------------------------------------------------------------------ Narayana dasa (ch. 18)
// Order of the dasas from the seed (Table 40): movable seed one rasi at a time, fixed every 6th, dual by trines;
// forward when the 9th from the seed is odd-footed. Shani in the seed: forward, one at a time. Ketu in the seed:
// the direction reversed (PyJHora checks Ketu first when both are there).
const DUAL_STEPS = [0, 4, 8, 9, 1, 5, 6, 10, 2, 3, 7, 11];
export function narayanaProgression(seed, P) {
  let dir = ODD_FOOTED.includes((seed + 8) % 12) ? 1 : -1, type = seed % 3;
  if (P[8][0] === seed) dir = -dir;
  else if (P[6][0] === seed) { dir = 1; type = 0; }
  return Array.from({ length: 12 }, (_, i) => m12(seed + dir * (type === 0 ? i : type === 1 ? 5 * i : DUAL_STEPS[i])));
}
// Antardasas (§18.3): from the rasi holding the lord of the stronger of the dasa rasi and its 7th; forward from an odd
// rasi, backward from an even one; Shani in that stronger rasi makes it forward, Ketu there reverses it.
export function antarOrder(tables, pos, rasi) {
  const [seed] = strongerRasi(tables, pos.L, pos.P, rasi, (rasi + 6) % 12);
  const start = pos.P[dasaOwner(tables, pos.L, pos.P, seed)][0];
  let dir = start % 2 === 0 ? 1 : -1;
  if (pos.P[6][0] === seed) dir = 1;
  if (pos.P[8][0] === seed) dir = -dir;
  return { seed, order: Array.from({ length: 12 }, (_, i) => m12(start + dir * i)) };
}
// The Narayana dasa of the Dn chart (n = 1: the rasi chart). Two cycles of 12 dasas, each with 12 equal antardasas.
export function narayana(chart, tables, engine, n = 1) {
  const pos = positions(chart, n);
  let from, seed, rule, seedHouseInfo = null;
  if (n === 1) {
    from = pos.L[0];
  } else { // §18.5: the nth house of the rasi chart, its (stronger) lord, and the rasi that lord holds in the Dn chart
    const d1 = positions(chart, 1), seedHouse = (d1.L[0] + n - 1) % 12;
    const lord = dasaOwner(tables, d1.L, d1.P, seedHouse);
    from = pos.P[lord][0];
    seedHouseInfo = { house: ((n - 1) % 12) + 1, sign: seedHouse, lord };
  }
  [seed, rule] = strongerRasi(tables, pos.L, pos.P, from, (from + 6) % 12);
  const order = narayanaProgression(seed, pos.P);
  const len1 = order.map((r) => narayanaLength(tables, pos.L, pos.P, r));
  const antar = {};
  const mahas = [];
  let start = chart.jd;
  [len1, len1.map((y) => Math.max(0, 12 - y))].forEach((lens, cycle) => {
    order.forEach((r, i) => {
      const years = lens[i], end = endOf(engine, chart, start, years);
      antar[r] = antar[r] || antarOrder(tables, pos, r);
      const m = dated(engine, { rasi: r, name: RASI[r], years, cycle: cycle + 1, start, end, antarSeed: antar[r].seed });
      m.antars = split(engine, chart, start, end, years, antar[r].order.map((a) => [a, 1 / 12]))
        .map((a) => dated(engine, { rasi: a.key, name: RASI[a.key], start: a.start, end: a.end, years: a.years }));
      mahas.push(m);
      start = end;
    });
  });
  return { n, pos, from, seed, seedRule: rule, fromSeventh: seed !== from, seedHouse: seedHouseInfo, order, mahas };
}

// ------------------------------------------------------------------ Ashtottari (ch. 17)
// Arcs of the zodiac (from Ardra) and years: Surya 6, Chandra 15, Mangal 8, Budha 17, Shani 10, Guru 19, Rahu 12, Shukra 21.
const ASHT = [[0, 5, 4, 6], [1, 9, 3, 15], [2, 12, 4, 8], [3, 16, 3, 17], [6, 19, 3, 10], [4, 22, 3, 19], [7, 25, 4, 12], [5, 2, 3, 21]]; // lord, first star, stars, years
// The arc holding Chandra and the part of it already run at birth (Ex. 59: 24° Simha gives Chandra, 0.6 run, 6 years left).
export function ashtottariStart(moon) {
  const k = ASHT.findIndex(([, s, c]) => ((Math.floor(moon / ONE_STAR) - s + 27) % 27) < c);
  const [, s0, c0] = ASHT[k];
  return { k, done: (((moon - s0 * ONE_STAR) % 360) + 360) % 360 / (c0 * ONE_STAR) };
}
export function ashtottari(chart, engine) {
  const moon = chart.planets[1].lon, tz = chart.input.tz;
  const { k, done } = ashtottariStart(moon), [lord0, , , y0] = ASHT[k];
  let start = engine.dasaStartJd(chart.jd, tz, done, y0);
  const mahas = [];
  for (let i = 0; i < 8; i++) {
    const [lord, , , years] = ASHT[(k + i) % 8], end = endOf(engine, chart, start, years);
    const seq = Array.from({ length: 8 }, (_, j) => ASHT[(k + i + 1 + j) % 8]); // from the next lord; the dasa lord last
    const m = dated(engine, { lord, name: NAMES[lord], years, start, end });
    m.antars = split(engine, chart, start, end, years, seq.map(([l, , , y]) => [l, y / 108]))
      .map((a) => dated(engine, { lord: a.key, name: NAMES[a.key], start: a.start, end: a.end }));
    mahas.push(m);
    start = end;
  }
  // When it applies (§17.2.3): (1) always; (2) Rahu, not in the Lagna, in a kendra or trikona from the Lagna lord;
  // (3) a day birth in the dark half or a night birth in the bright half (day: Surya above the horizon, in H7-H12).
  const P = chart.planets, L = chart.lagna.sign, ll = P[OWNERS[L]].sign, ra = P[7].sign;
  const view2 = ra !== L && [1, 4, 5, 7, 9, 10].includes(rel(ll, ra));
  const day = P[0].house >= 7, bright = (((P[1].lon - P[0].lon) % 360) + 360) % 360 < 180;
  const view3 = (day && !bright) || (!day && bright);
  return { mahas, balance: { lord: lord0, name: NAMES[lord0], years: y0 * (1 - done) }, view2, view3, day, bright };
}

// ------------------------------------------------------------------ Vimsottari variations (§16.4-16.5.2)
// The rasi of the kth star from Chandra's, in the same pada as Chandra (§16.5.2).
function starRasi(moon, k) {
  const nak = Math.floor(moon / ONE_STAR), pada = Math.floor((moon % ONE_STAR) / (ONE_STAR / 4));
  const star = (nak + k - 1) % 27;
  return { star, name: STARS[star], rasi: Math.floor((star * ONE_STAR + (pada + 0.5) * ONE_STAR / 4) / 30) };
}
export function vimsottariChoice(chart, tables, lv = longevity(chart, tables)) {
  const moon = chart.planets[1].lon, M = chart.planets[1].sign, pos = positions(chart, 1);
  const s5 = starRasi(moon, 5), s4 = starRasi(moon, 4), s8 = starRasi(moon, 8);
  // General results: the utpanna (5th) star when its rasi is stronger than Chandra's.
  let general = 1, generalWhy;
  if (s5.rasi === M) generalWhy = `the 5th star, ${s5.name}, falls in Chandra's own rasi, so the dasa runs from the birth star`;
  else {
    const [w, rule] = strongerRasi(tables, pos.L, pos.P, M, s5.rasi);
    general = w === s5.rasi ? 5 : 1;
    generalWhy = `${RASI[w]} (${w === M ? "Chandra's rasi" : `the rasi of the 5th star, ${s5.name}`}) is the stronger of ${RASI[M]} and ${RASI[s5.rasi]} (rule ${rule} of §15.5.2)`;
  }
  // Longevity: of Chandra's rasi and the rasis of the 4th and 8th stars, the strongest, where the aspect (rasi drishti)
  // of marakas (ch. 14) and natural malefics adds strength: here one point for each graha
  // in the rasi and one for each maraka or malefic aspecting it (the site's reading of §16.5.2); a tie goes to the
  // stronger rasi by §15.5.2 (Ex. 58: Simha, with three grahas, beats Vrishabha and Kataka).
  const marakas = new Set(lv.marakas.map((m) => m.id));
  const bad = (id) => marakas.has(id) || [0, 2, 6, 7, 8].includes(id);
  const score = (r) => chart.planets.filter((p) => p.sign === r).length + chart.planets.filter((p) => bad(p.id) && rasiAspects(p.sign, r)).length;
  const cands = [[1, M], [4, s4.rasi], [8, s8.rasi]].map(([k, r]) => ({ k, r, s: score(r) }));
  const top = Math.max(...cands.map((c) => c.s));
  const best = cands.filter((c) => c.s === top).reduce((a, b) => (a.r === b.r ? a : strongerRasi(tables, pos.L, pos.P, a.r, b.r)[0] === b.r ? b : a));
  return { general, generalWhy, longevity: best.k, longevityWhy: cands.map((c) => `${RASI[c.r]} ${c.s}`).join(", "),
    stars: { 4: s4, 5: s5, 8: s8 } };
}

// ------------------------------------------------------------------ readings of the running periods
// Natural benefics and malefics as PyJHora finds them for this chart (Chandra by paksha, Budha by association).
export function natures(chart) {
  const F = chart.found || {};
  const ben = new Set((F.benefics || [4, 5]).filter((x) => typeof x === "number"));
  return { ben, mal: new Set([0, 1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !ben.has(x))) };
}
const dignity = (tables, id, sign) => {
  if (id > 6) return "";
  const s = tables.house_strengths_of_planets[id][sign];
  return s === EXALTED ? "exalted" : s === OWN ? "in its own rasi" : s === DEBILITATED ? "debilitated" : "";
};
// Which yogas a graha takes part in, by the reference the book (Rath's tripod, §16.5.3) gives them in the dasas:
// Ravi yogas (Vesi, Vosi, Ubhayachari: grahas other than Chandra, Rahu, Ketu in the 2nd or 12th from Surya; Budha with
// Surya) in its mahadasa, Chandra yogas (Sunapha, Anapha, Durudhara: grahas other than Surya, Rahu, Ketu in the 2nd or
// 12th from Chandra; Chandra-Mangala; Adhi: benefics in the 6th, 7th or 8th from Chandra) in its antardasa, other yogas
// such as raja yogas in its pratyantardasa.
function yogaRoles(chart) {
  const P = chart.planets, s = (id) => P[id].sign, ravi = {}, chandra = {}, raja = {};
  const add = (o, id, name) => (o[id] = o[id] || []).includes(name) || o[id].push(name);
  [2, 3, 4, 5, 6].forEach((id) => {
    if (rel(s(0), s(id)) === 2) add(ravi, id, "Vesi"); if (rel(s(0), s(id)) === 12) add(ravi, id, "Vosi");
  });
  if (s(3) === s(0)) add(ravi, 3, "Budha-Aditya");
  [2, 3, 4, 5, 6].forEach((id) => {
    if (rel(s(1), s(id)) === 2) add(chandra, id, "Sunapha"); if (rel(s(1), s(id)) === 12) add(chandra, id, "Anapha");
  });
  if (s(2) === s(1)) add(chandra, 2, "Chandra-Mangala");
  [3, 4, 5].forEach((id) => { if ([6, 7, 8].includes(rel(s(1), s(id)))) add(chandra, id, "Adhi"); });
  // A raja yoga of two or more grahas: the one with the highest shadbala leads it and gives its results (PVR ch. 15.2);
  // the others are marked "led by" it and count half in their own periods.
  const R = chart.found?.raja || {};
  for (const [k, pairs] of Object.entries(R)) for (const pr of pairs) {
    const name = k.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()).replace(" Raja Yoga", " raja yoga").replace("Vipareetha", "Vipareeta");
    const lead = groupLeader(chart, pr);
    for (const id of pr) add(raja, id, lead !== null && lead !== id ? `${name} (led by ${NAMES[lead]}, the stronger by shadbala)` : name);
  }
  return { ravi, chandra, raja };
}
const HOUSE_WORD = { 1: "self and health", 2: "family and wealth", 3: "courage and initiatives", 4: "home and comforts", 5: "intellect, children and favour",
  6: "enemies, illness and service", 7: "partnership and spouse", 8: "obstacles and sudden events", 9: "fortune and dharma", 10: "work and status",
  11: "gains and friends", 12: "losses, expenses and distance" };
// A graha's place from a reference rasi: kendras, trikonas and the 11th help; the 8th and 12th hurt; the 3rd and 6th
// help malefics and hurt benefics.
function placeFrom(id, ref, sign, nat) {
  const h = rel(ref, sign);
  if ([1, 4, 5, 7, 9, 10, 11].includes(h)) return [h, 1];
  if (h === 2) return [h, 0.5];
  if (h === 8 || h === 12) return [h, -1];
  return [h, nat.mal.has(id) ? 0.5 : -0.5]; // 3, 6
}
// How fully a graha gives its results in its period: its Real strength (strength.js, the score of the Grahas section), from
// -1 (0%) to 1 (100%). It already holds the dignity, the bhava from the Lagna, the shadbala, the navamsa and the
// afflictions, so where it is known it takes the place of the separate marks for those. null when it is not worked out.
export const strengthMark = (chart, id) => (chart.real?.[id] ? (chart.real[id].score - 50) / 50 : null);
export const strengthSays = (chart, id) => { const r = chart.real[id];
  return `its Real strength is ${r.score}% (${r.verdict}${r.severe ? ", severely afflicted" : r.afflicted ? ", afflicted" : r.wellDisposed ? ", well disposed" : ""}), so it gives its results ${r.score >= 70 ? "fully" : r.score >= 45 ? "in fair measure" : "only weakly"}`; };
// The strength of a rasi in its dasa: the Real strength of its lord and of the grahas in it. mark runs from -1 to 1 (the
// lord 0.6, the grahas in it 0.4 together; the lord alone when the rasi is empty). null when it is not worked out.
export function rasiStrength(chart, tables, r) {
  if (!chart.real) return null;
  const d1 = positions(chart, 1), lord = dasaOwner(tables, d1.L, d1.P, r), occ = chart.planets.filter((p) => p.sign === r).map((p) => p.id);
  const lm = strengthMark(chart, lord), om = occ.length ? occ.reduce((a, id) => a + strengthMark(chart, id), 0) / occ.length : null;
  const say = (id) => `${NAMES[id]} ${chart.real[id].score}% (${chart.real[id].verdict})`;
  return { lord, occ, lordMark: lm, occMark: om, mark: om === null ? lm : 0.6 * lm + 0.4 * om,
    text: `its lord ${say(lord)}${occ.length ? `; it holds ${list(occ.map(say))}` : "; no graha in it"}` };
}
function lordNote(chart, tables, id) {
  const fa = (chart.fa || [])[id] || {}, d = dignity(tables, id, chart.planets[id].sign);
  const bits = [];
  if (d) bits.push(d);
  if (fa.yogakaraka) bits.push("the yogakaraka for this Lagna");
  else if (fa.nature) bits.push(`a functional ${fa.nature}`);
  if (fa.yogadaPower) bits.push("a yogada for power"); if (fa.yogadaMoney) bits.push("a yogada for money");
  const bh = baadhakaHarm(chart, id);
  if (bh) bits.push(baadhakaSays(bh));
  // The light of the dasa lord (subathuvam.js): strength says how fully it gives, this says whether it is good or harmful.
  // Only when chart.lightTone is set (by the tests): it did not pass (tools/subathuvam_lives.mjs). The Real strength holds the light already.
  const lt = chart.lightTone ? chart.real?.[id]?.light : null;
  if (lt) bits.push(`${lt.label.toLowerCase()} by Aditya Guruji's subathuvam`);
  const s = (chart.real ? 0 : d === "exalted" || d === "in its own rasi" ? 0.5 : d === "debilitated" ? -0.5 : 0) // dignity is part of the Real strength
    + (fa.yogakaraka ? 0.5 : fa.nature === "benefic" ? 0.3 : fa.nature === "malefic" ? -0.3 : 0) + (bh ? BAADHAKA_MARK[bh.level] : 0) + (lt ? lt.tone : 0);
  return { bits, s };
}
const toneWord = (s) => (s >= 1 ? "good" : s <= -0.5 ? "hard" : "mixed");

// The Vimsottari periods running now, read by Rath's tripod: the mahadasa from Surya, the antardasa from Chandra and
// from the mahadasa lord, the pratyantardasa from the Lagna.
export function vimsottariReading(chart, tables, dasha, t = nowJd(chart), lv = longevity(chart, tables)) {
  const maha = running(dasha.mahas, t);
  if (!maha) return null;
  const bhukti = running(maha.bhuktis, t);
  const Y = tables.vimsottari_years, seq = [0, 1, 2, 7, 4, 6, 3, 8, 5];
  // Pratyantardasas: the bhukti divided in the same order from its lord, in proportion to the dasa years.
  const pl = Array.from({ length: 9 }, (_, i) => seq[(seq.indexOf(bhukti.lord) + i) % 9]);
  let c = bhukti.start;
  const pds = pl.map((l) => { const e = c + (bhukti.end - bhukti.start) * Y[l] / 120; const x = { lord: l, name: NAMES[l], start: c, end: e }; c = e; return x; });
  const pd = running(pds, t);
  const nat = natures(chart), roles = yogaRoles(chart), P = chart.planets;
  const level = (id, refSign, refName, yogas, kind) => {
    const [h, s0] = placeFrom(id, refSign, P[id].sign, nat), ln = lordNote(chart, tables, id);
    // Where the lord stands in the birth chart itself (a period gives the results of its lord as it stands there):
    // a dusthana from the Lagna takes away, a kendra or trikona adds (site's weights).
    const hL = rel(chart.lagna.sign, P[id].sign), natal = [6, 8, 12].includes(hL) ? -0.5 : [1, 4, 5, 7, 9, 10].includes(hL) ? 0.3 : 0;
    // Its shadbala (PVR ch. 15.2: strength decides how fully a graha gives its results): (ratio - 1) x 0.4, at most ±0.4.
    const sb = balaOf(chart, id), cap = 0.4 * capacity(sb);
    const yb = yogas ? (yogas.every((y) => y.includes("(led by")) ? 0.25 : 0.5) : 0;
    const mark = strengthMark(chart, id);
    const s = s0 + ln.s + yb + (mark === null ? natal + cap : mark);
    const own = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((hh) => OWNERS[(chart.lagna.sign + hh - 1) % 12] === id || (id === 7 && (chart.lagna.sign + hh - 1) % 12 === 10) || (id === 8 && (chart.lagna.sign + hh - 1) % 12 === 7));
    const text = `${NAMES[id]} is in the ${ord(h)} from ${refName} (${HOUSE_WORD[h]})${ln.bits.length ? "; it is " + list(ln.bits) : ""}`
      + `; in the birth chart it sits in H${hL}${natal < 0 ? ", a dusthana, which takes from the period" : natal > 0 ? ", a kendra or trikona, which adds to it" : ""}`
      + (own.length ? `; from the Lagna it rules ${list(own.map((x) => "H" + x))}` : "")
      + (mark !== null ? `; ${strengthSays(chart, id)}` : sb ? `; ${capacityWord(sb)}` : "")
      + (yogas ? `; it takes part in ${list(yogas)}, whose results come in this ${kind}` : "") + ".";
    return { id, name: NAMES[id], house: h, score: s, tone: toneWord(s), text };
  };
  const out = {
    maha: { ...maha, read: level(maha.lord, P[0].sign, "Surya", roles.ravi[maha.lord], "mahadasa") },
    bhukti: { ...bhukti, read: level(bhukti.lord, P[1].sign, "Chandra", roles.chandra[bhukti.lord], "antardasa") },
    pd: pd && { ...pd, start_date: null, read: level(pd.lord, chart.lagna.sign, "the Lagna", roles.raja[pd.lord], "pratyantardasa") },
  };
  if (bhukti.lord !== maha.lord) { // the mahadasa lord as a temporary lagna for the antardasa
    const [h] = placeFrom(bhukti.lord, P[maha.lord].sign, P[bhukti.lord].sign, nat);
    out.bhukti.fromMaha = `${bhukti.name} is in the ${ord(h)} from the dasa lord ${maha.name}${[6, 8, 12].includes(h) ? ", which strains the period" : [1, 4, 5, 7, 9, 10, 11].includes(h) ? ", which supports the period" : ""}.`;
    out.bhukti.read.score += [6, 8, 12].includes(h) ? -0.3 : [1, 4, 5, 7, 9, 10, 11].includes(h) ? 0.3 : 0;
    // The Lagna lord and the 8th lord running together while they are joined in a dusthana: the period brings that
    // house's troubles home to the person (enemies, confinement, illness in H6; sudden reverses in H8; loss in H12).
    const L = chart.lagna.sign, lord1 = OWNERS[L], lord8 = OWNERS[(L + 7) % 12], pair = [maha.lord, bhukti.lord];
    const hj = rel(L, P[maha.lord].sign);
    if (pair.includes(lord1) && pair.includes(lord8) && lord1 !== lord8 && P[maha.lord].sign === P[bhukti.lord].sign && [6, 8, 12].includes(hj)) {
      out.bhukti.read.score -= 1.3;
      out.bhukti.fromMaha += ` The Lagna lord and the 8th lord run together here and are joined in H${hj}, a dusthana: ${hj === 6 ? "enemies, litigation, confinement or illness" : hj === 8 ? "sudden reverses and danger" : "losses and confinement"} can come home to the person.`;
    }
    out.bhukti.read.tone = toneWord(out.bhukti.read.score);
  }
  // Marakas (ch. 14, §16.6.2).
  const mk = new Set(lv.marakas.map((m) => m.id));
  out.marakas = [...mk];
  out.marakaNow = [maha.lord, bhukti.lord].every((x) => mk.has(x));
  out.pds = pds.map((x) => ({ ...x }));
  return out;
}

// Parasara's rules for a Narayana dasa (§18.4), with the dasa lagna and the paaka rasi.
function dasaLagnaRules(chart, tables, DL) {
  const P = chart.planets, nat = natures(chart), from = (id) => rel(DL, P[id].sign), d1 = positions(chart, 1);
  const lordOf = (s) => dasaOwner(tables, d1.L, d1.P, s);
  const good = [], bad = [];
  const who = (ids) => list(ids.map((i) => NAMES[i]));
  const at = (hs, set) => P.filter((p) => set.has(p.id) && hs.includes(from(p.id))).map((p) => p.id);
  let x;
  if ((x = at([3, 6], nat.mal)).length) good.push(`malefics in the 3rd or 6th (${who(x)}): success in ventures`);
  if ((x = at([3, 6], nat.ben)).length) bad.push(`benefics in the 3rd or 6th (${who(x)}): efforts can fail`);
  if ((x = at([1, 5, 9, 8], nat.ben)).length) good.push(`benefics in a trine or the 8th (${who(x)}): happiness and success`);
  if ((x = at([1, 5, 9, 8], nat.mal)).length) bad.push(`malefics in a trine or the 8th (${who(x)}): obstacles and unhappiness`);
  if ((x = P.filter((p) => from(p.id) === 11).map((p) => p.id)).length) good.push(`${who(x)} in the 11th: gains`);
  if ([8, 12].includes(from(7))) bad.push(`Rahu in the ${ord(from(7))}: constant fear or anxiety`);
  if ((x = at([4], nat.mal)).length) bad.push(`malefics in the 4th (${who(x)}): discomfort at home and in the mind`);
  if ((x = at([4], nat.ben)).length) good.push(`benefics in the 4th (${who(x)}): happiness and comforts`);
  if ((x = at([2, 5], nat.ben)).length) good.push(`benefics in the 2nd or 5th (${who(x)}): good name and favour from those in authority`);
  if ((x = at([2, 5], nat.mal)).length) bad.push(`malefics in the 2nd or 5th (${who(x)}): trouble with reputation and authority`);
  const lord = lordOf(DL), paaka = P[lord].sign;
  [1, 4, 5, 7, 9, 10].forEach((h) => {
    const l = lordOf((DL + h - 1) % 12), d = dignity(tables, l, P[l].sign);
    if (d === "exalted" || d === "in its own rasi") good.push(`the ${h === 1 ? "dasa lagna lord" : ord(h) + " lord"} ${NAMES[l]} is ${d}: excellent results`);
    if (d === "debilitated") bad.push(`the ${h === 1 ? "dasa lagna lord" : ord(h) + " lord"} ${NAMES[l]} is debilitated`);
  });
  [6, 8, 12].forEach((h) => { const l = lordOf((DL + h - 1) % 12); if (dignity(tables, l, P[l].sign) === "debilitated") good.push(`the ${ord(h)} lord ${NAMES[l]} is debilitated, which is good`); });
  const mal7 = (r) => P.filter((p) => nat.mal.has(p.id) && p.sign === (r + 6) % 12).map((p) => p.id);
  if ((x = [...new Set([...mal7(DL), ...mal7(paaka)])]).length) bad.push(`malefics (${who(x)}) in the 7th from the dasa lagna or the paaka rasi: strain in marriage`);
  const strongIn = (r) => P.filter((p) => p.sign === r && ["exalted", "in its own rasi"].includes(dignity(tables, p.id, r))).map((p) => p.id);
  if ((x = [...new Set([...strongIn(DL), ...strongIn(paaka)])]).length) good.push(`${who(x)} exalted or in its own rasi in the dasa lagna or paaka rasi: all-round success and wealth`);
  const ld = dignity(tables, lord, paaka);
  const ls = ld === "exalted" || ld === "in its own rasi" ? 1 : ld === "debilitated" ? -1 : [6, 8, 12].includes(rel(DL, paaka)) ? -0.5 : [1, 4, 5, 7, 9, 10].includes(rel(DL, paaka)) ? 0.5 : 0;
  const lm = strengthMark(chart, lord), place = [6, 8, 12].includes(rel(DL, paaka)) ? -0.5 : [1, 4, 5, 7, 9, 10].includes(rel(DL, paaka)) ? 0.5 : 0;
  // Where the Real strength is known it stands for the dignity of the dasa lagna lord (the key to the dasa, §18.4), here and
  // in the rules above, so that the dignity counts once.
  const own = ld === "exalted" || ld === "in its own rasi" ? 1 : ld === "debilitated" ? -1 : 0;
  const sc = lm === null ? 0.35 * (good.length - bad.length) + ls : 0.35 * (good.length - bad.length - own) + place + lm;
  return { lord, paaka, lordText: `The dasa lagna lord ${NAMES[lord]} is in ${RASI[paaka]} (the paaka rasi, ${ord(rel(DL, paaka))} from the dasa lagna)${ld ? ", " + ld : ""}.`,
    good, bad, score: sc };
}

export function narayanaReading(chart, tables, nd, t = nowJd(chart)) {
  const maha = running(nd.mahas, t);
  if (!maha) return null;
  const antar = running(maha.antars, t);
  const DL = nd.fromSeventh ? (maha.rasi + 6) % 12 : maha.rasi;
  const rules = dasaLagnaRules(chart, tables, DL);
  // Natal references (§18.4): A10, UL (A12), GL, A3 and the arudha lagna.
  const ar = bhavaArudhas(chart, tables, 1).A, GL = chart.gl?.sign;
  const refs = [], aRefs = [];
  if (ar[9] === maha.rasi) refs.push("it holds the rajya pada (A10): success in career");
  if (ar[11] === maha.rasi) refs.push("it holds the upapada (UL): marriage can come");
  if ([1, 6].includes(rel(ar[11], maha.rasi))) refs.push(`it is the ${ord(rel(ar[11], maha.rasi))} from the upapada: troubles in marriage`);
  if (GL === maha.rasi) refs.push("it holds the ghatika lagna (GL): power and position");
  if (ar[0] === maha.rasi) refs.push("it holds the arudha lagna (AL): one's image is in focus");
  let aText = "", aScore = 0;
  if (antar) {
    const h = rel(maha.rasi, antar.rasi), occ = chart.planets.filter((p) => p.sign === antar.rasi).map((p) => p.name);
    aScore = [1, 4, 5, 7, 9, 10, 11].includes(h) ? 0.5 : [6, 8, 12].includes(h) ? -0.5 : 0;
    if (GL != null && (GL === antar.rasi || rasiAspects(GL, antar.rasi))) { aRefs.push("it is joined or aspected by the GL: promotion or a rise"); aScore += 0.3; }
    const as = rasiStrength(chart, tables, antar.rasi); if (as) aScore += 0.3 * as.mark; // the lord of the antardasa rasi and the grahas in it
    if (antar.rasi === ar[11] || rasiAspects(antar.rasi, ar[11])) aRefs.push("it holds or aspects the upapada: marriage matters come up");
    if (antar.rasi === ar[2] || rasiAspects(antar.rasi, ar[2])) aRefs.push("it holds or aspects A3: boldness, initiatives, writing or weapons");
    if (antar.rasi === ar[9] || rasiAspects(antar.rasi, ar[9])) aRefs.push("it holds or aspects the rajya pada (A10): career matters come up");
    aText = `${antar.name} is the ${ord(h)} from the dasa rasi (${HOUSE_WORD[h]})${occ.length ? ` and holds ${list(occ)}` : ""}.`
      + (aRefs.length ? " " + aRefs.map((r) => "It " + r.replace(/^it /, "")).join(". ") + "." : "");
  }
  // Thirds (§18.4): the rasi, then its lord, then its occupants and aspecters dominate.
  const third = Math.min(2, Math.floor(((t - maha.start) / Math.max(1e-9, maha.end - maha.start)) * 3));
  const occ = chart.planets.filter((p) => p.sign === maha.rasi || rasiAspects(p.sign, maha.rasi)).map((p) => p.name);
  const thirdText = [`the first third, where the rasi ${maha.name} itself gives its results`,
    `the middle third, where its lord ${NAMES[rules.lord]} gives his results`,
    `the last third, where the grahas in or aspecting it (${occ.length ? list(occ) : "none"}) dominate`][third];
  // The grahas in the dasa rasi, by their Real strength: half the weight of the lord.
  const strength = rasiStrength(chart, tables, maha.rasi), held = strength && strength.occMark !== null ? 0.5 * strength.occMark : 0;
  const score = rules.score + held + refs.filter((r) => !r.includes("troubles")).length * 0.3 - refs.filter((r) => r.includes("troubles")).length * 0.5;
  return { maha, antar, DL, rules, refs, aRefs, aText, third, thirdText, strength, score, tone: toneWord(score), aTone: toneWord(score * 0.5 + aScore + (aRefs.length ? 0.2 : 0)) };
}

// The Narayana dasa of each area's divisional chart (§18.5), read by the house of the dasa and antardasa rasis from
// that chart's Lagna, the grahas in them, and for the D9 the book's marriage rules from the upapada.
const AREA_VARGA = [["career", 10, "career"], ["marriage", 9, "marriage and married life"], ["children", 7, "children"], ["property", 4, "home, residence and living abroad"],
  ["education", 24, "learning"], ["parents", 12, "the parents"], ["vehicles", 16, "vehicles and comforts"]];
export function vargaNarayana(chart, tables, engine, t = nowJd(chart)) {
  const nat = natures(chart);
  return AREA_VARGA.map(([key, n, what]) => {
    const nd = narayana(chart, tables, engine, n), maha = running(nd.mahas, t);
    if (!maha) return null;
    const antar = running(maha.antars, t), pos = nd.pos, Ln = pos.L[0];
    const judge = (r) => {
      const h = rel(Ln, r), occ = pos.P.map((x, id) => (x[0] === r ? id : -1)).filter((id) => id >= 0);
      let s = [1, 4, 5, 7, 9, 10, 11].includes(h) ? 0.6 : [6, 8, 12].includes(h) ? -0.6 : 0;
      s += occ.reduce((a, id) => a + (nat.ben.has(id) ? 0.3 : -0.2), 0);
      const why = [`the ${ord(h)} from the D${n} Lagna`];
      if (occ.length) why.push(`holds ${list(occ.map((id) => NAMES[id]))}`);
      if (n === 9) { // §18.5, Ex. 72: D9 Lagna, 1st/3rd/8th from UL favour marriage; 6th from Lagna, 2nd/7th from UL trouble
        const ul = bhavaArudhas(chart, tables, 9).A[11], hu = rel(ul, r);
        if (h === 1 || [1, 3, 8].includes(hu)) { s += 0.6; why.push(h === 1 ? "the D9 Lagna itself, favourable for marriage" : `the ${ord(hu)} from the D9 upapada, favourable for marriage`); }
        if (h === 6 || [2, 7].includes(hu)) { s -= 0.6; why.push(h === 6 ? "the 6th from the D9 Lagna, trouble in marriage" : `the ${ord(hu)} from the D9 upapada, trouble in marriage`); }
      }
      // The Real strength of the rasi's lord, a little (the site's own step: the book's rules here do not ask for it).
      const l = dasaOwner(tables, pos.L, pos.P, r), lm = strengthMark(chart, l);
      if (lm !== null) { s += 0.3 * lm; why.push(`its lord ${NAMES[l]} is ${chart.real[l].verdict} (${chart.real[l].score}%)`); }
      return { s, why };
    };
    const jm = judge(maha.rasi), ja = antar ? judge(antar.rasi) : { s: 0, why: [] };
    const score = jm.s + 0.6 * ja.s;
    return { key, n, what, nd, maha, antar, jm, ja, score, tone: toneWord(score) };
  }).filter(Boolean);
}

// ------------------------------------------------------------------ health-sensitive periods (ch. 14 with ch. 16-18)
// The Vimsottari dasa of the longevity variation (§16.5.2) with marakas or Rudra ruling both the mahadasa and the
// antardasa (Ex. 56-58), and a Narayana dasa or antardasa of a maraka sthana (the rasis of H2 and H7) or a Trishoola
// rasi. The book uses Shoola dasa for timing death; none of this predicts it, it marks times for care and remedies.
function healthNow(chart, lv, vimL, nd, t) {
  const kill = new Set([...lv.marakas.map((m) => m.id), ...lv.rudras]);
  const notes = [];
  const m = running(vimL.mahas, t), b = m && running(m.bhuktis, t);
  if (m && b && kill.has(m.lord) && kill.has(b.lord))
    notes.push(`the Vimsottari ${m.name}–${b.name} period of the longevity reckoning (until ${b.end_date}) is ruled by two marakas or Rudra`);
  const n = running(nd.mahas, t), a = n && running(n.antars, t);
  const tag = (r) => (lv.sthanas.includes(r) ? `a maraka sthana (H${r === lv.sthanas[0] ? 2 : 7})` : lv.trishoola.includes(r) ? "a Trishoola rasi" : "");
  if (n && tag(n.rasi)) notes.push(`the Narayana dasa of ${n.name} (until ${n.end_date}) is ${tag(n.rasi)}`);
  if (a && tag(a.rasi)) notes.push(`the Narayana antardasa of ${a.name} (until ${a.end_date}) is ${tag(a.rasi)}`);
  return { notes, sensitive: notes.length >= 2 };
}

// ------------------------------------------------------------------ everything for one chart
export function dasaAnalysis(chart, tables, engine, nowMs = Date.now()) {
  const t = nowJd(chart, nowMs);
  const lv = longevity(chart, tables);
  // The site reads Vimsottari from the birth star everywhere (the user's choice, 26 Dec 2026), so that this view and the life
  // timeline show the same periods; choice.general, the book's 1st or 5th star, is only named in a note.
  const choice = vimsottariChoice(chart, tables, lv);
  const vim = {};
  for (const k of new Set([1, choice.longevity])) vim[k] = k === 1 ? chart.dasha : engine.vimsottari(chart, k);
  const nd = narayana(chart, tables, engine, 1);
  const ash = ashtottari(chart, engine);
  const vr = vimsottariReading(chart, tables, chart.dasha, t, lv);
  const nr = narayanaReading(chart, tables, nd, t);
  const am = running(ash.mahas, t), aa = am && running(am.antars, t);
  const areas = vargaNarayana(chart, tables, engine, t);
  const health = healthNow(chart, lv, vim[choice.longevity], nd, t);
  return { t, lv, health, choice, vim, nd, ash, ashNow: am && { maha: am, antar: aa }, vr, nr, areas, combined: combine(vr, nr, areas, chart) };
}

// The site's own synthesis: the current period seen through all the dasas together.
// extra: more votes [label, score, weight] from other dasa systems (app.js adds Sudasa and Kalachakra, rasidasas.js).
export function combine(vr, nr, areas, chart, extra = []) {
  const votes = [];
  if (vr) {
    votes.push(["Vimsottari mahadasa (from Surya)", vr.maha.read.score, 1, vr.maha.lord]); // the 4th entry: the graha whose strength is shown
    votes.push(["Vimsottari antardasa (from Chandra)", vr.bhukti.read.score, 0.8, vr.bhukti.lord]);
    if (vr.pd) votes.push(["Vimsottari pratyantardasa (from the Lagna)", vr.pd.read.score, 0.4, vr.pd.lord]);
  }
  if (nr) {
    votes.push(["Narayana dasa (dasa lagna)", nr.score, 1, undefined, nr.maha.rasi]); // the 5th entry: the rasi whose strength is shown
    if (nr.antar) votes.push(["Narayana antardasa", nr.aTone === "good" ? 1 : nr.aTone === "hard" ? -1 : 0, 0.6, undefined, nr.antar.rasi]);
  }
  votes.push(...extra);
  const w = votes.reduce((a, v) => a + v[2], 0) || 1;
  const avg = votes.reduce((a, v) => a + v[1] * v[2], 0) / w;
  const tones = votes.map((v) => toneWord(v[1]));
  const agree = tones.every((x) => x === tones[0]);
  // Before calling a period extremely good or bad, every dasa system is looked at together and the strongest
  // indicator leads, when at least one other system leans the same way (an extreme reading from one system alone
  // is only noted). The averaging otherwise hides a strong signal, e.g. a Shoola dasa period for care.
  let score = avg, lead = null;
  // Only a main dasa (weight 0.6 or more: maha and antar periods, the rasi dasas, the longevity dasas) can lead; the
  // pratyantardasa and the varga Narayana dasas only confirm.
  const main = votes.filter((v) => v[2] >= 0.6);
  const strongest = main.reduce((a, v) => (Math.abs(v[1]) > Math.abs(a[1]) ? v : a), main[0] || ["", 0, 0]);
  if (Math.abs(strongest[1]) >= 1.5) {
    const same = votes.filter((v) => v !== strongest && v[2] >= 0.5 && Math.sign(v[1]) === Math.sign(strongest[1]) && Math.abs(v[1]) >= 0.5).map((v) => v[0]);
    lead = { what: strongest[0], score: strongest[1], confirmedBy: same };
    if (same.length) score = 0.6 * strongest[1] + 0.4 * avg;
  }
  const tone = toneWord(score);
  const head = { good: "On the whole a supportive period", mixed: "On the whole a mixed period", hard: "On the whole a testing period" }[tone];
  let spread = agree ? "all the dasas agree" : tones.includes("good") && tones.includes("hard") ? "the dasas pull in different directions, so both sides show, each in its own matters" : "the dasas mostly agree";
  if (lead) spread += lead.confirmedBy.length ? `; the strongest indicator, ${lead.what} (${lead.score > 0 ? "very good" : "very hard"}), leads the reading, as ${list(lead.confirmedBy)} lean the same way`
    : `; ${lead.what} reads ${lead.score > 0 ? "very good" : "very hard"} on its own, but no other dasa confirms it, so it does not decide the reading`;
  const byArea = areas.map((a) => {
    const life = (chart.areas || []).find((x) => x.key === a.key)?.life?.now?.[0];
    const lt = life && ["good", "mixed", "hard"].includes(life.tone) ? life.tone : null;
    const v = (x) => ({ good: 1, mixed: 0, hard: -1 }[x]);
    const both = lt ? (v(lt) + v(a.tone)) / 2 : v(a.tone);
    return { key: a.key, what: a.what, n: a.n, narayana: a.tone, vimsottari: lt, tone: both >= 0.5 ? "good" : both <= -0.5 ? "hard" : "mixed",
      agree: !lt || lt === a.tone };
  });
  return { votes, score, avg, lead, tone, head, spread, byArea };
}
