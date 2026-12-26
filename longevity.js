// Longevity tools after P.V.R. Narasimha Rao, "Vedic Astrology: An Integrated Approach", ch. 14, in our own words:
// marakas, Rudra and the Trishoola rasis, Maheswara, the method of three pairs (Tables 33 and 34) and the eighth lord
// method. Written from the book (PyJHora has versions of these that differ from the book in places). The book's
// caution is kept in what the site shows: these are general tools, not infallible, and must never be used to frighten
// anyone; they only mark times to take care of health and to do remedies.

import { signOwner, strongerPlanet, strongerRasi } from "./yogas.js?v=75";

export const PVR14 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 14";
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const MALEFIC = [0, 2, 6, 7, 8];
// Table 32: the "8th house" used for Rudra and the three pairs (odd rasis counted forward, even backward, fixed rasis
// by every 6th rasi as in Narayana dasa).
export const EIGHTH = [7, 2, 9, 8, 3, 10, 1, 8, 3, 2, 9, 4];
const m12 = (x) => ((x % 12) + 12) % 12;
const rel = (from, s) => m12(s - from) + 1;
const type = (s) => ["movable", "fixed", "dual"][s % 3];
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const rasiAspects = (a, b) => {
  if (a === b) return false;
  if (a % 3 === 0) return b % 3 === 1 && b !== (a + 1) % 12;
  if (a % 3 === 1) return b % 3 === 0 && b !== (a + 11) % 12;
  return b % 3 === 2;
};

