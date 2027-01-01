// Graha condition and score, following "Learn Hindu Astrology Easily", Lesson 2.
// Every graha starts at 100% and loses points for where it sits. Edit BOOK_RULES to change the
// degrees, relationships or deductions; nothing else needs to change.
// Graha ids: 0 Surya, 1 Chandra, 2 Mangal, 3 Budha, 4 Guru, 5 Shukra, 6 Shani (7 Rahu, 8 Ketu: not covered by the book).
// Rasi numbers: 0 Mesha ... 11 Meena.

import { subathuvam } from "./subathuvam.js?v=81";

export const BOOK_RULES = {
  // Exalted from 0° up to `upto`°; debilitated in the 7th rasi from it, same degrees.
  exalted: { 0: { sign: 0, upto: 10 }, 1: { sign: 1, upto: 3 }, 2: { sign: 9, upto: 28 }, 3: { sign: 5, upto: 15 },
             4: { sign: 3, upto: 5 }, 5: { sign: 11, upto: 27 }, 6: { sign: 6, upto: 20 } },
  // Moolatrikona: [from°, to°) in its rasi (from = end of exaltation when both share the rasi).
  moolatrikona: { 0: { sign: 4, from: 0, to: 20 }, 1: { sign: 1, from: 3, to: 27 }, 2: { sign: 0, from: 0, to: 12 },
                  3: { sign: 5, from: 15, to: 20 }, 4: { sign: 8, from: 0, to: 10 }, 5: { sign: 6, from: 0, to: 15 },
                  6: { sign: 10, from: 0, to: 20 } },
  // Own rasis (the rest of the moolatrikona rasi counts as own house).
  own: { 0: [4], 1: [3], 2: [0, 7], 3: [5, 2], 4: [8, 11], 5: [6, 1], 6: [10, 9] },
  // Lord of each rasi, Mesha..Meena.
  lord: [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4],
  // Natural relationships (the book's consolidated table). "great" = friendship shown twice (note 1).
  great:   { 0: [4, 2], 1: [3], 2: [4], 3: [5], 4: [2], 5: [3, 6], 6: [3, 5] },
  friends: { 0: [1, 2, 4], 1: [0, 3], 2: [0, 1, 4], 3: [0, 5], 4: [0, 1, 2], 5: [3, 6], 6: [3, 5] },
  // The consolidated table prints Mangal as Shukra's enemy and Shani's neutral; the book's own working
  // tables (and Parashara) give the reverse, which is used here.
  enemies: { 0: [5, 6], 1: [], 2: [3], 3: [1], 4: [3, 5], 5: [0, 1], 6: [0, 1, 2] },
  // Points taken off 100 for each condition, best to worst.
  deduct: { exalted: 0, moolatrikona: 10, own: 20, great: 30, friend: 40, neutral: 55, enemy: 70, debilitated: 90 },
  combust: { within: 3, deduct: 10 }, // "within about three degrees of the Sun"
  war: { within: 1 },                 // planetary war: noted only, the book gives no rule for the result
};

// Short paraphrase of the book's "ascribed result" for each condition.
export const CONDITIONS = {
  exalted:      { label: "Exalted (Uchcha)",  color: "#1b6b2d", bg: "#d3f9d8", result: "Courage, valour, high position." },
  moolatrikona: { label: "Moolatrikona",      color: "#2b7a3d", bg: "#e6f6dc", result: "Favours from many sides: wealth, position, learning." },
  own:          { label: "Own house",         color: "#2442a0", bg: "#dbe4ff", result: "Generally favourable; more good than bad." },
  great:        { label: "Great friend's house", color: "#3f6a22", bg: "#eef7e6", result: "Generally good, though not extraordinary." },
  friend:       { label: "Friend's house",    color: "#5c7f2f", bg: "#f3f9ec", result: "Peaceful; cheerful and genial nature." },
  neutral:      { label: "Neutral's house",   color: "#7a6a12", bg: "#fbf6d8", result: "Success comes only with hard effort; enmities or illness possible." },
  enemy:        { label: "Enemy's house",     color: "#9a4b00", bg: "#fff0e0", result: "Open hostility is visible." },
  debilitated:  { label: "Debilitated (Neecha)", color: "#a51d1d", bg: "#ffe3e3", result: "Generally unfavourable, though not always; Shani and Mangal can give humility." },
};

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const sep = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const fmt = (d) => `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, "0")}′`;

