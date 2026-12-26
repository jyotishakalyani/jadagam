// Chart analysis after P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 13, in our own words:
//   §13.2 functional nature (Table 30): the lords of trines are functional benefics; the lords of the 3rd, 6th and 11th
//         functional malefics; a kendra lord is a functional malefic if a natural benefic and neutral if a natural
//         malefic; the lords of the 2nd, 8th and 12th are neutral (the 8th the worst of them); a graha owning a kendra
//         and a trikona is a yogakaraka. Where a graha owns two rasis the book weighs both; Table 30 is its result and
//         is used as printed. Chandra is not listed for the movable Lagnas Mesha, Tula and Makara, where she owns a
//         kendra: waxing (a natural benefic) she is a functional malefic, waning (a natural malefic) neutral.
//         A functional benefic in a kendra (sustenance) or trikona (prosperity) gives good results; a functional malefic
//         there does not, unless very strong; a functional malefic in the 3rd, 6th, 8th or 12th does good by spoiling
//         that bad house. A graha that joins, aspects or owns both the Lagna and the Hora Lagna is a yogada for money;
//         both the Lagna and the Ghatika Lagna, for power and authority: it brings good luck whatever its nature.
//   §13.3 baadhakas (Table 31): for a house in a movable / fixed / dual rasi, the 11th / 9th / 7th from it is its
//         baadhaka sthaana and its lord the baadhaka; their periods, and those of grahas in that rasi, trouble that house.
//         (Mesha's baadhakas are Shani and Rahu, Makara's Mangal and Ketu, as co-lords of Kumbha and Vrischika.)
//   §13.4.2 family members: in the D-12 the rasi holding the 9th lord is the father's lagna and the one holding the
//         4th lord the mother's; in the D-3 the 3rd, 5th, 7th lords are the 1st, 2nd, 3rd younger siblings and the 11th,
//         9th, 7th lords the 1st, 2nd, 3rd elder ones; in the D-7 the 5th, 7th, 9th lords are the 1st, 2nd, 3rd children.
//         In the D-3 and D-7 houses are counted backwards when the Lagna is an even rasi.
// Judging a relative's lagna (who sits in it, how its lord is placed, its 10th lord) is the site's own simple reading
// of the book's Example 45, where Sanjay Gandhi is read from the 3rd lord's rasi in Rajiv Gandhi's D-3.
import { vargaSign } from "./vargas.js?v=75";
import { signOwner } from "./yogas.js?v=75";

export const PVR13 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 13";
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

// Table 30, by Lagna rasi: [yogakarakas, functional benefics, neutrals, malefics] (0 Surya .. 6 Shani).
export const TABLE30 = [
  [[], [0, 2, 4], [], [3, 5, 6]],        // Mesha (Chandra by paksha)
  [[6], [0, 3, 6], [2], [1, 4, 5]],      // Vrishabha
  [[], [5], [1, 3, 6], [0, 2, 4]],       // Mithuna
  [[2], [1, 2, 4], [0, 6], [3, 5]],      // Kataka
  [[2], [0, 2, 4], [1], [3, 5, 6]],      // Simha
  [[], [3, 5], [0, 6], [1, 2, 4]],       // Kanya
  [[6], [3, 5, 6], [], [0, 2, 4]],       // Tula (Chandra by paksha)
  [[], [1, 4], [0, 2], [3, 5, 6]],       // Vrischika
  [[], [0, 2], [1, 3, 4], [5, 6]],       // Dhanus
  [[5], [3, 5, 6], [0], [2, 4]],         // Makara (Chandra by paksha)
  [[5], [5, 6], [0, 3], [1, 2, 4]],      // Kumbha
  [[], [1, 2], [4], [0, 3, 5, 6]],       // Meena
];

// Functional nature of Surya..Shani for a Lagna: "benefic" | "neutral" | "malefic" (Rahu and Ketu: null, not in Table 30).
export function functionalNature(lagna, id, waxing) {
  if (id > 6) return null;
  const [, ben, neu, mal] = TABLE30[lagna];
  if (ben.includes(id)) return "benefic";
  if (mal.includes(id)) return "malefic";
  if (neu.includes(id)) return "neutral";
  return id === 1 ? (waxing ? "malefic" : "neutral") : "neutral";
}
export const isYogakaraka = (lagna, id) => TABLE30[lagna][0].includes(id);