export function longevity(chart, tables) {
  const P = chart.planets, L = chart.lagna.sign, S = tables.house_strengths_of_planets;
  const pos = P.map((p) => [p.sign, p.lon % 30]), Lp = [L, chart.lagna.lon % 30];
  const lord = (s) => signOwner(tables, Lp, pos, s);
  const sg = (id) => P[id].sign;
  const grahaAspects = (id, s) => P[id].aspects.some((a) => a.sign === s);

  // ---- marakas (§14.2): lords of H2 and H7; a malefic that powerfully joins or aspects (graha drishti) those houses or
  // their lords: here, one in H2 or H7 (Exercise 23: Rahu in H7), or one with two such links (the book's examples:
  // Mangal aspecting H2 and the 7th lord); grahas joining the maraka lords may also act as marakas (Exercise 23: Budha).
  const H2 = (L + 1) % 12, H7 = (L + 6) % 12, lords = [...new Set([lord(H2), lord(H7)])];
  const marakas = lords.map((id) => ({ id, why: `lord of ${[id === lord(H2) && "H2", id === lord(H7) && "H7"].filter(Boolean).join(" and ")}` }));
  for (const id of MALEFIC) {
    if (lords.includes(id)) continue;
    if (sg(id) === H2 || sg(id) === H7) { marakas.push({ id, why: `in H${sg(id) === H2 ? 2 : 7}` }); continue; }
    const links = [[H2, "H2"], [H7, "H7"]].filter(([h]) => grahaAspects(id, h)).map(([, w]) => `aspects ${w}`)
      .concat(lords.filter((l) => sg(l) === sg(id) || grahaAspects(id, sg(l))).map((l) => `${sg(l) === sg(id) ? "joins" : "aspects"} ${NAMES[l]}`));
    if (links.length >= 2) marakas.push({ id, why: list(links) });
  }
  const l8 = lord((L + 7) % 12); // the 8th lord or a malefic joining a maraka lord (Exercise 23: Budha, the 8th lord)
  const maybe = P.filter((p) => !marakas.some((m) => m.id === p.id) && (p.id === l8 || MALEFIC.includes(p.id)) && lords.some((l) => l !== p.id && sg(l) === p.sign))
    .map((p) => ({ id: p.id, why: `joins ${list(lords.filter((l) => sg(l) === p.sign).map((l) => NAMES[l]))}` }));

  // Their Real strength (strength.js), strongest first: a strong maraka gives its results more fully.
  if (chart.real) { for (const m of [...marakas, ...maybe]) m.real = chart.real[m.id]; marakas.sort((a, b) => b.real.score - a.real.score); }

  // Aditya Guruji's marakas by the kind of Lagna (D-042): movable H2 and H7, fixed H3 and H8, dual H7 and H11.
  const kh = [[2, 7], [3, 8], [7, 11]][L % 3], byKind = { kind: ["movable", "fixed", "dual"][L % 3], houses: kh, ids: [...new Set(kh.map((h) => lord((L + h - 1) % 12)))] };

  // ---- Rudra and Trishoola (§14.3)
  const e1 = lord(EIGHTH[L]), e2 = lord(EIGHTH[H7]);
  const joined = (id) => P.filter((p) => p.id !== id && p.sign === sg(id)).length;
  const dig = (id) => (id < 7 ? S[id][sg(id)] : 2);
  const ownEx = (id) => dig(id) === 4 || dig(id) === 5;
  const withEx = (id) => P.filter((p) => p.id !== id && p.sign === sg(id) && p.id < 7 && S[p.id][p.sign] === 4).length;
  const rasiAsp = (id) => P.filter((p) => p.id !== id && rasiAspects(p.sign, sg(id))).length;
  const adv = (id) => (id >= 7 ? 30 - pos[id][1] : pos[id][1]);
  let rudra, rudraWhy;
  if (e1 === e2) { rudra = e1; rudraWhy = `${NAMES[e1]} rules the 8th (Table 32) from both the Lagna and the 7th`; }
  else {
    const tests = [["joins more grahas", joined], ["is exalted or in its own rasi", (id) => (ownEx(id) ? 1 : 0)],
      ["joins more exalted grahas", withEx], ["has more rasi aspects on it", rasiAsp], ["is further advanced in its rasi", adv]];
    for (const [why, f] of tests) {
      if (f(e1) !== f(e2)) { rudra = f(e1) > f(e2) ? e1 : e2; rudraWhy = `the stronger of ${NAMES[e1]} (8th lord from the Lagna) and ${NAMES[e2]} (from the 7th): it ${why}`; break; }
    }
    if (rudra == null) { rudra = e1; rudraWhy = `${NAMES[e1]}, the 8th lord from the Lagna`; }
  }
  const weaker = rudra === e1 ? e2 : e1;
  const afflicted = (id) => id !== rudra && id < 7 && (dig(id) === 0 || dig(id) === 1)
    && [2, 6, 7, 8].some((m) => m !== id && (sg(m) === sg(id) || grahaAspects(m, sg(id))));
  const rudras = [rudra, ...(afflicted(weaker) ? [weaker] : [])];
  const trishoola = [0, 4, 8].map((k) => (sg(rudra) + k) % 12);

  // ---- Maheswara: the 8th lord from the atma karaka, with the book's exceptions.
  const AK = (chart.chara || [])[0];
  let mahesh = null, maheshWhy = "";
  if (AK != null) {
    const a = sg(AK), rk = [7, 8].some((r) => sg(r) === a || sg(r) === (a + 7) % 12);
    mahesh = lord(rk ? (a + 5) % 12 : (a + 7) % 12);
    maheshWhy = rk ? `Rahu or Ketu is with the AK ${NAMES[AK]} or in the 8th from it, so the 6th lord from the AK` : `the 8th lord from the AK ${NAMES[AK]}`;
    if (mahesh < 7 && (dig(mahesh) === 4 || dig(mahesh) === 5)) {
      const m = sg(mahesh), l8 = lord((m + 7) % 12), l12 = lord((m + 11) % 12);
      const st = strongerPlanet(chart, tables, l8, l12);
      maheshWhy += `; it is in its own or exaltation rasi, so the stronger of the 8th and 12th lords from it (${NAMES[l8]}, ${NAMES[l12]})`;
      mahesh = st;
    }
    if (mahesh === 7) { mahesh = 3; maheshWhy += "; Rahu is replaced by Budha"; }
    else if (mahesh === 8) { mahesh = 4; maheshWhy += "; Ketu is replaced by Guru"; }
  }

  // ---- the method of three pairs (Tables 33 and 34)
  // When the 8th rasi has two lords and the stronger is the Lagna lord itself (Mesha Lagna: Mangal rules Vrischika too),
  // the pair takes the other co-lord (the book's Ex. 87 and 92 pair Mangal with Ketu).
  const e8l = lord(EIGHTH[L]), other = [7, 10].includes(EIGHTH[L]) ? { 2: 8, 8: 2, 6: 7, 7: 6 }[e8l] : null;
  const pairLord = e8l === lord(L) && other != null ? other : e8l;
  const pairs = [
    ["the Lagna lord and the 8th lord (Table 32)", sg(lord(L)), sg(pairLord)],
    ["Chandra and Shani", sg(1), sg(6)],
    ["the Lagna and the Hora Lagna", L, chart.hl?.sign],
  ].map(([what, a, b]) => ({ what, a, b, span: b == null ? null : pairSpan(a, b) }));
  const three = combinePairs(pairs.map((p) => p.span), sg(1) === L || sg(1) === H7);

  // ---- the eighth lord method (§14.5)
  const pos9 = positionsOf(chart);
  const [ref] = strongerRasi(tables, pos9.L, pos9.P, L, H7);
  const e8 = lord((ref + 7) % 12), h8 = rel(ref, sg(e8));
  const eighthSpan = [1, 4, 7, 10].includes(h8) ? "long" : [2, 5, 8, 11].includes(h8) ? "middle" : "short";

  return { marakas, maybe, byKind, rudra, rudras, rudraWhy, trishoola, mahesh, maheshWhy, AK, pairs, three,
    eighth: { ref, lord: e8, house: h8, span: eighthSpan }, sthanas: [H2, H7] };
}
const positionsOf = (chart) => ({ L: [chart.lagna.sign, chart.lagna.lon % 30], P: chart.planets.map((p) => [p.sign, p.lon % 30]) });

