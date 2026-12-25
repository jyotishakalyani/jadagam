// Graha condition and score, following "Learn Hindu Astrology Easily", Lesson 2.
// Every graha starts at 100% and loses points for where it sits. Edit BOOK_RULES to change the
// degrees, relationships or deductions; nothing else needs to change.
// Graha ids: 0 Surya, 1 Chandra, 2 Mangal, 3 Budha, 4 Guru, 5 Shukra, 6 Shani (7 Rahu, 8 Ketu: not covered by the book).
// Rasi numbers: 0 Mesha ... 11 Meena.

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
        notes.push(`In planetary war with ${q.name} (${fmt(sep(p.lon, q.lon))} apart); the book gives no firm rule.`);
    }
    if (p.retro) notes.push("Retrograde: the book advises no conclusion without research, so no deduction here; the real strength adds its cheshta bala.");
    if (c.lord != null && c.lord !== p.id) {
      const h = ((chart.planets.find((q) => q.id === c.lord).sign - p.sign + 12) % 12) + 1;
      const temporal = [2, 3, 4, 10, 11, 12].includes(h) ? "temporal friend" : "temporal enemy";
      notes.push(`Rasi lord ${NAMES[c.lord]} sits ${h === 1 ? "with it" : `${h}${{ 2: "nd", 3: "rd" }[h] || "th"} from it`}: ${temporal} (the book says this modifies the relationship).`);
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
//  - nakshatra lord (half its dignity, -0.5 more in a dusthana): x8, so -12 ... +8;
//  - navamsa (half its dignity there): x10, so -10 debilitated ... +10 exalted; vargottama +8;
//  - shadbala (shadbala.js, PyJHora's shad_bala): (ratio to the required rupas - 1) x 1.5, -1 ... +1, so up to +/-11;
//    a provisional sthana bala (-0.75 ... +0.75, up to +/-8) only where shadbala cannot be worked out;
//  - each natural benefic joining or aspecting it +4, each malefic -4 (Rahu and Ketu together count once), at most
//    +/-16 in all; severely afflicted (conditions.js's rule) -5 more. Plain affliction is already in the malefics' points.
// Yogas that change a graha's own strength (standard Parashari rules, the site's own points):
//  - neecha bhanga: a debilitated graha whose debilitation is cancelled by any of: the lord of its rasi, or the graha
//    exalted there, in a kendra from the Lagna or from Chandra; that lord joining or aspecting it; the graha exalted
//    there joining it; itself exalted in the navamsa. +35; a neecha bhanga raja yoga (two or more of these, or the
//    graha in a kendra from the Lagna) +10 more;
//  - parivartana (two grahas in each other's rasis): each acts from its own rasi, +10 each; not when either is in a
//    dusthana (dainya parivartana, which brings trouble rather than strength);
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
export const REAL_WEIGHTS = { placeUp: 8, placeDown: 12, star: 8, navamsa: 10, vargottama: 8, bala: 32 / 3, influence: 8, cap: 16, severe: 5 };
const DIG_START = { 4: 80, 5: 60, 3: 40, 2: 25, 1: 10, 0: 0 };
const KENDRAS = [1, 4, 7, 10], DIG_HOUSE = { 0: 10, 1: 4, 2: 10, 3: 1, 4: 1, 5: 4, 6: 7 };
const MAHAPURUSHA = { 2: "Ruchaka", 3: "Bhadra", 4: "Hamsa", 5: "Malavya", 6: "Sasa" };
// Yoga terms for graha j, from the judged grahas (conditions.js judgeGrahas).
export function strengthYogas(j, judged, R = BOOK_RULES) {
  const out = [], by = (id) => judged.find((x) => x.id === id), moon = by(1).sign;
  const kendraOf = (g, from) => KENDRAS.includes(((g.sign - from + 12) % 12) + 1);
  const inKendra = (g, self) => g.house && (KENDRAS.includes(g.house) || (self !== 1 && g.id !== 1 && kendraOf(g, moon)));
  if (j.id <= 6 && j.code === 0) {
    const d = R.lord[j.sign], e = Object.keys(R.exalted).map(Number).find((g) => R.exalted[g].sign === j.sign);
    const why = [];
    if (d !== j.id && inKendra(by(d), d)) why.push(`its rasi lord ${NAMES[d]} is in a kendra from the Lagna or Chandra`);
    if (e !== undefined && e !== j.id && inKendra(by(e), e)) why.push(`${NAMES[e]}, exalted in ${RASI[j.sign]}, is in a kendra from the Lagna or Chandra`);
    if (j.withIt.includes(d) || j.aspectedBy.includes(d)) why.push(`its rasi lord ${NAMES[d]} ${j.withIt.includes(d) ? "joins" : "aspects"} it`);
    if (e !== undefined && j.withIt.includes(e)) why.push(`${NAMES[e]}, exalted there, joins it`);
    if (j.code9 === 4) why.push("it is exalted in the navamsa");
    if (why.length) {
      out.push({ label: `neecha bhanga: ${why.join("; ")}`, points: 35 });
      if (why.length >= 2 || KENDRAS.includes(j.house)) out.push({ label: "neecha bhanga raja yoga", points: 10 });
    }
  }
  if (j.id <= 6) {
    const h = R.lord[j.sign], o = by(h);
    if (h !== j.id && h <= 6 && R.lord[o.sign] === j.id && ![6, 8, 12].includes(j.house) && ![6, 8, 12].includes(o.house))
      out.push({ label: `parivartana with ${NAMES[h]} (each in the other's rasi)`, points: 10 });
    if (DIG_HOUSE[j.id] === j.house) out.push({ label: `dig bala (at its best in H${j.house})`, points: 6 });
    if (j.part?.retro && j.id >= 2) {
      const ch = j.part.shadbala?.cheshta; // shadbala.js: cheshta bala in virupas; 60 = full strength of motion = +8
      if (Number.isFinite(ch)) { const v = Math.round(8 * Math.min(60, Math.max(0, ch)) / 60); if (v) out.push({ label: `retrograde: cheshta bala ${Math.round(ch)} virupas (strength of motion); results may come late`, points: v }); }
      else out.push({ label: "retrograde: full cheshta bala (strength of motion); results may come late", points: 8 });
    }
    if (MAHAPURUSHA[j.id] && KENDRAS.includes(j.house) && [4, 5].includes(j.code)) out.push({ label: `${MAHAPURUSHA[j.id]} mahapurusha yoga`, points: 5 });
  }
  return out;
}
export function realStrength(book, judged, W = REAL_WEIGHTS) {
  return judged.map((j) => {
    const b = book.find((x) => x.id === j.id), q = { ...(j.part || {}) }, adds = [];
    if (j.id > 6 && q.bad) { // Rahu and Ketu always face each other: the other node is not an affliction
      const other = j.id === 7 ? "Ketu" : "Rahu", n = q.bad.filter((x) => x.startsWith(other)).length;
      q.bad = q.bad.filter((x) => !x.startsWith(other)); q.influence += n * 0.5;
    }
    const start = b && b.covered ? b.score : DIG_START[j.code];
    const add = (label, pts) => { const v = Math.round(pts); if (v) adds.push({ label, points: v }); };
    add(`H${j.house} from the Lagna`, q.place * (q.place < 0 ? W.placeDown : W.placeUp));
    if (q.star !== undefined) add(`nakshatra lord ${NAMES[j.starLord]}`, q.star * W.star);
    add("navamsa", (q.navamsa || 0) * W.navamsa);
    if (q.vargottama) add("vargottama", W.vargottama);
    if (q.bala !== undefined) add(j.id > 6 ? "bala" : q.shadbala ? `shadbala ${q.shadbala.rupas.toFixed(2)} rupas (${Math.round(q.shadbala.ratio * 100)}% of the required)` : "sthana bala", q.bala * W.bala);
    const cap = (x) => Math.max(-W.cap, Math.min(W.cap, x)), ng = q.good?.length || 0, nb = q.bad?.length || 0;
    if (ng) add(`helped by ${q.good.join(", ")}`, cap(ng * W.influence / 2));
    if (nb) add(`afflicted by ${q.bad.join(", ")}`, cap((q.influence - ng / 2) * W.influence));
    if (j.severe) add("severely afflicted", -W.severe);
    adds.push(...strengthYogas(j, judged));
    const score = Math.max(0, Math.min(100, start + adds.reduce((a, d) => a + d.points, 0)));
    const dus = (j.owns || []).filter((h) => [6, 8, 12].includes(h));
    const note = dus.length && j.owns.every((h) => [6, 8, 12].includes(h))
      ? `As lord of only H${dus.join(" and H")}, ${score < 45 ? "its weakness is good" : "its strength can bring trouble"} for ${dus.length > 1 ? "those bhavas" : "that bhava"}: obstacles are ${score < 45 ? "overcome easily" : "harder to overcome"} (PVR ch. 7).`
      : "";
    const verdict = score >= 70 ? "strong" : score >= 45 ? "middling" : "weak";
    return { id: j.id, start, bookCovered: !!(b && b.covered), adds, score, verdict, afflicted: j.afflicted, severe: j.severe, wellDisposed: j.wellDisposed, note };
  });
}
