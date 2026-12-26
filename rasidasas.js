// More dasas after P.V.R. Narasimha Rao, "Vedic Astrology: An Integrated Approach", Part 2, ch. 19-24, summarised in
// our own words:
//   - Lagna Kendradi rasi dasa (ch. 19) and Sudasa, the Kendradi dasa from Sree Lagna (ch. 20): material success,
//     money, power and status;
//   - Drigdasa (ch. 21): the growth of spiritual vision;
//   - Niryaana Shoola dasa (ch. 22) and Shoola dasa (ch. 23), with the Shoola dasas of relatives (§23.5): the book's
//     ayur (longevity) dasas. The site uses them only to mark periods that call for care, never to name a time of death;
//   - Kalachakra dasa (ch. 24): the nakshatra-pada dasa that the book reads for how connected one feels to events.
// The rasi dasa lengths are those of Narayana dasa (yogas.js narayanaLength); the stronger rasi is §15.5.2
// (yogas.js strongerRasi). Where the book is silent the choices are the site's and are said so below.

import { strongerRasi, dasaOwner, narayanaLength } from "./yogas.js?v=70";
import { bhavaArudhas } from "./arudhas.js?v=70";
import { chartAshtakavarga } from "./ashtakavarga.js?v=70";
import { longevity, EIGHTH } from "./longevity.js?v=70";
import { positions, endOf, split, dated, running, nowJd, antarOrder, rasiAspects, natures, strengthMark, rasiStrength, vimsottariReading, narayanaReading } from "./dasas.js?v=70";

export const PVR19 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 19–24";
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const ODD_FOOTED = [0, 1, 2, 6, 7, 8];
const ONE_STAR = 360 / 27, PADA = ONE_STAR / 4;
const m12 = (x) => ((x % 12) + 12) % 12;
const rel = (from, s) => m12(s - from) + 1;
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th"); // n is 1-12 here
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const KENDRADI = [1, 4, 7, 10, 2, 5, 8, 11, 3, 6, 9, 12];
const occupants = (chart, r) => chart.planets.filter((p) => p.sign === r).map((p) => p.id);
const inOrAspects = (chart, id, r) => chart.planets[id].sign === r || rasiAspects(chart.planets[id].sign, r);

// ------------------------------------------------------------------ Sree Lagna (special lagnas)
// The Lagna's longitude plus the part of Chandra's nakshatra already run, scaled to the whole zodiac (PyJHora
// drik.sree_lagna: Lagna + 27 × Chandra's distance into its nakshatra).
export function sreeLagna(chart) {
  const into = chart.planets[1].lon % ONE_STAR;
  const lon = (((chart.lagna.lon + into * 27) % 360) + 360) % 360;
  return { lon, sign: Math.floor(lon / 30), deg: lon % 30 };
}

// ------------------------------------------------------------------ a rasi dasa with dates
// order: the 12 rasis; years(r): the dasa length; antar(r): the 12 antardasa rasis; cycles: 1, or 2 for a second
// cycle of 12 − n years (as Narayana dasa); done: the part of the first dasa run before birth (Sudasa).
function build(chart, engine, order, years, antar, { cycles = 1, done = 0 } = {}) {
  const mahas = [];
  const y0 = years(order[0]);
  let start = done > 0 ? engine.dasaStartJd(chart.jd, chart.input.tz, done, y0) : chart.jd;
  const lens1 = order.map(years);
  const all = [lens1];
  if (cycles === 2) all.push(lens1.map((y) => Math.max(0, 12 - y)));
  const ad = {};
  all.forEach((lens, cycle) => {
    order.forEach((r, i) => {
      const y = lens[i];
      if (y <= 0) return;
      const end = endOf(engine, chart, start, y);
      ad[r] = ad[r] || antar(r);
      const m = dated(engine, { rasi: r, name: RASI[r], years: y, cycle: cycle + 1, index: i, start, end });
      m.antars = split(engine, chart, start, end, y, ad[r].map((a) => [a, 1 / 12]))
        .map((a) => dated(engine, { rasi: a.key, name: RASI[a.key], start: a.start, end: a.end, years: a.years }));
      mahas.push(m);
      start = end;
    });
  });
  if (done > 0) mahas[0].left = y0 * (1 - done);
  return mahas;
}
const narayanaAntar = (tables, pos) => (r) => antarOrder(tables, pos, r).order;