// Table 31: the baadhaka sthaana of a rasi and its baadhaka(s).
export function baadhaka(sign) {
  const k = sign % 3 === 0 ? 11 : sign % 3 === 1 ? 9 : 7; // movable, fixed, dual
  const sthaana = (sign + k - 1) % 12;
  const lords = { 0: [2], 1: [5], 2: [3], 3: [1], 4: [0], 5: [3], 6: [5], 7: [2, 8], 8: [4], 9: [6], 10: [6, 7], 11: [4] }[sthaana];
  return { k, sthaana, lords };
}

// When the baadhaka lord can harm, after Aditya Guruji's articles (adhithyaguruji.blogspot.com 2013/07 A-002, 2019/03 D-052 and
// 2019/06), in our own words: only when it is strong and pure, that is in its own or exalted rasi, or in a benefic's rasi with
// Guru or Shukra joining or aspecting it, and with no Shani, Mangal, Rahu, Ketu or dark waning Chandra joining or aspecting it. It
// is worst in the baadhaka sthana itself. In its other own rasi, hidden (6th, 8th or 12th; for Shukra the 3rd or 8th) from
// the baadhaka sthana, it does not harm; his examples of an exalted or benefic-aspected lord harm even there. Such a lord first
// gives its good and the setback comes late in its period. He names one lord for each Lagna, so Rahu and Ketu as co-lords do not count.
// level: 2 in the baadhaka sthana, 1 elsewhere, 0 not able to harm. The marks (BAADHAKA_MARK) are the site's own.
const OWNER = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4], EXALTED = [0, 1, 9, 5, 3, 11, 6], LOOKS = { 1: [7], 2: [4, 7, 8], 4: [5, 7, 9], 5: [7], 6: [3, 7, 10] };
export const BAADHAKA_MARK = [0, -0.3, -0.6];
export function baadhakaHarm(chart, id) {
  const b = baadhaka(chart.lagna.sign), P = chart.planets;
  if (!b.lords.includes(id)) return null;
  if (id > 6) return { level: 0, why: "a co-lord only, which this rule does not count" };
  const s = P[id].sign, el = (((P[1].lon - P[0].lon) % 360) + 360) % 360;
  const links = (j) => j !== id && (P[j].sign === s || (LOOKS[j] || []).some((o) => (P[j].sign + o - 1) % 12 === s));
  const bad = [2, 6, 7, 8].concat(el >= 330 ? [1] : []).filter(links), help = [4, 5].filter(links), from = ((s - b.sthaana + 12) % 12) + 1;
  if (bad.length) return { level: 0, why: `${list(bad.map((j) => (j === 1 ? "the dark waning Chandra" : NAMES[j])))} ${bad.length > 1 ? "join or aspect" : "joins or aspects"} it` };
  if (s === b.sthaana) return { level: 2, why: "strong in the baadhaka sthana itself and free of malefics" };
  if (EXALTED[id] === s) return { level: 1, why: "exalted and free of malefics" };
  if (help.length && [4, 5].includes(OWNER[s])) return { level: 1, why: `in a benefic's rasi, with ${list(help.map((j) => NAMES[j]))} joining or aspecting it, and free of malefics` };
  if (OWNER[s] !== id) return { level: 0, why: "it is not strong enough by rasi" };
  return (id === 5 ? [3, 8] : [6, 8, 12]).includes(from) ? { level: 0, why: `it is hidden in the ${ord(from)} from the baadhaka sthana` } : { level: 1, why: "in its own rasi and free of malefics" };
}
export const baadhakaSays = (h) => (h.level ? `the baadhaka lord of the Lagna, ${h.why}: its good comes first, and a setback can come late in its period` : `the baadhaka lord of the Lagna, but not able to harm (${h.why})`);