// Table 33: the span shown by the rasi types of a pair.
export function pairSpan(a, b) {
  const k = [type(a), type(b)].sort().join("+");
  return { "dual+fixed": "long", "movable+movable": "long", "fixed+movable": "middle", "dual+dual": "middle",
    "dual+movable": "short", "fixed+fixed": "short" }[k];
}
export const SPAN_YEARS = { short: "up to 36 years", middle: "36 to 72 years", long: "72 to 108 years" };
// Combining the pairs: the majority, with the paramaayush of Table 34; when all three differ, the Lagna-HL pair,
// or Chandra-Shani when Chandra is in the Lagna or the 7th.
export function combinePairs(spans, moonInKendra17) {
  const s = spans.filter(Boolean);
  if (s.length < 3) return { span: s[0] || null, years: null, how: "not enough data" };
  const [p1, p2, p3] = spans, count = (x) => spans.filter((y) => y === x).length;
  const majority = ["short", "middle", "long"].find((x) => count(x) >= 2);
  if (majority) {
    const third = spans.find((x) => x !== majority) || majority;
    // Table 34: the row is the third pair's span, the column the two pairs' (Ex. 47: long, long, middle -> 108).
    const years = { short: { short: 32, middle: 64, long: 96 }, middle: { short: 36, middle: 72, long: 108 }, long: { short: 40, middle: 80, long: 120 } }[third][majority];
    return { span: majority, years, how: count(majority) === 3 ? "all three pairs agree" : "two of the three pairs agree" };
  }
  return moonInKendra17 ? { span: p2, years: null, how: "the pairs all differ; Chandra is in the Lagna or the 7th, so the Chandra-Shani pair decides" }
    : { span: p3, years: null, how: "the pairs all differ, so the Lagna-Hora Lagna pair decides" };
}

// Readings for "Life areas" (Health), with the book's caution.
export function longevityItems(lv) {
  const items = [], src = "Longevity (PVR ch. 14)";
  const t = lv.three;
  if (t.span) items.push({ text: `By the method of three pairs the chart points to ${t.span} life (${SPAN_YEARS[t.span]}; ${t.how}). The eighth lord method gives ${lv.eighth.span} life. These are rough categories with exceptions, not a measure of anyone's life.`, source: src, fallback: "Health" });
  items.push({ text: `The marakas of this chart are ${list(lv.marakas.map((m) => NAMES[m.id] + (m.real ? ` (${m.real.score}%)` : "")))}${lv.marakas.length > 1 && lv.marakas[0].real ? ", by Real strength" : ""}; their periods, especially when they come together, are times to look after health.`, source: src, fallback: "Health" });
  return items;
}
export const describeMaraka = (m) => `${NAMES[m.id]} (${m.why}${m.real ? `; ${m.real.verdict}, Real strength ${m.real.score}%` : ""})`;
export const RASI_NAME = (s) => RASI[s];