export function relation(id, other, R = BOOK_RULES) {
  if (R.great[id]?.includes(other)) return "great";
  if (R.friends[id]?.includes(other)) return "friend";
  if (R.enemies[id]?.includes(other)) return "enemy";
  return "neutral";
}

// Condition of one graha from its sidereal longitude.
export function condition(id, lon, R = BOOK_RULES) {
  const sign = Math.floor(lon / 30), deg = lon - sign * 30;
  const ex = R.exalted[id], mt = R.moolatrikona[id];
  if (ex) {
    if (sign === ex.sign && deg <= ex.upto) return { key: "exalted", why: `In ${RASI[sign]} up to ${ex.upto}° (exaltation)` };
    const deb = (ex.sign + 6) % 12;
    if (sign === deb && deg <= ex.upto) return { key: "debilitated", why: `In ${RASI[sign]} up to ${ex.upto}° (debilitation)` };
  }
  if (mt && sign === mt.sign && deg >= mt.from && deg < mt.to)
    return { key: "moolatrikona", why: `In ${RASI[sign]} ${mt.from}°–${mt.to}° (moolatrikona)` };
  if (R.own[id]?.includes(sign)) return { key: "own", why: `${RASI[sign]} is its own rasi` };
  const lord = R.lord[sign], rel = relation(id, lord, R);
  let why = `${RASI[sign]} is ruled by ${NAMES[lord]}, its ${{ great: "great friend", friend: "friend", neutral: "neutral", enemy: "enemy" }[rel]}`;
  if (ex && sign === ex.sign) why = `Past the exaltation range (0–${ex.upto}°). ` + why;
  if (ex && sign === (ex.sign + 6) % 12) why = `Past the debilitation range (0–${ex.upto}°). ` + why;
  return { key: rel, why, lord };
}

// Scores for every graha of a chart from Engine.chart().
export function grahaStrength(chart, R = BOOK_RULES) {
  const lon = Object.fromEntries(chart.planets.map((p) => [p.id, p.lon]));
  return chart.planets.map((p) => {
    if (!(p.id in R.exalted)) return { id: p.id, covered: false };
    const c = condition(p.id, p.lon, R);
    const deductions = [{ label: CONDITIONS[c.key].label, points: R.deduct[c.key] }];
    const notes = [];
    if (p.id !== 0 && sep(p.lon, lon[0]) < R.combust.within) {
      deductions.push({ label: `Combust (${fmt(sep(p.lon, lon[0]))} from Surya)`, points: R.combust.deduct });
    }
    if (p.id >= 2) for (const q of chart.planets) {
      if (q.id >= 2 && q.id <= 6 && q.id !== p.id && sep(p.lon, q.lon) < R.war.within)
        notes.push(`In planetary war with ${q.name} (${fmt(sep(p.lon, q.lon))} apart); K.N. Rao gives no firm rule.`);
    }
    if (p.retro) notes.push("Retrograde: K.N. Rao advises no conclusion without research, so no deduction here; the real strength adds its cheshta bala.");
    if (c.lord != null && c.lord !== p.id) {
      const h = ((chart.planets.find((q) => q.id === c.lord).sign - p.sign + 12) % 12) + 1;
      const temporal = [2, 3, 4, 10, 11, 12].includes(h) ? "temporal friend" : "temporal enemy";
      notes.push(`Rasi lord ${NAMES[c.lord]} sits ${h === 1 ? "with it" : `${h}${{ 2: "nd", 3: "rd" }[h] || "th"} from it`}: ${temporal} (K.N. Rao: this modifies the relationship).`);
    }
    const score = Math.max(0, 100 - deductions.reduce((s, d) => s + d.points, 0));
    return { id: p.id, covered: true, key: c.key, why: c.why, deductions, notes, score };
  });
}