// The functional analysis of the rasi chart: per graha its nature, yogakaraka, yogada (money / power), and the
// houses it is a baadhaka for.
export function functionalAnalysis(chart, tables) {
  const L = chart.lagna.sign, P = chart.planets, owners = tables.house_owners;
  const waxing = (chart.found?.benefics || []).includes(1);
  const joinsAspectsOwns = (id, s) => P[id].sign === s || P[id].aspects.some((a) => a.sign === s) || owners[s] === id
    || (id === 7 && s === 10) || (id === 8 && s === 7);
  const HL = chart.hl?.sign, GL = chart.gl?.sign;
  return P.map((p) => {
    const id = p.id, nat = functionalNature(L, id, waxing);
    const baadhakaFor = [];
    for (let h = 1; h <= 12; h++) if (baadhaka((L + h - 1) % 12).lords.includes(id)) baadhakaFor.push(h);
    return { id, name: p.name, nature: nat, yogakaraka: isYogakaraka(L, id),
      yogadaMoney: HL != null && joinsAspectsOwns(id, L) && joinsAspectsOwns(id, HL),
      yogadaPower: GL != null && joinsAspectsOwns(id, L) && joinsAspectsOwns(id, GL), baadhakaFor, house: p.house };
  });
}

const BHAVA_TOPIC = { 1: "Personality", 2: "Wealth", 3: "Siblings", 4: "Housing", 5: "Children", 6: "Enemies",
  7: "Marriage", 8: "Health", 9: "Other", 10: "Career", 11: "Wealth", 12: "Travel" };
const KENDRA = [1, 4, 7, 10], TRIKONA = [1, 5, 9], BAD = [3, 6, 8, 12];

// Readings from the functional analysis (rasi chart): placements, yogakaraka, yogada and the Lagna's baadhaka.
export function functionalReadings(chart, tables, FA = functionalAnalysis(chart, tables)) {
  const L = chart.lagna.sign, J = chart.judged || [], out = [];
  const say = (topic, text, tone = 0) => out.push({ topic, text, tone });
  for (const f of FA) {
    if (!f.nature) continue;
    const h = f.house, strong = J[f.id]?.verdict === "strong", weak = J[f.id]?.verdict === "weak";
    const where = `${f.name}, a functional ${f.nature}${f.yogakaraka ? " and the yogakaraka" : ""} for ${RASI[L]} Lagna, is in H${h}`;
    if ((f.nature === "benefic" || f.yogakaraka) && (KENDRA.includes(h) || TRIKONA.includes(h)))
      say(BHAVA_TOPIC[h], `${where}, a ${TRIKONA.includes(h) && h !== 1 ? "trikona (prosperity)" : "kendra (sustenance)"}: it gives good results for the matters of H${h}${weak ? ", though less, as it is weak" : ""}.`, 1);
    else if (f.nature === "malefic" && (KENDRA.includes(h) || TRIKONA.includes(h)))
      say(BHAVA_TOPIC[h], strong ? `${where}, a ${TRIKONA.includes(h) && h !== 1 ? "trikona" : "kendra"}: a functional malefic does not do well there, but this one is strong, so the harm is small.`
        : `${where}, a ${TRIKONA.includes(h) && h !== 1 ? "trikona" : "kendra"}: a functional malefic there is not good for the matters of H${h}.`, strong ? 0 : -1);
    else if (f.nature === "malefic" && BAD.includes(h))
      say(BHAVA_TOPIC[h], `${where}: a functional malefic in the ${h === 3 ? "3rd" : "dusthana H" + h} does good by spoiling the bad side of that house.`, 1);
  }
  FA.filter((f) => f.yogakaraka).forEach((f) => say("Career", `${f.name} owns a kendra and a trikona from the ${RASI[L]} Lagna: it is the yogakaraka, the best graha of this chart, and its periods bring rise and success${J[f.id]?.verdict === "weak" ? ", in a smaller measure, as it is weak here" : ""}.`, 1));
  const ym = FA.filter((f) => f.yogadaMoney).map((f) => f.name), yp = FA.filter((f) => f.yogadaPower).map((f) => f.name);
  if (ym.length) say("Wealth", `${list(ym)} ${ym.length > 1 ? "join, aspect or own" : "joins, aspects or owns"} both the Lagna and the Hora Lagna: ${ym.length > 1 ? "yogadas" : "a yogada"} for money, bringing good luck in money matters whatever the functional nature.`, 1);
  if (yp.length) say("Career", `${list(yp)} ${yp.length > 1 ? "join, aspect or own" : "joins, aspects or owns"} both the Lagna and the Ghatika Lagna: ${yp.length > 1 ? "yogadas" : "a yogada"} for power and authority, bringing good luck in position and status.`, 1);
  const b = baadhaka(L), occ = chart.planets.filter((p) => p.sign === b.sthaana && !b.lords.includes(p.id)).map((p) => p.name);
  say("Personality", `The Lagna is in ${RASI[L]}, a ${["movable", "fixed", "dual"][L % 3]} rasi, so its baadhaka sthaana is the ${ord(b.k)} from it, ${RASI[b.sthaana]}, and ${list(b.lords.map((i) => NAMES[i]))} ${b.lords.length > 1 ? "are the baadhakas" : "is the baadhaka"}: the periods of ${b.lords.length > 1 ? "these grahas" : "this graha"}${occ.length ? ` and of ${list(occ)} (in ${RASI[b.sthaana]})` : ""} can bring obstructions and troubles to the self and health.`, -1);
  return out;
}