// ------------------------------------------------------------------ ch. 19 Lagna Kendradi rasi dasa
// From the stronger of the Lagna and the 7th; forward from an odd rasi, backward from an even one (odd and even
// rasis, not footedness; the Lagna and the 7th are always alike in this); Shani in the seed makes it forward, Ketu
// there reverses it. The kendras from the seed first, then the panapharas, then the apoklimas. The book gives no
// antardasa rule; the site uses Narayana dasa's (§18.3), as the book does for Niryaana Shoola dasa, and a second
// cycle of 12 − n years as in Narayana dasa.
export function kendradi(chart, tables, engine) {
  const pos = positions(chart, 1), L = pos.L[0];
  const [seed, rule] = strongerRasi(tables, pos.L, pos.P, L, (L + 6) % 12);
  let dir = seed % 2 === 0 ? 1 : -1;
  if (pos.P[6][0] === seed) dir = 1;
  if (pos.P[8][0] === seed) dir = -dir;
  const order = KENDRADI.map((h) => m12(seed + dir * (h - 1)));
  const mahas = build(chart, engine, order, (r) => narayanaLength(tables, pos.L, pos.P, r), narayanaAntar(tables, pos), { cycles: 2 });
  return { seed, rule, dir, order, mahas };
}

// ------------------------------------------------------------------ ch. 20 Sudasa
// From Sree Lagna's rasi, forward if it is odd, backward if even; kendras, panapharas, apoklimas from it; Narayana
// dasa lengths; only (30° − SL's degrees)/30 of the first dasa is left at birth. Antardasas and the second cycle as
// in kendradi() (the site's choice; the book's Ex. 78 does run a second cycle).
export function sudasa(chart, tables, engine) {
  const pos = positions(chart, 1), SL = sreeLagna(chart);
  const dir = SL.sign % 2 === 0 ? 1 : -1;
  const order = KENDRADI.map((h) => m12(SL.sign + dir * (h - 1)));
  const mahas = build(chart, engine, order, (r) => narayanaLength(tables, pos.L, pos.P, r), narayanaAntar(tables, pos), { cycles: 2, done: SL.deg / 30 });
  return { SL, dir, order, mahas, left: mahas[0].left };
}

// ------------------------------------------------------------------ ch. 21 Drigdasa
// Three groups of four: the 9th, 10th and 11th houses, each followed by the three rasis it aspects (rasi drishti),
// taken in the order met going forward from an odd-footed house, backward from an even-footed one. Narayana dasa
// lengths; antardasas and second cycle as in kendradi() (the site's choice).
export function drig(chart, tables, engine) {
  const pos = positions(chart, 1), L = pos.L[0];
  const order = [];
  [8, 9, 10].forEach((k) => {
    const h = (L + k) % 12, dir = ODD_FOOTED.includes(h) ? 1 : -1;
    order.push(h);
    for (let i = 1; i < 12; i++) { const r = m12(h + dir * i); if (rasiAspects(h, r)) order.push(r); }
  });
  const mahas = build(chart, engine, order, (r) => narayanaLength(tables, pos.L, pos.P, r), narayanaAntar(tables, pos), { cycles: 2 });
  return { order, mahas };
}

// ------------------------------------------------------------------ ch. 22 Niryaana Shoola dasa
// From the stronger of H2 and H8; forward from an odd rasi, backward from an even one; Shani in the seed makes it
// forward (the book's Ex. 87 and 88; PyJHora has no such exception). Movable rasis 7 years, fixed 8, dual 9; one
// cycle of 96 years. Antardasas by Narayana dasa's rule, as the author suggests.
const SHOOLA_YEARS = (r) => [7, 8, 9][r % 3];
export function niryaanaShoola(chart, tables, engine) {
  const pos = positions(chart, 1), L = pos.L[0];
  const [seed, rule] = strongerRasi(tables, pos.L, pos.P, (L + 1) % 12, (L + 7) % 12);
  const dir = pos.P[6][0] === seed ? 1 : seed % 2 === 0 ? 1 : -1;
  const order = Array.from({ length: 12 }, (_, i) => m12(seed + dir * i));
  const mahas = build(chart, engine, order, SHOOLA_YEARS, narayanaAntar(tables, pos));
  return { seed, rule, dir, order, mahas, fromHouse: rel(L, seed) };
}