// ------------------------------------------------------------------ real strength: the book's score plus the birth-chart conditions
// The book's score (above) looks at the rasi placement and combustion only. The real strength starts from it and
// adds the other conditions of the birth chart that conditions.js judges (judgeGrahas), as points on the same
// 0-100 scale. The site's own synthesis of standard Parashari rules; the book's score stays as printed.
// Each conditions.js term (in its own units) times a weight gives points:
//  - bhava from the Lagna (+1 kendra or trikona, +0.5 2nd or 11th, -1 dusthana): +8, +4, -12;
//  - nakshatra lord (half its dignity, -0.5 more in a dusthana): x8, so -12 ... +8 (Rahu and Ketu: nodeGivers below);
//  - navamsa (half its dignity there): x10, so -10 debilitated ... +10 exalted; vargottama +8;
//  - shadbala (shadbala.js, PyJHora's shad_bala): (ratio to the required rupas - 1) x 1.5, -1 ... +1, so up to +/-11;
//    a provisional sthana bala (-0.75 ... +0.75, up to +/-8) only where shadbala cannot be worked out;
//  - subathuvam and papathuvam (subathuvam.js, after Aditya Guruji): the good light a graha receives less the harm, x8, at most
//    +/-16. On the 60 reference charts this has the same spread (6.4 points) as the plain count it took the place of on
//    26 Dec 2026, by the user's choice: +4 for each benefic joining or aspecting it, -4 for each malefic, -5 if severely
//    afflicted. That count is still used where no light is given (the tests' "before"). It showed no gain on known lives.
// Yogas that change a graha's own strength (standard Parashari rules, the site's own points):
//  - neecha bhanga, by Aditya Guruji's count (A-006, D-020): see neechaBhanga below. One way out of the debilitation gives
//    little, five or more bring the start up to 90; a raja yoga (+10) needs strong light from outside as well;
//  - parivartana (two grahas in each other's rasis): each counts as in its own rasi (D-028, D-048), so the start is raised to
//    the own-rasi score, 80; with H6, H8 or H12 too (D-015, D-026);
//  - dig bala (directional strength at its best): Guru and Budha in H1, Chandra and Shukra in H4, Shani in H7,
//    Surya and Mangal in H10, +6;
//  - retrograde (vakra) Mangal, Budha, Guru, Shukra or Shani: its cheshta bala from shadbala.js, 60 virupas = +8
//    (a flat +8 where shadbala cannot be worked out). In shadbala (BPHS; PVR ch. 15 lists cheshta bala among the six
//    sources) motional strength is highest for a vakra graha, as it is then closest to the earth and brightest. Its results tend to come late or after repeated effort (readings.js says so);
//    the disputed rule that a vakra graha reverses exaltation and debilitation is not used, and the book score itself
//    takes nothing off, as K.N. Rao advises;
//  - pancha mahapurusha yoga (Mangal, Budha, Guru, Shukra or Shani in its own or exaltation rasi in a kendra), +5.
// Rahu and Ketu, which the book leaves out, start 20 below the dignity scale (exalted 80 ... debilitated 0), so that
// the other terms can still tell one node from another.
// PVR (ch. 7): for a lord of only the 6th, 8th or 12th a low real strength is good for its bhava; a note says so.
export const REAL_WEIGHTS = { placeUp: 8, placeDown: 12, star: 8, navamsa: 10, vargottama: 8, bala: 32 / 3, influence: 8, cap: 16, severe: 5, light: 8, combust: 10, giver: 12, afflict: 8 };
// Affliction by BPHS: a malefic in the same rasi as a graha, or aspecting it, afflicts it whatever the degrees between them, and an
// afflicted graha loses strength. Subathuvam (after Aditya Guruji) lets off a malefic about 15 degrees away or one that is itself
// subathuva; so each afflicting malefic still takes at least W.afflict points times its weight below (Shani, Rahu full; Mangal, Ketu
// three quarters; Surya, a malefic Chandra or Budha half), less the harm subathuvam already charges for it, so nothing counts twice.
// Severe affliction (conditions.js) takes W.severe more when the light does not already grade it harmful. At most W.cap in all.
// Surya with Budha is not counted (Budha-Aditya; Budha's combustion is counted already). The points are the site's own.
const AFFLICT_WEIGHT = { 6: 1, 7: 1, 2: 0.75, 8: 0.75, 0: 0.5, 1: 0.5, 3: 0.5 };
function bphsAffliction(j, lt, W = REAL_WEIGHTS) {
  let ids = [...new Set(j.bad || [])].filter((m) => m !== j.id && !(j.id > 6 && m > 6) && !(j.id === 3 && m === 0));
  if (ids.includes(7) && ids.includes(8)) ids = ids.filter((m) => m !== 8); // the node pair counts once
  let pts = 0; const who = [];
  for (const m of ids) {
    const charged = lt.harm.filter((x) => x.by === m || (x.by === undefined && x.text.startsWith(NAMES[m]))).reduce((a, x) => a + x.v, 0) * W.light;
    const miss = W.afflict * AFFLICT_WEIGHT[m] - charged;
    if (miss >= 0.5) { pts += miss; who.push(NAMES[m]); }
  }
  const sev = j.severe && !["harmful", "severe"].includes(lt.grade) ? W.severe : 0;
  return { points: -Math.min(W.cap, pts + sev), who, sev: !!sev };
}
const DIG_START = { 4: 80, 5: 60, 3: 40, 2: 25, 1: 10, 0: 0 };
const KENDRAS = [1, 4, 7, 10], DIG_HOUSE = { 0: 10, 1: 4, 2: 10, 3: 1, 4: 1, 5: 4, 6: 7 };
const MAHAPURUSHA = { 2: "Ruchaka", 3: "Bhadra", 4: "Hamsa", 5: "Malavya", 6: "Sasa" };
// Combustion beyond K.N. Rao's 3 degrees (which takes its 10 in the book's score), up to the classical limits the site reads
// (readings.js combustRetro): -10. The exceptions are Aditya Guruji's: Budha has none (his articles of 10 Mar 2020 and May 2019,
// C-034), so he loses only within the 3 degrees, where PVR (ch. 11) too calls him combust when "too close"; Shukra is not
// fully harmed (24 Oct 2013; the old texts differ, C-034), so half; and any graha has its light back by parivartana (C-004),
// vargottama or Guru joining or aspecting it (May 2019), or exaltation in the navamsa (Astro Answers 218). The points are ours.
// Bright Chandra's adhi yoga (6th, 7th or 8th from him) gives it back too (D-015, D-046), vargottama only half (D-027 is guarded),
// and these hold however close the graha is to Surya (D-015, D-059 of the blog): so within the 3 degrees as well.
const elongOf = (judged) => { const l = (id) => judged.find((x) => x.id === id).lon; return (((l(1) - l(0)) % 360) + 360) % 360; };
const isBright = (e) => e >= 108 && e < 240, nearFull = (e) => Math.abs(e - 180) <= 24; // subathuvam.js chandraLight
const adhi = (j, judged) => j.id !== 1 && isBright(elongOf(judged)) && [5, 6, 7].includes((j.sign - judged.find((x) => x.id === 1).sign + 12) % 12);
const swapWith = (j, judged, R = BOOK_RULES) => { const h = R.lord[j.sign], o = judged.find((x) => x.id === h); return j.id <= 6 && h !== j.id && o && R.lord[o.sign] === j.id ? h : null; };
export function combustTerm(j, judged, W = REAL_WEIGHTS, R = BOOK_RULES, close = false) {
  if (!j.combust || j.id < 1 || j.id > 6 || (j.id === 3 && !close)) return null;
  const h = swapWith(j, judged, R), full = close || j.id !== 5 ? W.combust : W.combust / 2;
  const back = [h !== null && `parivartana with ${NAMES[h]}`, adhi(j, judged) && "bright Chandra's adhi yoga",
    j.id !== 4 && (j.withIt.includes(4) ? "Guru joins it" : j.aspectedBy.includes(4) && "Guru aspects it"), j.code9 === 4 && "exalted in the navamsa"].filter(Boolean);
  if (back.length) return { points: 0, back };
  return { points: j.part?.vargottama ? full / 2 : full, back, half: !!j.part?.vargottama };
}
// Neecha bhanga, after Aditya Guruji's ten ways (A-006), with the ways this site already had: he wants most of them met, four or
// five (D-020), and light in the graha that lifts it (D-055). Each way counts one; a way through a graha that is itself
// afflicted, or through a waning Chandra's kendra (D-053), counts half. Not neecha at all: vargottama (D-057), opposite a Chandra
// very near full (D-020), or facing another neecha graha (D-026: both rise as if exalted). The shares are ours.
const BENEFIC_RASI = [1, 2, 5, 6, 8, 11]; // Shukra's, Budha's and Guru's
export function neechaBhanga(j, judged, R = BOOK_RULES) {
  if (j.id > 6 || j.code !== 0) return null;
  const by = (id) => judged.find((x) => x.id === id), moon = by(1), e = elongOf(judged), why = []; let n = 0;
  const k = (g, from) => KENDRAS.includes(((g.sign - from + 12) % 12) + 1), put = (t, w = 1) => { n += w; why.push(t + (w < 1 ? " (half)" : "")); };
  const d = R.lord[j.sign], D = by(d), ex = Object.keys(R.exalted).map(Number).find((g) => R.exalted[g].sign === j.sign), lent = (g) => (g.afflicted ? 0.5 : 1), wane = isBright(e) || e < 108 ? 1 : 0.5;
  const linked = [...j.withIt, ...j.aspectedBy], facing = j.aspectedBy.find((id) => id <= 6 && by(id).code === 0 && (by(id).sign + 6) % 12 === j.sign);
  if ([4, 5].includes(D.code)) put(`its rasi lord ${NAMES[d]} is ${D.code === 4 ? "exalted" : "in its own rasi"}`, lent(D));
  if (swapWith(j, judged, R) !== null) put(`parivartana with ${NAMES[d]}`); else if (swapWith(D, judged, R) !== null) put(`its rasi lord ${NAMES[d]} is in parivartana`);
  const up = j.withIt.filter((id) => id <= 6 && by(id).code === 4); if (up.length) put(`exalted ${up.map((id) => NAMES[id]).join(" and ")} joins it`, Math.max(...up.map((id) => lent(by(id)))));
  if (KENDRAS.includes(j.house)) put("in a kendra from the Lagna"); else if (j.id !== 1 && k(j, moon.sign)) put("in a kendra from Chandra", wane);
  if (KENDRAS.includes(D.house)) put(`its rasi lord ${NAMES[d]} is in a kendra from the Lagna`, lent(D)); else if (d !== 1 && j.id !== 1 && k(D, moon.sign)) put(`its rasi lord ${NAMES[d]} is in a kendra from Chandra`, Math.min(lent(D), wane));
  if (ex !== undefined && ex !== j.id && !up.includes(ex) && (KENDRAS.includes(by(ex).house) || (ex !== 1 && j.id !== 1 && k(by(ex), moon.sign)))) put(`${NAMES[ex]}, exalted in ${RASI[j.sign]}, is in a kendra from the Lagna or Chandra`, lent(by(ex)));
  if (linked.includes(d)) put(`its rasi lord ${NAMES[d]} ${j.withIt.includes(d) ? "joins" : "aspects"} it`, lent(D));
  if (j.part?.retro) put("it is vakra");
  if (j.code9 === 4) put("it is exalted in the navamsa"); else if (BENEFIC_RASI.includes(j.n9)) put("in a benefic's rasi in the navamsa");
  const whole = j.part?.vargottama ? "vargottama, so it loses nothing" : j.id !== 1 && nearFull(e) && (moon.sign + 6) % 12 === j.sign ? "opposite a Chandra near full, so not counted as neecha" : facing !== undefined ? `faces ${NAMES[facing]}, neecha too: both rise` : "";
  const share = whole ? 1 : n >= 5 ? 1 : n >= 4 ? 0.85 : n >= 3 ? 0.6 : n >= 2 ? 0.35 : n >= 1 ? 0.15 : n > 0 ? 0.08 : 0;
  const outside = up.some((id) => !by(id).afflicted) || linked.some((id) => id === 4 || id === 5) || adhi(j, judged);
  return { n, share, why: whole ? [whole] : why, raja: share >= 0.85 && outside };
}
// Pushkara navamsa (D-059): 24 of the 108 padas; a small part of the light, so a small plus.
const PUSHKARA = [[7, 9], [3, 5], [6, 8], [1, 3]]; // padas of a rasi: fiery, earthy, airy, watery
export const pushkara = (lon) => { const s = Math.floor(lon / 30) % 12; return PUSHKARA[s % 4].includes(Math.floor((lon - s * 30) / (10 / 3)) + 1); };
// Yoga terms for graha j, from the judged grahas (conditions.js judgeGrahas). start: its points before them.
export function strengthYogas(j, judged, start = 0, R = BOOK_RULES) {
  const out = [], by = (id) => judged.find((x) => x.id === id);
  const nb = neechaBhanga(j, judged, R), sw = swapWith(j, judged, R);
  const lift = nb ? Math.round(nb.share * Math.max(0, 90 - start)) : 0, own = sw !== null ? Math.max(0, 100 - R.deduct.own - start) : 0;
  if (own > lift) out.push({ label: `parivartana with ${NAMES[sw]}: counts as in its own rasi`, points: own });
  else if (lift) out.push({ label: `neecha bhanga${nb.share < 0.6 ? " in part" : ""}: ${nb.why.join("; ")}`, points: lift });
  if (nb?.raja) out.push({ label: "neecha bhanga raja yoga", points: 10 });
  if (j.id <= 6) {
    // Surya at his point of dig bala with a combust Shukra or Guru: better than his own rasi (D-071, D-061)
    if (j.id === 0 && j.house === 10 && [4, 5].some((id) => j.withIt.includes(id) && by(id).combust)) out.push({ label: "dig bala with a combust Shukra or Guru, whose light he takes", points: 10 });
    if (pushkara(j.lon)) out.push({ label: "pushkara navamsa", points: 4 });
    if (DIG_HOUSE[j.id] === j.house) out.push({ label: `dig bala (at its best in H${j.house})`, points: 6 });
    if (j.part?.retro && j.id >= 2 && j.code === 4) out.push({ label: "exalted but vakra: a little less than full", points: -5 }); // Answer of 2 Jul 2019
    else if (j.part?.retro && j.id >= 2) {
      const ch = j.part.shadbala?.cheshta; // shadbala.js: cheshta bala in virupas; 60 = full strength of motion = +8
      if (Number.isFinite(ch)) { const v = Math.round(8 * Math.min(60, Math.max(0, ch)) / 60); if (v) out.push({ label: `retrograde: cheshta bala ${Math.round(ch)} virupas (strength of motion); results may come late`, points: v }); }
      else out.push({ label: "retrograde: full cheshta bala (strength of motion); results may come late", points: 8 });
    }
    if (MAHAPURUSHA[j.id] && KENDRAS.includes(j.house) && [4, 5].includes(j.code)) out.push({ label: `${MAHAPURUSHA[j.id]} mahapurusha yoga`, points: 5 });
  }
  return out;
}
// Rahu and Ketu give the results of others (Aditya Guruji's book, pp. 133 and 172): first of the graha joined to them and of their rasi
// lord, alike here since the two pages swap them; then of the graha that aspects them; the nakshatra lord comes near the end, unlike
// for the other seven. So the Real strength of these givers takes the place of the nakshatra term: 100% +12, 50% 0, 0% -12.
// He gives the order, the weights are ours. W.giver = 0 brings back the nakshatra term (for tests).
const GIVER = { join: 1, lord: 1, aspect: 0.5, star: 0.25 };
export function nodeGivers(j, score, R = BOOK_RULES) {
  const mean = (ids) => ids.reduce((a, id) => a + score(id), 0) / ids.length, own = (l) => l.filter((id) => id <= 6), out = [];
  for (const [how, ids] of [["join", own(j.withIt)], ["lord", [R.lord[j.sign]]], ["aspect", own(j.aspectedBy)], ["star", own([j.starLord])]]) if (ids.length) out.push({ how, ids, w: GIVER[how], v: (mean(ids) - 50) / 50 });
  return { mark: out.reduce((a, g) => a + g.w * g.v, 0) / out.reduce((a, g) => a + g.w, 0), out };
}
// light: subathuvam.js's entries by id. Where given, its points take the place of the +4 / -4 for each benefic and malefic and of
// the -5 for severe affliction; entry.light leaves out what is scored elsewhere here (rasi, bhava, dig bala), so nothing counts twice.
// The label names each source once, by whether it gives more light or more harm.
const lightLabel = (lt, id) => {
  const by = {}, tally = (list, k) => list.forEach((x) => { const n = NAMES.findIndex((m) => x.text.includes(m)); if (x.by !== "own" && n >= 0) by[n] = (by[n] || 0) + k * x.v; });
  tally(lt.help, 1); tally(lt.harm, -1);
  const pick = (k, self) => Object.keys(by).map(Number).filter((n) => by[n] * k > 0.04).sort((a, b) => (by[b] - by[a]) * k).map((n) => (n === id ? self : NAMES[n])).join(", ");
  const g = pick(1, "its own brightness"), b = pick(-1, "its own dark phase");
  return `${lt.light >= 0 ? "subathuvam" : "papathuvam"}: ${[g && `light from ${g}`, b && `harm from ${b}`].filter(Boolean).join("; ")}`;
};
export function realStrength(book, judged, W = REAL_WEIGHTS, light = null) {
  const done = {}; // the seven come before the nodes in chart.judged, so their scores are known when the nodes ask
  return judged.map((j) => {
    const b = book.find((x) => x.id === j.id), q = { ...(j.part || {}) }, adds = [];
    if (j.id > 6 && q.bad) { // Rahu and Ketu always face each other: the other node is not an affliction
      const other = j.id === 7 ? "Ketu" : "Rahu", n = q.bad.filter((x) => x.startsWith(other)).length;
      q.bad = q.bad.filter((x) => !x.startsWith(other)); q.influence += n * 0.5;
    }
    const start = b && b.covered ? b.score : DIG_START[j.code];
    const add = (label, pts) => { const v = Math.round(pts); if (v) adds.push({ label, points: v }); };
    // Hidden houses (D-052 of the blog, D-039, D-053, D-012): Shukra is hidden in H3 and H8 only; malefics are at home in H6; a
    // malefic Lagna lord, and Shani or Mangal with Ketu, are better hidden.
    const evil = [0, 2, 6, 7, 8].includes(j.id), hid = [6, 8, 12].includes(j.house);
    const home = hid && ((j.id === 5 && j.house !== 8) || (evil && j.house === 6) || ([2, 6].includes(j.id) && ((j.owns || []).includes(1) || (j.withIt.includes(8) && !j.withIt.includes(8 - j.id)))));
    if (j.id === 5 && j.house === 3) add("H3 from the Lagna, where Shukra is hidden", -W.placeDown);
    else if (!home) add(`H${j.house} from the Lagna`, q.place * (q.place < 0 ? W.placeDown : W.placeUp));
    const nodeWay = j.id > 6 && W.giver && Object.keys(done).length === 7;
    if (nodeWay) { const g = nodeGivers(j, (id) => done[id]), HOW = { join: "with it", lord: "rasi lord", aspect: "aspecting it", star: "nakshatra lord" };
      add(`gives for ${g.out.map((x) => `${x.ids.map((id) => NAMES[id]).join(", ")} (${HOW[x.how]})`).join("; ")}`, g.mark * W.giver); }
    else if (q.star !== undefined) add(`nakshatra lord ${NAMES[j.starLord]}`, q.star * W.star);
    add("navamsa", (q.navamsa || 0) * W.navamsa);
    const near = !!b?.deductions?.some((d) => d.label.startsWith("Combust")), ct = combustTerm(j, judged, W, BOOK_RULES, near); // near: the start has lost the 10 already
    if (ct && near) add(ct.half ? "combust, but vargottama: half given back" : "combust, but its light is given back", W.combust - ct.points);
    else if (ct?.points) add(`combust${j.id === 5 ? " (Shukra loses half)" : ""}${ct.half ? ", vargottama: half" : ""}`, -ct.points);
    if (q.vargottama) add("vargottama", W.vargottama);
    if (q.bala !== undefined) add(j.id > 6 ? "bala" : q.shadbala ? `shadbala ${q.shadbala.rupas.toFixed(2)} rupas (${Math.round(q.shadbala.ratio * 100)}% of the required)` : "sthana bala", q.bala * W.bala);
    const cap = (x) => Math.max(-W.cap, Math.min(W.cap, x)), ng = q.good?.length || 0, nb = q.bad?.length || 0;
    const lt = light?.[j.id];
    if (lt) add(lightLabel(lt, j.id), cap(lt.light * W.light));
    if (lt && W.afflict) { const a = bphsAffliction(j, lt, W);
      if (a.points) add(`afflicted (BPHS)${a.who.length ? ` by ${a.who.join(", ")}, joining or aspecting it in the rasi chart` : ""}${a.sev ? `${a.who.length ? "; " : ""}severely` : ""}`, a.points); }
    if (ng && !lt) add(`helped by ${q.good.join(", ")}`, cap(ng * W.influence / 2));
    if (nb && !lt) add(`afflicted by ${q.bad.join(", ")}`, cap((q.influence - ng / 2) * W.influence));
    if (j.severe && !lt) add("severely afflicted", -W.severe);
    adds.push(...strengthYogas(j, judged, start));
    const score = Math.max(0, Math.min(100, start + adds.reduce((a, d) => a + d.points, 0)));
    if (j.id <= 6) done[j.id] = score;
    const dus = (j.owns || []).filter((h) => [6, 8, 12].includes(h));
    const note = dus.length && j.owns.every((h) => [6, 8, 12].includes(h))
      ? `As lord of only H${dus.join(" and H")}, ${score < 45 ? "its weakness is good" : "its strength can bring trouble"} for ${dus.length > 1 ? "those bhavas" : "that bhava"}: obstacles are ${score < 45 ? "overcome easily" : "harder to overcome"} (PVR ch. 7).`
      : "";
    const cnote = ct?.back.length ? `Combust, but it takes nothing off: ${ct.back.join(", ")}.` : "";
    const verdict = score >= 70 ? "strong" : score >= 45 ? "middling" : "weak";
    // With the light known, its grade gives these words too, so that the page never calls one graha both harmful and well disposed.
    const w = lt ? { afflicted: ["harmful", "severe"].includes(lt.grade), severe: lt.grade === "severe", wellDisposed: ["good", "strong"].includes(lt.grade) } : { afflicted: j.afflicted, severe: j.severe, wellDisposed: j.wellDisposed };
    return { id: j.id, start, bookCovered: !!(b && b.covered), adds, score, verdict, ...w, light: lt || null, note: [note, cnote].filter(Boolean).join(" ") };
  });
}