// The baadhaka of an area's divisional chart: its Lagna and the area's main house (§13.3's D-10 example).
export function vargaBaadhakas(chart, n, houses) {
  const Ld = ((chart.lagna.lon % 30) + 30) % 30, L = vargaSign(n, chart.lagna.sign, Ld);
  const pos = chart.planets.map((p) => vargaSign(n, p.sign, ((p.lon % 30) + 30) % 30));
  return [1, ...houses.filter((h) => h !== 1)].map((h) => {
    const s = (L + h - 1) % 12, b = baadhaka(s);
    return { h, sign: s, ...b, occupants: pos.map((x, id) => (x === b.sthaana && !b.lords.includes(id) ? id : -1)).filter((id) => id >= 0) };
  });
}

// §13.4.2: the lagnas of family members, and a short reading of each.
export const RELATIVES = [
  { key: "father", n: 12, k: 9, who: "the father", topic: "Parents" },
  { key: "mother", n: 12, k: 4, who: "the mother", topic: "Parents" },
  { key: "younger1", n: 3, k: 3, who: "the first younger sibling", topic: "Siblings", dir: true },
  { key: "younger2", n: 3, k: 5, who: "the second younger sibling", topic: "Siblings", dir: true },
  { key: "elder1", n: 3, k: 11, who: "the first elder sibling", topic: "Siblings", dir: true },
  { key: "elder2", n: 3, k: 9, who: "the second elder sibling", topic: "Siblings", dir: true },
  { key: "child1", n: 7, k: 5, who: "the first child", topic: "Children", dir: true },
  { key: "child2", n: 7, k: 7, who: "the second child", topic: "Children", dir: true },
  { key: "child3", n: 7, k: 9, who: "the third child", topic: "Children", dir: true },
];
const VNAME = { 12: "D-12", 3: "D-3", 7: "D-7" };
// The rasi of the k-th house from L; in the D-3 and D-7 (dir) counted backwards from an even rasi.
export const relativeHouseSign = (L, k, dir) => (dir && L % 2 === 1 ? L - (k - 1) + 120 : L + k - 1) % 12;
export function relativeLagnas(chart, tables) {
  const S = tables.house_strengths_of_planets, ben = new Set((chart.found?.benefics || [4, 5]).filter((x) => typeof x === "number"));
  return RELATIVES.map((r) => {
    const Ld = ((chart.lagna.lon % 30) + 30) % 30, L = vargaSign(r.n, chart.lagna.sign, Ld);
    const pos = chart.planets.map((p) => [vargaSign(r.n, p.sign, ((p.lon % 30) + 30) % 30), ((p.lon % 30) + 30) % 30]);
    const back = r.dir && L % 2 === 1; // an even rasi (Vrishabha, Kataka, ...) counts backwards
    const owner = (s) => signOwner(tables, [L, Ld], pos, s);
    const houseSign = relativeHouseSign(L, r.k, r.dir), lord = owner(houseSign), RL = pos[lord][0];
    const from = (s) => ((s - RL + 12) % 12) + 1; // houses from the relative's lagna, counted forwards
    const inRL = pos.map((x, id) => (x[0] === RL ? id : -1)).filter((id) => id >= 0);
    const lagnaLord = owner(RL), llh = from(pos[lagnaLord][0]), lls = S[lagnaLord][pos[lagnaLord][0]];
    const tenthLord = owner((RL + 9) % 12), tlh = from(pos[tenthLord][0]);
    let score = 0; const why = [];
    const dign = (id, s) => ({ 5: "in its own rasi", 4: "exalted", 0: "debilitated" }[S[id][s]] || "");
    for (const id of inRL) {
      if (id === lagnaLord || id === lord) continue; // the lord that marks this lagna always sits in it
      const d = dign(id, RL), good = ben.has(id) || S[id][RL] >= 4;
      score += good ? 1 : -1; if (S[id][RL] === 0) score -= 0.5;
      why.push(`${NAMES[id]}${d ? " " + d : ""} sits in it`);
    }
    const llWord = [1, 4, 7, 10, 5, 9].includes(llh) ? "well placed" : [6, 8, 12].includes(llh) ? "badly placed" : "fairly placed";
    score += llWord === "well placed" ? 1 : llWord === "badly placed" ? -1 : 0;
    score += lls >= 4 ? 1 : lls === 0 ? -1 : 0;
    why.push(`its lord ${NAMES[lagnaLord]} is ${llh === 1 ? "in it" : `in the ${ord(llh)} from it`}${dign(lagnaLord, pos[lagnaLord][0]) ? ", " + dign(lagnaLord, pos[lagnaLord][0]) : ""} (${llWord})`);
    score += [1, 4, 7, 10, 5, 9, 11, 3].includes(tlh) ? 0.5 : [6, 8, 12].includes(tlh) ? -0.5 : 0;
    why.push(`its 10th lord ${NAMES[tenthLord]} is ${tlh === 1 ? "in it" : `in the ${ord(tlh)} from it`}`);
    const lean = score >= 1.5 ? "good" : score <= -1 ? "hard" : "mixed";
    const text = `In the ${VNAME[r.n]} (Lagna ${RASI[L]}${r.dir ? (back ? ", an even rasi, so counted backwards" : ", an odd rasi, so counted forwards") : ""}), the ${ord(r.k)} house is ${RASI[houseSign]} and its lord ${NAMES[lord]} sits in ${RASI[RL]}: read ${RASI[RL]} as the lagna of ${r.who}. ${why.join("; ").replace(/^./, (c) => c.toUpperCase())}. ${lean === "good"
      ? `This points to a fortunate, capable ${r.who.replace(/^the /, "")}.` : lean === "hard" ? `This points to a harder life for ${r.who}, or a strained bond.` : `This points to a mixed fortune for ${r.who}.`}`;
    return { ...r, L, houseSign, lord, lagna: RL, inLagna: inRL, lagnaLord, score, lean, text };
  });
}