// ------------------------------------------------------------------ ch. 23 Shoola dasa
// From the stronger of a house (the Lagna for oneself) and its 7th, always forward, 9 years each (108 in all); each
// dasa has 12 antardasas of 9 months, forward from the stronger of the dasa rasi and its 7th.
export function shoola(chart, tables, engine, house = 1) {
  const pos = positions(chart, 1), base = (pos.L[0] + house - 1) % 12;
  const [seed, rule] = strongerRasi(tables, pos.L, pos.P, base, (base + 6) % 12);
  const order = Array.from({ length: 12 }, (_, i) => (seed + i) % 12);
  const antar = (r) => { const [s] = strongerRasi(tables, pos.L, pos.P, r, (r + 6) % 12); return Array.from({ length: 12 }, (_, i) => (s + i) % 12); };
  const mahas = build(chart, engine, order, () => 9, antar);
  return { house, base, seed, rule, order, mahas };
}

// Which Shoola and Niryaana Shoola dasas the book's rules single out, and which of them fall in the longevity span of
// the method of three pairs (short: dasas 1-4 of Shoola dasa, middle 5-8, long 9-12; for Niryaana Shoola, the
// dasa running in that span of years).
const SPAN = { short: [0, 36], middle: [36, 72], long: [72, 108] };
export function ayurDasas(chart, tables, engine, lv = longevity(chart, tables)) {
  const P = chart.planets, ar = bhavaArudhas(chart, tables, 1).A, AL = ar[0], nat = natures(chart);
  const AK = (chart.chara || [])[0];
  const kill = new Set([...lv.marakas.map((m) => m.id), ...nat.mal]);
  const span = SPAN[lv.three.span] || null;
  // The Real strength of the marakas and malefics that make a dasa sensitive. A strong one (70% or more) can give its results
  // more fully, so the period asks for more care; a weak one never makes the warning milder (the site's own step).
  const strong = (ids) => ids.some((id) => (chart.real?.[id]?.score ?? 0) >= 70);
  const nm = (id) => NAMES[id] + (chart.real?.[id] ? ` ${chart.real[id].score}%` : "");
  const age = (m) => (m.start - chart.jd) / 365.2425;
  // Niryaana Shoola: Trishoola rasis, maraka sthanas and rasis holding strong marakas.
  const ns = niryaanaShoola(chart, tables, engine);
  ns.mahas.forEach((m) => {
    m.why = [];
    if (lv.trishoola.includes(m.rasi)) m.why.push("a Trishoola rasi (a trine from Rudra)");
    if (lv.sthanas.includes(m.rasi)) m.why.push(`a maraka sthana (H${m.rasi === lv.sthanas[0] ? 2 : 7})`);
    const mk = lv.marakas.filter((x) => P[x.id].sign === m.rasi).map((x) => x.id);
    m.heavy = strong(mk);
    if (mk.length) m.why.push(`it holds the maraka${mk.length > 1 ? "s" : ""} ${list(mk.map(nm))}`);
    m.from = age(m); m.to = m.from + m.years;
    m.inSpan = !!span && m.from < span[1] && m.to > span[0];
    m.key = m.inSpan && lv.trishoola.includes(m.rasi);
  });
  // Shoola dasa: the arudha lagna and its trines; the 3rd and the 8th (Table 32) from AL when malefics or marakas
  // occupy or aspect them; a rasi joined or aspected by the atma karaka or Guru is spared unless that graha is Rudra.
  const sd = shoola(chart, tables, engine, 1), third = (AL + 2) % 12, eighth = EIGHTH[AL];
  const trines = [AL, (AL + 4) % 12, (AL + 8) % 12];
  sd.mahas.forEach((m, i) => {
    const r = m.rasi, why = [];
    if (trines.includes(r)) why.push(r === AL ? "the arudha lagna (AL)" : "a trine from the arudha lagna");
    const afflict = (x) => P.filter((p) => kill.has(p.id) && (p.sign === x || rasiAspects(p.sign, x))).map((p) => p.id);
    if (r === third && afflict(r).length) why.push(`the 3rd from AL, with or aspected by ${list(afflict(r).map(nm))}`);
    if (r === eighth && afflict(r).length) why.push(`the 8th from AL (Table 32), with or aspected by ${list(afflict(r).map(nm))}`);
    if (lv.trishoola.includes(r)) why.push("a Trishoola rasi");
    const guard = [AK, 4].filter((id, k, a) => id != null && a.indexOf(id) === k && inOrAspects(chart, id, r) && !lv.rudras.includes(id));
    m.why = why; m.heavy = (r === third || r === eighth) && strong(afflict(r));
    m.spared = why.length && guard.length ? `${list(guard.map((id) => NAMES[id] + (id === AK ? " (the atma karaka)" : "")))} join${guard.length > 1 ? "" : "s"} or aspect${guard.length > 1 ? "" : "s"} it, which usually protects` : "";
    m.from = 9 * i; m.to = m.from + 9;
    m.inSpan = !!span && m.from >= span[0] && m.to <= span[1];
    m.rank = !why.length ? 0 : m.spared ? 1 : 2;
  });
  // The book weighs the candidates with judgement (Ex. 92 passes over a trine from AL for the afflicted 8th from it),
  // so the site lists every marked dasa in the span instead of choosing one; those spared by AK or Guru come last.
  const marked = sd.mahas.filter((m) => m.inSpan && m.why.length).sort((a, b) => b.rank - a.rank);
  // Relatives (§23.5): the Shoola dasa from the stronger of the relative's house and its 7th; their sensitive dasas are
  // the trines from the sthira karaka and from the arudha of that house.
  const sth = chart.sthira || [];
  const spouse = chart.input?.sex === "F" ? [4, "husband"] : [5, "wife"];
  const REL = [["father", 9, sth[0] ?? 0, "Pitri"], ["mother", 4, sth[1] ?? 1, "Matri"], ["younger siblings", 3, 2, "Bhratri"],
    ["children", 5, 4, "Putra"], [spouse[1], 7, spouse[0], "Dara"]];
  const relatives = REL.map(([who, h, karaka, name]) => {
    const d = shoola(chart, tables, engine, h), ka = P[karaka].sign, a = ar[h - 1];
    const tr = (x) => [x, (x + 4) % 12, (x + 8) % 12];
    d.mahas.forEach((m) => {
      m.why = [];
      if (tr(ka).includes(m.rasi)) m.why.push(`a trine from ${NAMES[karaka]}, the sthira karaka of the ${who}`);
      if (tr(a).includes(m.rasi)) m.why.push(`a trine from A${h}`);
    });
    return { who, house: h, karaka, name, A: a, d };
  });
  return { lv, span: lv.three.span, ns, sd, marked, AL, relatives };
}

