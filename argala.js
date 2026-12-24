// Argala (intervention) and virodhargala (obstruction), after P.V.R. Narasimha Rao, Vedic Astrology: An Integrated
// Approach, ch. 10 (§10.5-10.7), retold in our own words.
// Grahas in the 2nd, 4th and 11th from a rasi (or from a graha) cause primary argala on it, and those in the 5th a
// secondary argala: they decide part of its matters. A benefic's argala helps (subhargala), a malefic's harms
// (papargala). Grahas in the 12th, 10th, 3rd and 9th obstruct (virodhargala) the argala from the 2nd, 4th, 11th and
// 5th respectively. Where both sides hold grahas, the side with more grahas wins; with equal numbers, the stronger side
// (by the strength scores of conditions.js — the book says to compare strengths). Several malefics in the 3rd cause
// argala instead of obstructing (§10.6). For a rasi holding Ketu, the counting runs backwards.
// Meaning of each source (§10.7): the 2nd sustains the matter, the 4th drives its mood and progress, the 11th is a
// catalyst for gains from it, the 5th adds to it.
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const MALEFIC = new Set([0, 2, 6, 7, 8]);
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
export const PVR10 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 10";
const PAIRS = [[2, 12, "sustains it"], [4, 10, "drives its mood and progress"], [11, 3, "acts as a catalyst for gains from it"], [5, 9, "adds to it"]];
export const HOUSE_WORD = { 1: "the self", 2: "wealth, family and speech", 3: "courage, effort and siblings", 4: "home, mother and comforts",
  5: "intelligence and children", 6: "enemies, illness and service", 7: "the spouse and partners", 8: "obstacles, hard work and longevity",
  9: "fortune, father and dharma", 10: "work and status", 11: "gains and friends", 12: "losses, foreign lands and liberation" };

// Argalas on a rasi. P: signs of the 9 grahas; J: judged grahas (for the strength comparison); exclude: grahas not
// counted (a graha is not its own argala). Returns [{ k, from, by, obstructed, by2, kind: "subha"|"papa"|"mixed" }].
export function argalaOn(sign, P, J, exclude = []) {
  const dir = P[8] === sign ? -1 : 1;
  const at = (k) => { const s = (((sign + dir * (k - 1)) % 12) + 12) % 12; return P.map((x, id) => (x === s && !exclude.includes(id) ? id : -1)).filter((id) => id >= 0); };
  const sc = (ids) => ids.reduce((a, id) => a + (J?.[id]?.score ?? 0), 0);
  const out = [];
  for (const [k, v] of PAIRS) {
    let by = at(k), by2 = at(v);
    if (v === 3 && by2.filter((id) => MALEFIC.has(id)).length >= 2) { by = [...by, ...by2]; by2 = []; } // malefics in the 3rd: argala
    if (!by.length) continue;
    const obstructed = by2.length > by.length || (by2.length === by.length && sc(by2) > sc(by));
    const b = by.filter((id) => !MALEFIC.has(id)).length, m = by.length - b;
    out.push({ k, by, by2, obstructed, kind: b && m ? "mixed" : b ? "subha" : "papa" });
  }
  return out;
}

// Readings: argalas on the main bhava of each topic and on its main karaka. Returns { items, factors }.
const TOPIC_HOUSE = { Personality: 1, Wealth: 2, Siblings: 3, Housing: 4, Education: 4, Children: 5, Enemies: 6, Health: 1,
  Marriage: 7, Career: 10, Business: 7, Parents: 9, Travel: 12, Other: 12, Vehicles: 4 };
const TOPIC_KARAKA = { Marriage: 5, Career: 6, Children: 4, Education: 3, Parents: 0, Wealth: 4, Housing: 2, Siblings: 2, Health: 0 };
const KAR_WORD = { 6: "livelihood and karma", 5: "marriage", 4: "children and wealth", 3: "learning", 0: "the father and vitality", 2: "property and siblings" };
// The nature of work a graha with argala on Shani gives (PVR's Example 36: Shukra — an actor and showman; Surya — politics).
const WORK = { 0: "politics, government or authority", 1: "dealing with the public", 2: "engineering, the forces or sport", 3: "trade, writing or communication",
  4: "teaching, law or religion", 5: "acting, entertainment, the arts or luxury goods", 6: "hard, steady work", 7: "foreign or unconventional fields", 8: "research, healing or spiritual work" };

export function argalaReadings(chart, tables) {
  const J = chart.judged || [], P = chart.planets.map((p) => p.sign), L = chart.lagna.sign;
  const items = [], factors = {};
  const src = `Argala (${PVR10.replace(", Vedic Astrology: An Integrated Approach", "")})`;
  const hOf = (s) => ((s - L + 12) % 12) + 1;
  const describe = (a, target) => {
    const who = list(a.by.map((id) => NAMES[id])), s = (P[a.by[0]]), h = hOf(s);
    const kind = a.kind === "subha" ? "a benefic intervention" : a.kind === "papa" ? "a malefic intervention" : "a mixed intervention";
    const tail = a.obstructed ? ` — but ${list(a.by2.map((id) => NAMES[id]))} in the ${ord(a.k === 2 ? 12 : a.k === 4 ? 10 : a.k === 11 ? 3 : 9)} obstruct${a.by2.length > 1 ? "" : "s"} it, so it does not decide the matter`
      : a.by2.length ? ` — ${list(a.by2.map((id) => NAMES[id]))} try to obstruct it but fail` : "";
    return `${who} in H${h} (the ${ord(a.k)} from ${target}, ${HOUSE_WORD[h]}): ${kind}, which ${PAIRS.find(([k]) => k === a.k)[2]}${tail}.`;
  };
  for (const [topic, h] of Object.entries(TOPIC_HOUSE)) {
    const sign = (L + h - 1) % 12, A = argalaOn(sign, P, J);
    const target = `H${h}`;
    if (!A.length) { items.push({ text: `No graha has argala on ${target} (${HOUSE_WORD[h]}): nothing outside intervenes decisively in it.`, source: src, topic, fallback: topic }); continue; }
    items.push({ text: `Argala on ${target} (${HOUSE_WORD[h]}): ${A.map((a) => describe(a, target)).join(" ")}`, source: src, topic, fallback: topic });
    let s = 0;
    A.filter((a) => !a.obstructed).forEach((a) => { const w = a.k === 5 ? 0.125 : 0.25; s += a.kind === "subha" ? w : a.kind === "papa" ? -w : 0; });
    if (s) (factors[topic] ||= []).push({ score: Math.max(-0.75, Math.min(0.75, s)), text: `Argala: ${s > 0 ? "benefic" : "malefic"} intervention on ${target} (${list(A.filter((a) => !a.obstructed).flatMap((a) => a.by).map((id) => NAMES[id]))})` });
  }
  for (const [topic, k] of Object.entries(TOPIC_KARAKA)) {
    const A = argalaOn(P[k], P, J, [k]).filter((a) => !a.obstructed);
    if (!A.length) continue;
    const who = [...new Set(A.flatMap((a) => a.by))];
    let text = `Argala on ${NAMES[k]}, the karaka of ${KAR_WORD[k]}: ${list(who.map((id) => NAMES[id]))} decide${who.length > 1 ? "" : "s"} part of it (${A.map((a) => `the ${ord(a.k)} from it`).join(", ")}).`;
    if (k === 6) text += ` The livelihood comes through ${list(who.map((id) => WORK[id]))}.`;
    items.push({ text, source: src, topic, fallback: topic });
  }
  return { items, factors, on: (sign, exclude) => argalaOn(sign, P, J, exclude) };
}