// Items for Life areas.
export function functionalItems(readings, relatives, areaBaadhakas) {
  const src = `Functional nature, baadhakas (${PVR13.replace("Vedic Astrology: An Integrated Approach, ", "")})`;
  return [...readings.map((r) => ({ text: r.text, source: src, topic: r.topic, fallback: r.topic })),
    ...relatives.filter((r) => !/2|3/.test(r.key)).map((r) => ({ text: r.text, source: `Family members (${PVR13.replace("Vedic Astrology: An Integrated Approach, ", "")})`, topic: r.topic, fallback: r.topic })),
    ...areaBaadhakas.map((a) => ({ text: a.text, source: src, topic: a.topic, fallback: a.topic }))];
}

// The baadhaka readings of each area's divisional chart (vargaread.js AREAS: [n, houses] of its first varga).
export function areaBaadhakas(chart, areas) {
  return areas.filter((a) => a.vargas?.length).map((a) => {
    const [n, hs] = a.vargas[0], main = hs[0];
    const [lg, mh] = vargaBaadhakas(chart, n, [main]);
    const line = (x, label) => `${label} is in ${RASI[x.sign]}, a ${["movable", "fixed", "dual"][x.sign % 3]} rasi: its baadhaka sthaana is ${RASI[x.sthaana]} and ${list(x.lords.map((i) => NAMES[i]))} ${x.lords.length > 1 ? "are its baadhakas" : "its baadhaka"}${x.occupants.length ? `, with ${list(x.occupants.map((i) => NAMES[i]))} in ${RASI[x.sthaana]}` : ""}`;
    const text = `${a.name}, baadhakas in the D-${n}: ${line(lg, "the Lagna")}${mh && mh.h !== 1 ? `; H${mh.h} ${line(mh, "").trim()}` : ""}. The periods of these grahas can bring obstructions in ${a.what}.`;
    return { key: a.key, topic: a.topic, n, text, lords: [...new Set([...lg.lords, ...(mh ? mh.lords : [])])] };
  });
}