// ------------------------------------------------------------------ ch. 24 Kalachakra dasa
// The two 24-rasi wheels of Table 43 (the 12 rasis and their mirror images: the other rasi of the same lord).
const SAVYA = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 7, 6, 5, 3, 4, 2, 1, 0, 11, 10, 9, 8];
const APASAVYA = [8, 9, 10, 11, 0, 1, 2, 4, 3, 5, 6, 7, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
// Table 48: years by the rasi's lord: Simha 5, Kataka 21, Mangal's 7, Budha's 9, Guru's 10, Shukra's 16, Shani's 4.
export const KC_YEARS = [7, 16, 9, 21, 5, 9, 16, 7, 10, 4, 4, 10];
// Tables 44-47: the sub-group of each nakshatra. Each pada takes 9 rasis of its wheel; after the 4th pada of a
// sub-group come the padas of the other sub-group of the same group, so a group runs through its wheel three times
// in 8 padas. The book's Table 45 lists Revati but neither table lists Uttara Bhadrapada; it is put with Revati,
// as PyJHora does.
const S1 = [0, 2, 6, 8, 12, 14, 18, 20, 24], S2 = [1, 7, 13, 19, 25, 26], A1 = [3, 9, 15, 21];
function kcPada(nak, pada) { // -> { savya, wheel, at (index into the endless stream of the wheel) }
  const savya = S1.includes(nak) || S2.includes(nak);
  const first = savya ? S1.includes(nak) : A1.includes(nak);
  return { savya, wheel: savya ? SAVYA : APASAVYA, at: ((first ? 0 : 4) + pada) * 9 };
}
export function kalachakraStart(moon) {
  const nak = Math.floor(moon / ONE_STAR), pada = Math.floor((moon % ONE_STAR) / PADA), done = (moon % PADA) / PADA;
  const k = kcPada(nak, pada), seq = Array.from({ length: 9 }, (_, i) => k.wheel[(k.at + i) % 24]);
  const param = seq.reduce((a, r) => a + KC_YEARS[r], 0);
  let gone = done * param, i = 0;
  while (i < 8 && gone >= KC_YEARS[seq[i]]) { gone -= KC_YEARS[seq[i]]; i++; }
  return { nak, pada, done, ...k, seq, param, first: i, elapsed: gone, left: KC_YEARS[seq[i]] - gone };
}
// Leaps (gatis, §24.3.3) between two dasa rasis.
function gati(savya, a, b) {
  const pair = (x, y) => a === x && b === y;
  if (pair(8, 0) || pair(0, 8) || pair(11, 7) || pair(7, 11)) return "lion";
  if (savya ? pair(3, 4) : pair(4, 3)) return "monkey";
  if (savya ? pair(5, 3) || pair(4, 2) : pair(2, 4) || pair(3, 5)) return "frog";
  return null;
}
export const GATI = {
  lion: { name: "Simhavalokana (lion's leap)", savya: "fears, loss of friends, distress to relatives, dangers from weapons, poison or vehicles, fever, trouble to the home",
    apasavya: "trouble to the father or elders and loss of position" },
  monkey: { name: "Markati (monkey's leap, a reversal)", savya: "loss of wealth, land or animals and trouble to the father or elders",
    apasavya: "danger from water, distress to the father, loss of position, displeasure of those in power, wandering" },
  frog: { name: "Mandooki (frog's leap)", savya: "distress to relatives, elders and the father; trouble from enemies, thieves, weapons or poison",
    apasavya: "distress to the spouse, worry over children, fever, illness and loss of position" },
};
export function kalachakra(chart, engine, years = 120) {
  const ks = kalachakraStart(chart.planets[1].lon), stream = (i) => ks.wheel[(ks.at + i) % 24];
  const mahas = [];
  let i = ks.first, start = engine.dasaStartJd(chart.jd, chart.input.tz, ks.elapsed / KC_YEARS[stream(i)], KC_YEARS[stream(i)]);
  while (mahas.length < 12 && (start - chart.jd) / 365.2425 < years) {
    const r = stream(i), y = KC_YEARS[r], end = endOf(engine, chart, start, y);
    const ads = Array.from({ length: 9 }, (_, j) => stream(i + j)), tot = ads.reduce((a, x) => a + KC_YEARS[x], 0);
    const m = dated(engine, { rasi: r, name: RASI[r], years: y, start, end, index: mahas.length });
    m.antars = split(engine, chart, start, end, y, ads.map((a) => [a, KC_YEARS[a] / tot]))
      .map((a) => dated(engine, { rasi: a.key, name: RASI[a.key], start: a.start, end: a.end, years: a.years }));
    if (mahas.length) m.gati = gati(ks.savya, mahas[mahas.length - 1].rasi, r);
    mahas.push(m);
    start = end; i++;
  }
  // Deha and jeeva (§24.3.2): the first and ninth dasas from birth (the other way round for apasavya stars).
  const [d1, d9] = [mahas[0].rasi, mahas[8].rasi];
  return { ...ks, mahas, deha: ks.savya ? d1 : d9, jeeva: ks.savya ? d9 : d1 };
}

// ------------------------------------------------------------------ readings of the running periods
// mark: the Real strength of the rasi's lord and grahas (-1 to 1), counted a little (0.5; the site's own step). It can take a
// reading that rests on one fact back to mixed, when the strength speaks clearly against it, but never makes a tone by itself.
const toneOf = (good, bad, mark = 0) => { const d = good - bad + 0.5 * mark; return d >= 0.75 ? "good" : d <= -0.75 ? "hard" : "mixed"; };
// Kendradi (§19.3, Ex. 76): the atma karaka in the rasi, a strong argala of the amatya karaka on it (AmK in the 2nd,
// 4th or 11th from it), the GL in it, and the Lagna lord in it (linking the Lagna to the rasi) bring success.
function kendradiFacts(chart, tables, r) {
  const P = chart.planets, C = chart.chara || [], pos = positions(chart, 1), good = [];
  if (C[0] != null && P[C[0]].sign === r) good.push(`it holds the atma karaka ${NAMES[C[0]]}: success`);
  if (C[1] != null && [2, 4, 11].includes(rel(r, P[C[1]].sign))) good.push(`the amatya karaka ${NAMES[C[1]]} has an argala on it from the ${ord(rel(r, P[C[1]].sign))}: able advisers, the backing of those in office`);
  if (chart.gl?.sign === r) good.push("it holds the ghatika lagna (GL): power and position");
  const ll = dasaOwner(tables, pos.L, pos.P, pos.L[0]);
  if (P[ll].sign === r) good.push(`the Lagna lord ${NAMES[ll]} is in it, linking the self to the dasa`);
  return { good, bad: [] };
}
// Sudasa (§20.3): HL, the 7th from HL and rasis aspecting HL bring wealth (more so when the dasa rasi's lord occupies or
// aspects HL, or HL's lord occupies or aspects the dasa rasi); the same with GL for power; upachayas (3, 6, 10, 11)
// from AL raise one's status, the 11th most; the 8th and 12th from AL bring setbacks to it (Ex. 78: AL and A5 in the
// rasi help power and status).
function sudasaFacts(chart, tables, r) {
  const P = chart.planets, pos = positions(chart, 1), lordOf = (s) => dasaOwner(tables, pos.L, pos.P, s);
  const ar = bhavaArudhas(chart, tables, 1).A, AL = ar[0], good = [], bad = [];
  const link = (pt, what, gives) => {
    if (pt == null) return;
    const ways = [];
    if (r === pt) ways.push(`it holds the ${what}`);
    else if (r === (pt + 6) % 12) ways.push(`it is the 7th from the ${what}`);
    else if (rasiAspects(r, pt)) ways.push(`it aspects the ${what}`);
    if (!ways.length) return;
    const l = lordOf(r), lp = lordOf(pt);
    if (inOrAspects(chart, l, pt)) ways.push(`its lord ${NAMES[l]} occupies or aspects the ${what}`);
    if (lp !== l && inOrAspects(chart, lp, r)) ways.push(`${NAMES[lp]}, the lord of the ${what.replace(/ \(.*\)/, "")}, occupies or aspects it`);
    good.push(`${ways.join(", ")}: ${gives}`);
  };
  link(chart.hl?.sign, "hora lagna (HL)", "money and prosperity");
  link(chart.gl?.sign, "ghatika lagna (GL)", "power and authority");
  const h = rel(AL, r);
  if ([3, 6, 10, 11].includes(h)) good.push(`it is the ${ord(h)} from the arudha lagna, an upachaya: rising status${h === 11 ? ", the best of them" : ""}`);
  if ([8, 12].includes(h)) bad.push(`it is the ${ord(h)} from the arudha lagna: setbacks to status`);
  if (r === AL) good.push("it holds the arudha lagna: one's standing is in focus");
  if (r === ar[4]) good.push("it holds A5: a following and the trappings of power");
  return { good, bad };
}
// Drigdasa (§21.3).
function drigFacts(chart, tables, r) {
  const P = chart.planets, ar = bhavaArudhas(chart, tables, 1).A, L = chart.lagna.sign, good = [];
  if (r === ar[0]) good.push("it holds the arudha lagna: renunciation, where the chart has yogas for it");
  else if (rasiAspects(r, ar[0])) good.push("it aspects the arudha lagna: outer activities that serve spiritual growth");
  if (r === L) good.push("it is the Lagna: inner awakening, and recognition for spreading spiritual knowledge");
  if (r === (L + 6) % 12) good.push("it is the 7th from the Lagna: inner awakening");
  if (r === ar[4] || rasiAspects(r, ar[4])) good.push("it holds or aspects A5 (the mantra pada): initiation and the practice of a mantra");
  if (r === ar[7]) good.push("it holds A8 (the mrityu pada): yogic practice");
  if (P[8].sign === r) good.push("it holds Ketu, the karaka of liberation: steps toward liberation");
  const bad = [];
  if (P[7].sign === r) bad.push("it holds Rahu: progress after inner turmoil if Rahu is well placed, otherwise a pull toward worldly ends");
  return { good, bad };
}
// Kalachakra (§24.3.1): the rasi's own house from the Lagna and its occupants, its lord, and its SAV rekhas (30 or
// more strong, the book's measure; under 25 weak, the site's line, as for transits).
function kalachakraFacts(chart, r, av) {
  const P = chart.planets, nat = natures(chart), h = rel(chart.lagna.sign, r), good = [], bad = [];
  const occ = occupants(chart, r);
  if ([1, 4, 5, 7, 9, 10, 11].includes(h)) good.push(`it is the ${ord(h)} house from the Lagna`);
  if ([6, 8, 12].includes(h)) bad.push(`it is the ${ord(h)} house from the Lagna`);
  const b = occ.filter((id) => nat.ben.has(id)), m = occ.filter((id) => nat.mal.has(id));
  if (b.length) good.push(`benefics in it (${list(b.map((id) => NAMES[id]))})`);
  if (m.length) bad.push(`malefics in it (${list(m.map((id) => NAMES[id]))})`);
  const sav = av?.sav?.[r];
  if (sav >= 30) good.push(`${sav} rekhas in the SAV: a strong rasi`);
  else if (sav != null && sav < 25) bad.push(`only ${sav} rekhas in the SAV: a weak rasi`);
  return { good, bad, sav };
}
function readNow(mahas, t, facts, mark = () => 0) {
  const m = running(mahas, t);
  if (!m) return null;
  const a = running(m.antars, t);
  const fm = facts(m.rasi), fa = a ? facts(a.rasi) : { good: [], bad: [] };
  return { maha: m, antar: a, facts: fm, aFacts: fa, tone: toneOf(fm.good.length, fm.bad.length, mark(m.rasi)), aTone: toneOf(fa.good.length, fa.bad.length, a ? mark(a.rasi) : 0) };
}

// ------------------------------------------------------------------ everything for one chart
const rasiMark = (chart, tables) => (r) => rasiStrength(chart, tables, r)?.mark ?? 0;
export function rasiDasaAnalysis(chart, tables, engine, nowMs = Date.now(), lv = longevity(chart, tables)) {
  const t = nowJd(chart, nowMs);
  const av = chart.av || chartAshtakavarga(chart);
  const kd = kendradi(chart, tables, engine), su = sudasa(chart, tables, engine), dg = drig(chart, tables, engine);
  const kc = kalachakra(chart, engine);
  const ayur = ayurDasas(chart, tables, engine, lv);
  const mark = rasiMark(chart, tables);
  // Every dasa of the four with its facts and tone, for the tables. Drigdasa is about the life of the spirit, so its tone
  // does not take the strength; the Shoola dasas get no tone (they only mark periods for care).
  [[kd, (r) => kendradiFacts(chart, tables, r), mark], [su, (r) => sudasaFacts(chart, tables, r), mark], [dg, (r) => drigFacts(chart, tables, r)],
    [kc, (r) => kalachakraFacts(chart, r, av), mark]].forEach(([d, facts, k = () => 0]) => d.mahas.forEach((m) => {
    m.facts = facts(m.rasi); m.tone = toneOf(m.facts.good.length, m.facts.bad.length, k(m.rasi)); }));
  const kcNow = readNow(kc.mahas, t, (r) => kalachakraFacts(chart, r, av), mark);
  if (kcNow) { const g = kcNow.maha.gati; kcNow.gati = g ? { kind: g, ...GATI[g], result: GATI[g][kc.savya ? "savya" : "apasavya"] } : null; }
  return {
    t, kd, su, dg, kc, ayur,
    kdNow: readNow(kd.mahas, t, (r) => kendradiFacts(chart, tables, r), mark),
    suNow: readNow(su.mahas, t, (r) => sudasaFacts(chart, tables, r), mark),
    dgNow: readNow(dg.mahas, t, (r) => drigFacts(chart, tables, r)),
    kcNow,
    nsNow: running(ayur.ns.mahas, t), sdNow: running(ayur.sd.mahas, t),
  };
}

// ------------------------------------------------------------------ every dasa system at one moment
// The houses (from the Lagna) a graha dasa brings up: those it rules and the one it sits in (Rahu with Kumbha, Ketu with
// Vrischika as co-lords).
const OWN = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
export function grahaHouses(chart, id) {
  const L = chart.lagna.sign, hs = new Set([rel(L, chart.planets[id].sign)]);
  for (let r = 0; r < 12; r++) if (OWN[r] === id || (id === 7 && r === 10) || (id === 8 && r === 7)) hs.add(rel(L, r));
  return [...hs];
}
// A graha dasa lord's standing in the birth chart: place from the Lagna, dignity and functional nature (site's weights).
export function grahaDasaScore(chart, tables, id) {
  const h = rel(chart.lagna.sign, chart.planets[id].sign), fa = (chart.fa || [])[id] || {};
  const st = id < 7 ? tables.house_strengths_of_planets[id][chart.planets[id].sign] : 2;
  const mark = strengthMark(chart, id); // the Real strength holds the place and the dignity
  return (mark !== null ? mark : ([1, 4, 5, 7, 9, 10, 11].includes(h) ? 0.5 : [6, 8, 12].includes(h) ? -0.5 : 0) + (st >= 4 ? 0.5 : st === 0 ? -0.5 : 0))
    + (fa.yogakaraka ? 0.5 : fa.nature === "benefic" ? 0.3 : fa.nature === "malefic" ? -0.3 : 0);
}
const V = { good: 1.2, mixed: 0, hard: -1 };
// Every dasa calculation of the site at local Julian day t: D from dasas.js dasaAnalysis, RD from rasiDasaAnalysis.
// Each entry: { sys, what, houses (from the Lagna), score, weight, health } — health marks a longevity dasa's period
// for care. With full = false the costlier readings (Vimsottari, Narayana scores) are skipped: houses only.
export function dasaSetAt(chart, tables, D, RD, t, full = true) {
  const out = [], L = chart.lagna.sign, P = chart.planets;
  const graha = (sys, id, weight, score) => out.push({ sys, what: `${sys} ${NAMES[id]}`, id, houses: grahaHouses(chart, id), score: score ?? grahaDasaScore(chart, tables, id), weight });
  const rasi = (sys, r, weight, score) => out.push({ sys, what: `${sys} ${RASI[r]}`, rasi: r, houses: [rel(L, r)], score, weight }); // a rasi dasa brings up its own house
  const vim = D.vim[D.choice.general], m = running(vim.mahas, t), b = m && running(m.bhuktis, t);
  const vr = full && m ? vimsottariReading(chart, tables, vim, t, D.lv) : null;
  if (m) graha("Vimsottari mahadasa", m.lord, 1, vr ? vr.maha.read.score : undefined);
  if (b) graha("Vimsottari antardasa", b.lord, 0.8, vr ? vr.bhukti.read.score : undefined);
  const nm = running(D.nd.mahas, t);
  if (nm) { const nr = full ? narayanaReading(chart, tables, D.nd, t) : null; rasi("Narayana dasa", nm.rasi, 1, nr ? nr.score : 0);
    const na = running(nm.antars || [], t); if (na) rasi("Narayana antardasa", na.rasi, 0.6, nr ? V[nr.aTone] ?? 0 : 0); }
  const am = running(D.ash.mahas, t);
  if (am) { graha("Ashtottari dasa", am.lord, 0.6); const aa = running(am.antars, t); if (aa) graha("Ashtottari antardasa", aa.lord, 0.4); }
  const mark = rasiMark(chart, tables);
  const rd = (sys, mahas, facts, w, k = mark) => {
    if (!full) { const m2 = running(mahas, t); if (m2) rasi(sys, m2.rasi, w, 0); return; } // houses only: skip the readings
    const x = readNow(mahas, t, facts, k); if (x) rasi(sys, x.maha.rasi, w, V[x.tone]); };
  rd("Kendradi dasa", RD.kd.mahas, (r) => kendradiFacts(chart, tables, r), 0.5);
  rd("Sudasa", RD.su.mahas, (r) => sudasaFacts(chart, tables, r), 0.6);
  rd("Drigdasa", RD.dg.mahas, (r) => drigFacts(chart, tables, r), 0.4, () => 0); // not by strength
  const av = chart.av || chartAshtakavarga(chart);
  rd("Kalachakra dasa", RD.kc.mahas, (r) => kalachakraFacts(chart, r, av), 0.6);
  const ns = running(RD.ayur.ns.mahas, t);
  if (ns && ns.inSpan && ns.why.length) out.push({ sys: "Niryaana Shoola dasa", what: `Niryaana Shoola dasa of ${RASI[ns.rasi]}, ${ns.why.join("; ")}`, rasi: ns.rasi, houses: [1, 8, rel(L, ns.rasi)], score: (ns.key ? -2 : -1.2) - (ns.heavy ? 0.2 : 0), weight: 0.8, health: true });
  const sd = running(RD.ayur.sd.mahas, t);
  if (sd && RD.ayur.marked.includes(sd)) out.push({ sys: "Shoola dasa", what: `Shoola dasa of ${RASI[sd.rasi]}, ${sd.why.join("; ")}${sd.spared ? "; " + sd.spared : ""}`, rasi: sd.rasi, houses: [1, 8, rel(L, sd.rasi)], score: (sd.spared ? -0.8 : -1.6) - (sd.heavy ? 0.2 : 0), weight: 0.8, health: true });
  return out;
}