// One strength for the whole site: the Real strength percentage also gives chart.judged its verdict and score, which the
// "If ... is weak" sentences, the area readings and the topic verdicts (Life areas), the argalas and the raja yogas read.
// The words keep one set of cuts (under 45% weak, 70% and over strong), and the score is the same line put on the scale of
// conditions.js, where -0.5 or less is weak and 1.5 or more strong. Affliction is a separate judgement and stays as it is.
// markOfReal: the same percentage as a factor of the area readings, in place of the dignity, the bhava from the
// Lagna and the combustion, which it holds, so that each counts once. Set on the 60 reference charts so that it has the mean and
// spread the three had together: 61% counts 0, 100% +2.5, 0% -3.8 (3 points up since
// subathuvam came in, as the average graha rose by that).
export const markOfReal = (pct) => (pct - 61) * 0.063;
export const markOfLife = (pct) => (pct - 62) * 0.053; // the same for the timeline, which gave the bhava half the weight
export const scoreOfReal = (pct) => (pct - 45) * 0.08 - 0.5;
export function applyRealStrength(chart, light = chart.light || subathuvam(chart)) {
  chart.real = Object.fromEntries(realStrength(grahaStrength(chart), chart.judged, undefined, light).map((r) => [r.id, r]));
  for (const j of chart.judged) {
    const r = chart.real[j.id], say = (t) => t.replace(/(score [+−]?[\d.]+|Real strength \d+%)$/, `Real strength ${r.score}%`);
    j.real = r.score; j.score = scoreOfReal(r.score); j.verdict = r.verdict === "middling" ? "moderate" : r.verdict;
    j.wellDisposed = !j.afflicted && (j.verdict === "strong" || (j.verdict !== "weak" && j.good.length > 0 && !j.bad.length));
    j.reasons = say(j.reasons); j.brief = say(j.brief);
    if (!r.light) r.wellDisposed = j.wellDisposed;
  }
  return chart.real;
}
