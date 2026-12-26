// The Jaimini System section: chara karakas, Karakamsa, arudha padas, Jaimini raja yogas, argala and Chara dasa, read
// together. Rules after the Jaimini Upadesa Sutras (adhyaya 1) as they are commonly taught, with the Chara dasa of
// K.N. Rao, retold in our own words. PyJHora has no such readings, so nothing here is a PyJHora text.
//
// Conventions:
//   - aspects are rasi drishti only (dasas.js rasiAspects), never graha drishti;
//   - Karakamsa is the navamsa rasi of the Atma karaka, and houses from it are counted in the navamsa (D9);
//   - karakas: eight with Rahu (the site's default) or K.N. Rao's seven, chosen by `method` (karakas.js);
//   - benefics are Chandra, Budha, Guru and Shukra; malefics Surya, Mangal, Shani, Rahu and Ketu;
//   - tones (good, mixed, hard) are the site's own weighing of dignity, company and place, not a rule of the sutras.
// These readings stay in their own section: they do not change the topic verdicts, which were calibrated without them.
import { vargaSign } from "./vargas.js?v=58";
import { signOwner } from "./yogas.js?v=58";
import { bhavaArudhas, arudhaReadings } from "./arudhas.js?v=58";
import { charaKarakas, KARAKAS, KARAKA_METHOD } from "./karakas.js?v=58";
import { rasiAspects, endOf, split, dated, nowJd, running } from "./dasas.js?v=58";
import { argalaOn, HOUSE_WORD } from "./argala.js?v=58";
import { FIELD } from "./rajayogas.js?v=58";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const MALEFIC = new Set([0, 2, 6, 7, 8]);
const DIG = ["debilitated", "in an enemy's rasi", "in a neutral rasi", "in a friend's rasi", "exalted", "in its own rasi"]; // by strength code
const DIG_SCORE = [-1, -0.25, 0, 0.25, 1, 0.8];
const m12 = (x) => ((x % 12) + 12) % 12;
const rel = (from, s) => m12(s - from) + 1;
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th"); // n is 1-12 here
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const names = (ids) => list(ids.map((id) => NAMES[id]));
const toneOf = (s) => (s >= 0.8 ? "good" : s <= -0.8 ? "hard" : "mixed");
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

export const JAREAS = ["Self and purpose", "Career and status", "Wealth", "Marriage", "Children", "Home and family", "Learning", "Health and rivals", "Spiritual path"];
const TOPIC_AREA = { Personality: "Self and purpose", Other: "Self and purpose", Career: "Career and status", Business: "Career and status", Wealth: "Wealth",
  Marriage: "Marriage", Education: "Learning", Vehicles: "Home and family", Enemies: "Health and rivals" };

// ------------------------------------------------------------------ texts
// The Atma karaka: what the soul has come to learn.
const AK_LESSON = {
  0: "to lead without pride. Authority comes easily; the lesson is humility",
  1: "to care for others without being ruled by moods. The lesson is compassion",
  2: "to use courage without anger. The lesson is self-control and doing no harm",
  3: "to use intelligence and speech truthfully. The lesson is honest communication",
  4: "to teach and guide with respect for one's own teachers and family. The lesson is wisdom without self-righteousness",
  5: "to enjoy love and beauty without being bound by them. The lesson is purity in relationships",
  6: "to carry duty and sorrow patiently and to ease the burdens of others. The lesson is endurance and service",
  7: "to see through illusion, one's own and that of others. The lesson is to go beyond craving and not be deceived",
};
// The navamsa rasi of the Atma karaka (sutras 1.2). The old images are given with a reading for today.
const KARAKAMSA = [
  "restless energy and small, nagging worries (the sutras speak of mice and cats); act early on little troubles",
  "comfort from land, animals and steady possessions (the sutras speak of cattle)",
  "a busy mind and nervous body; watch the skin and body weight",
  "strong feelings; take care around water and with long-lasting complaints",
  "courage and command; take care with animals (the sutras speak of dogs)",
  "a critical, exact mind; watch digestion, the skin and fire",
  "trade, negotiation and dealing with people as the way forward",
  "deep, private feelings and transformation; take care with water and poisons (the sutras speak of snakes)",
  "high aims, with a warning of falls from vehicles and heights, or from position",
  "gains by water, trade and long effort; watch the skin",
  "public works: the sutras speak of building tanks, gardens and temples",
  "devotion to dharma and an inclination to liberation",
];
const IN_KARAKAMSA = {
  0: "service with the government or people in power, and public work",
  1: "enjoyment, learning and public appeal, more so with Shukra",
  2: "work with fire, metals, tools, weapons or chemistry",
  3: "trade, craft, writing and practical skill",
  4: "knowledge, teaching and a philosophical mind",
  5: "public honour, a love of pleasure and the arts, and vigour into old age",
  6: "well-known work in the family's or a traditional line",
  7: "machines, medicine, poisons (chemicals) or risky and unusual work",
  8: "precise, hidden or technical work, and detachment",
};
const LEARN = { // grahas in the Karakamsa or the 5th from it
  0: "philosophy (Vedanta) and music", 1: "literature, music and reflective study", 2: "logic, law and argument", 3: "interpretation, analysis and commerce",
  4: "wide learning: scripture, grammar and many subjects", 5: "poetry, eloquence and the arts", 6: "slow, solid study, with shyness before an audience",
  7: "technical or unusual subjects", 8: "mathematics and jyotisha",
};
const SPOUSE9 = { // grahas in the 7th from the Karakamsa
  0: "a spouse devoted to their own family and household", 1: "an attractive, gentle spouse", 2: "a strong-willed, energetic spouse", 3: "a spouse skilled in the arts or business",
  4: "a wise, attractive spouse", 5: "a charming, pleasure-loving spouse", 6: "an older, serious or austere spouse", 7: "an unconventional match, or a spouse with a past", 8: "a spouse of unusual or ascetic nature",
};
const HOME9 = { // grahas in the 4th from the Karakamsa
  0: "a simple house", 1: "a fine, large house", 2: "a brick house", 3: "a well-planned house", 4: "a house with much wood", 5: "a fine, large house",
  6: "a stone or old house", 7: "a stone house or an unusual one", 8: "a brick house or a plain one",
};
const DEITY = { 0: "Shiva", 1: "Gauri", 2: "Skanda (Murugan)", 3: "Vishnu", 4: "Shiva with Parvati (Samba Shiva)", 5: "Lakshmi", 6: "Vishnu", 7: "Durga", 8: "Ganesha" };
const DK_NATURE = {
  0: "proud, principled and capable of leading", 1: "caring, sensitive and changeable", 2: "energetic, direct and quick to anger", 3: "youthful, talkative and clever",
  4: "wise, generous and traditional", 5: "charming, artistic and fond of comfort", 6: "hard-working, reserved and mature", 7: "unconventional, ambitious or from another background",
};
const IMAGE = { // grahas in the Arudha Lagna
  0: "a person of authority", 1: "popular and approachable", 2: "forceful and brave", 3: "clever and youthful", 4: "wise and respectable", 5: "attractive and refined",
  6: "serious, hard-working or austere", 7: "unusual, hard to read or controversial", 8: "detached or spiritual",
};
const PADA = [
  ["AL", "Arudha Lagna", "the public image and status"], ["A2", "Dhanapada", "visible wealth and family"], ["A3", "Vikramapada", "visible courage, siblings and writings"],
  ["A4", "Matripada", "home, property and vehicles as others see them"], ["A5", "Mantrapada", "recognition, followers and children"], ["A6", "Rogapada", "rivals, debts and complaints"],
  ["A7", "Darapada", "partners and the people one deals with"], ["A8", "Mrityupada", "setbacks, hidden matters and inheritance"], ["A9", "Bhagyapada", "fortune, teachers and the father"],
  ["A10", "Rajyapada", "career and visible achievements"], ["A11", "Labhapada", "gains and friends"], ["UL", "Upapada", "the marriage and the spouse"],
];
const PAD_AREA = ["Self and purpose", "Wealth", "Home and family", "Home and family", "Children", "Health and rivals", "Career and status", "Health and rivals", "Home and family", "Career and status", "Wealth", "Marriage"];

// ------------------------------------------------------------------ Chara dasa (K.N. Rao)
const ODD_FOOTED = new Set([0, 1, 2, 6, 7, 8]);
// The lord used for the length: for Vrischika (Mangal, Ketu) and Kumbha (Shani, Rahu), if one co-lord sits in the
// rasi the other is used; both in it gives 12; both elsewhere, the one with more company, then the better dignity,
// then the one that gives more years.
export function charaYears(P, S, OWN, r) {
  const n = (id) => { const s = P[id]; if (s === r) return 12; return ODD_FOOTED.has(r) ? m12(s - r) : m12(r - s); };
  const co = r === 7 ? [2, 8] : r === 10 ? [6, 7] : null;
  if (!co) return { lord: OWN[r], years: n(OWN[r]) };
  const [a, b] = co, pick = (id) => ({ lord: id, years: n(id) });
  if (P[a] === r && P[b] === r) return pick(a);
  if (P[a] === r) return pick(b);
  if (P[b] === r) return pick(a);
  const mates = (id) => P.filter((s) => s === P[id]).length;
  if (mates(a) !== mates(b)) return pick(mates(a) > mates(b) ? a : b);
  const strong = (id) => (S[id][P[id]] >= 4 ? 2 : S[id][P[id]] === 0 ? 0 : 1);
  if (strong(a) !== strong(b)) return pick(strong(a) > strong(b) ? a : b);
  return pick(n(a) >= n(b) ? a : b);
}
// The dasas run from the Lagna, forward when the 9th from it is odd-footed, else backward. Twelve equal antardasas,
// from the rasi after the dasa rasi in the same direction, the dasa rasi itself last. After twelve dasas the cycle
// is repeated with the same years (the site's choice), up to 120 years.
export function charaDasa(chart, tables, engine) {
  const P = chart.planets.map((p) => p.sign), L = chart.lagna.sign, S = tables.house_strengths_of_planets, OWN = tables.house_owners;
  const dir = ODD_FOOTED.has(m12(L + 8)) ? 1 : -1, mahas = [];
  let start = chart.jd;
  for (let i = 0; i < 36 && (start - chart.jd) / 365.2425 < 120; i++) {
    const r = m12(L + dir * i), { years, lord } = charaYears(P, S, OWN, r), end = endOf(engine, chart, start, years);
    const m = dated(engine, { rasi: r, name: RASI[r], years, lord, cycle: Math.floor(i / 12) + 1, start, end });
    m.antars = split(engine, chart, start, end, years, Array.from({ length: 12 }, (_, j) => [m12(r + dir * (j + 1)), 1 / 12]))
      .map((a) => dated(engine, { rasi: a.key, name: RASI[a.key], start: a.start, end: a.end, years: a.years }));
    mahas.push(m); start = end;
  }
  return { dir, mahas };
}

// ------------------------------------------------------------------ the whole section
export function jaimini(chart, tables, engine, { method = KARAKA_METHOD.EIGHT, nowMs = Date.now() } = {}) {
  const S = tables.house_strengths_of_planets, OWN = tables.house_owners;
  const L = chart.lagna.sign, P = chart.planets.map((p) => p.sign), deg = chart.planets.map((p) => p.lon % 30);
  const P9 = chart.planets.map((p, i) => vargaSign(9, p.sign, deg[i])), L9 = vargaSign(9, L, chart.lagna.lon % 30);
  const order = charaKarakas(deg, method), kid = {};
  order.forEach((id, i) => { if (id !== null && id !== undefined) kid[KARAKAS[i].key] = id; });
  const { AK, AmK, DK, PK, MK, PiK, BK, GK } = kid;
  const at = (s, pos = P) => pos.flatMap((x, id) => (x === s ? [id] : []));
  const seeing = (s, pos = P) => pos.flatMap((x, id) => (rasiAspects(x, s) ? [id] : []));
  const h = (s) => rel(L, s), where = (s) => `${RASI[s]} (H${h(s)})`;
  const lordOf = (s) => signOwner(tables, [L, chart.lagna.lon % 30], P.map((x, i) => [x, deg[i]]), s);
  const company = (s, self, pos = P) => { // benefics and malefics in or aspecting a rasi
    const sum = (ids, w) => ids.filter((id) => id !== self).reduce((a, id) => a + (MALEFIC.has(id) ? -w : w), 0);
    return clamp(sum(at(s, pos), 0.5) + sum(seeing(s, pos), 0.25), -1, 1);
  };
  const KA = P9[AK], items = [];
  const say = (area, text, tone = "mixed", why = "") => items.push({ area, text, tone, why });

  // --- the karakas
  const place = (k) => ([1, 4, 5, 7, 9, 10, 11].includes(k) ? 0.5 : [6, 8, 12].includes(k) ? -0.5 : 0);
  const karakas = order.map((id, i) => {
    if (id === null || id === undefined) return null;
    const K = KARAKAS[i], c = S[id][P[id]], c9 = S[id][P9[id]], fromAK = rel(P[AK], P[id]);
    const score = DIG_SCORE[c] + 0.6 * DIG_SCORE[c9] + company(P[id], id) * 0.6 + (K.key === "AK" ? 0 : place(fromAK));
    return { key: K.key, name: K.name, of: K.of, id, graha: NAMES[id], deg: id === 7 ? 30 - deg[7] : deg[id], sign: P[id], house: h(P[id]), sign9: P9[id], fromKA: rel(KA, P9[id]), fromAK,
      dignity: DIG[c], dignity9: DIG[c9], with: at(P[id]).filter((x) => x !== id), seen: seeing(P[id]), score, tone: toneOf(score) };
  }).filter(Boolean);
  const kk = Object.fromEntries(karakas.map((k) => [k.key, k]));
  const how = (k) => `${k.key}: ${k.graha} in ${where(k.sign)}, ${k.dignity}; ${k.dignity9} in the navamsa (${RASI[k.sign9]})`
    + (k.key === "AK" ? "" : `; ${k.fromAK === 1 ? "with" : `${ord(k.fromAK)} from`} the AK`)
    + (k.with.length ? `; joined by ${names(k.with)}` : "") + (k.seen.length ? `; rasi drishti from ${names(k.seen)}` : "") + ".";
  const by = (k, good, mixed, hard) => ({ good, mixed, hard }[k.tone]);

  say("Self and purpose", `${NAMES[AK]} is the Atma karaka. The soul is here ${AK_LESSON[AK]}. ` + by(kk.AK, "It is well placed, so the native can live up to this and be respected for it.",
    "It has both help and hindrance, so this is learnt in stages.", "It is under strain, so the lesson tends to come through difficulty, and early setbacks turn into maturity."), kk.AK.tone, how(kk.AK));
  say("Self and purpose", `The Karakamsa, the navamsa rasi of the Atma karaka, is ${RASI[KA]}: ${KARAKAMSA[KA]}.`, "mixed", "Sutras 1.2, on the navamsa of the Atma karaka.");
  say("Career and status", `${NAMES[AmK]} is the Amatya karaka, pointing to ${FIELD[AmK]}. ` + by(kk.AmK, "It is well placed: capable advisers, steady rise and recognition at work.",
    "Progress at work is real but uneven, and depends on choosing good advisers.", "Work asks for extra effort, and changes of role or trouble with superiors are likely before things settle."), kk.AmK.tone, how(kk.AmK));
  say("Career and status", [1, 4, 5, 7, 9, 10].includes(kk.AmK.fromAK) ? `The Amatya karaka is ${kk.AmK.fromAK === 1 ? "with" : `in the ${ord(kk.AmK.fromAK)} from`} the Atma karaka: the work suits the person, and one's abilities are put to use.`
    : [6, 8, 12].includes(kk.AmK.fromAK) ? `The Amatya karaka is in the ${ord(kk.AmK.fromAK)} from the Atma karaka: the job and one's inner wishes pull apart, so a change of field or a parallel interest is common.`
      : `The Amatya karaka is in the ${ord(kk.AmK.fromAK)} from the Atma karaka: work grows by one's own effort and initiative.`,
  [1, 4, 5, 7, 9, 10].includes(kk.AmK.fromAK) ? "good" : [6, 8, 12].includes(kk.AmK.fromAK) ? "hard" : "mixed", "The place of the AmK counted from the AK in the rasi chart.");
  say("Marriage", `${NAMES[DK]} is the Dara karaka: the spouse is likely to be ${DK_NATURE[DK]}. ` + by(kk.DK, "It is well placed: a supportive partner and gains through marriage.",
    "The marriage has warmth and some friction, and does well with patience.", "Marriage may come late or need adjustment; care in choosing a partner matters."), kk.DK.tone, how(kk.DK));
  say("Children", `${NAMES[PK]} is the Putra karaka, for children, students and creative work. ` + by(kk.PK, "It is well placed: joy and pride through them.", "Results are mixed: joy along with worry.",
    "Delay or worry over children is possible; teaching and creative work are also ways it shows."), kk.PK.tone, how(kk.PK));
  say("Home and family", `${NAMES[MK]} is the Matri karaka, for the mother and home. ` + by(kk.MK, "It is well placed: support from the mother and a comfortable home.", "Support from the mother and home comes with ups and downs.",
    "The mother's wellbeing or settling into a home needs attention."), kk.MK.tone, how(kk.MK));
  if (kk.PiK) say("Home and family", `${NAMES[PiK]} is the Pitri karaka, for the father and elders. ` + by(kk.PiK, "It is well placed: guidance and support from the father and seniors.", "The father and seniors help at times and differ at others.",
    "There may be distance from the father or friction with seniors."), kk.PiK.tone, how(kk.PiK));
  say("Home and family", `${NAMES[BK]} is the Bhratri karaka, for siblings${kk.PiK ? "" : ", the father"} and teachers. ` + by(kk.BK, "It is well placed: helpful siblings and good teachers.", "Relations with siblings are uneven but workable.",
    "Distance or disagreement with siblings is possible."), kk.BK.tone, how(kk.BK));
  { // The Gnati karaka: a strong one means strong opponents; what it touches is contested.
    const near = P[GK] === P[AK] || rasiAspects(P[GK], P[AK]);
    say("Health and rivals", `${NAMES[GK]} is the Gnati karaka, for rivals, disputes and illness. ` + (near ? "It joins or aspects the Atma karaka: competition and health need steady attention, and the native grows by facing them."
      : "It does not touch the Atma karaka: rivals and illness do not strike at the core of life."), near ? "hard" : "good", how(kk.GK));
  }

  // --- from the Karakamsa, in the navamsa
  const k9 = (n) => at(m12(KA + n - 1), P9), rasi9 = (n) => RASI[m12(KA + n - 1)];
  const inKA = k9(1).filter((id) => id !== AK);
  say("Career and status", `${[NAMES[AK], ...inKA.map((id) => NAMES[id])].length > 1 ? `${names([AK, ...inKA])} are` : `${NAMES[AK]} is`} in the Karakamsa: ${list([AK, ...inKA].map((id) => IN_KARAKAMSA[id]))}.`, "mixed", `Grahas in ${RASI[KA]} in the navamsa.`);
  const learn = [...new Set([...k9(1), ...k9(5)])];
  say("Learning", `The Karakamsa and the 5th from it show the bent of the mind. ${learn.map((id) => `${NAMES[id]}: ${LEARN[id]}`).join("; ")}.`
    + (learn.includes(1) && learn.includes(4) ? " Chandra and Guru together here are the sutras' mark of an author." : ""), learn.some((id) => !MALEFIC.has(id)) ? "good" : "mixed", `Navamsa: ${names(learn)} in ${RASI[KA]} or ${rasi9(5)}.`);
  const g4 = k9(4);
  if (g4.length) say("Home and family", `${names(g4)} in the 4th from the Karakamsa: ${list([...new Set(g4.map((id) => HOME9[id]))])}.`
    + (g4.some((id) => S[id][P9[id]] === 4) ? " An exalted graha there promises a grand home." : ""), g4.some((id) => [1, 5].includes(id) || S[id][P9[id]] === 4) ? "good" : "mixed", `The 4th from the Karakamsa is ${rasi9(4)}.`);
  const g7 = k9(7);
  if (g7.length) say("Marriage", `${names(g7)} in the 7th from the Karakamsa: ${list(g7.map((id) => SPOUSE9[id]))}.`, g7.every((id) => MALEFIC.has(id)) ? "mixed" : "good", `The 7th from the Karakamsa is ${rasi9(7)}.`);
  const g3 = k9(3);
  if (g3.length) { const m = g3.filter((id) => MALEFIC.has(id)); say("Self and purpose", m.length ? `${names(m)} in the 3rd from the Karakamsa: brave and willing to take risks.` : `${names(g3)} in the 3rd from the Karakamsa: gentle and cautious, avoiding a fight.`, m.length ? "good" : "mixed", `The 3rd from the Karakamsa is ${rasi9(3)}.`); }
  const g10 = k9(10);
  if (g10.includes(3)) say("Career and status", "Budha in the 10th from the Karakamsa: becomes well known for skill or knowledge.", "good", `The 10th from the Karakamsa is ${rasi9(10)}.`);
  const o10 = g10.filter((id) => id !== 3);
  if (o10.length) say("Career and status", `${names(o10)} in the 10th from the Karakamsa: ${o10.some((id) => !MALEFIC.has(id)) ? "steady, respected work and charity" : "hard work under pressure, with results that take time"}.`, o10.some((id) => !MALEFIC.has(id)) ? "good" : "mixed", `The 10th from the Karakamsa is ${rasi9(10)}.`);
  const g9 = k9(9);
  if (g9.length) { const b = g9.filter((id) => !MALEFIC.has(id));
    say("Spiritual path", b.length ? `${names(b)} in the 9th from the Karakamsa: truthful, drawn to dharma and devoted to teachers.` : `${names(g9)} in the 9th from the Karakamsa: questions tradition and has to find a trustworthy teacher with care.`, b.length ? "good" : "mixed", `The 9th from the Karakamsa is ${rasi9(9)}.`); }
  { // Ishta devata and moksha: the 12th from the Karakamsa.
    const s12 = m12(KA + 11), in12 = at(s12, P9), as12 = seeing(s12, P9);
    const code = (id) => DIG_SCORE[S[id][P9[id]]];
    const best = (ids) => ids.slice().sort((a, b) => code(b) - code(a))[0];
    const d = in12.length ? best(in12) : as12.length ? best(as12) : OWN[s12];
    const src = in12.length ? "in" : as12.length ? "aspecting" : "lord of";
    say("Spiritual path", `Ishta devata: ${NAMES[d]}, ${src} the 12th from the Karakamsa, points to the worship of ${DEITY[d]}.`, "good",
      `The 12th from the Karakamsa is ${RASI[s12]}. The best placed graha in it is taken, else the best placed one aspecting it, else its lord. Lists of deities differ between traditions; one's family deity always stands.`);
    if (in12.includes(8)) say("Spiritual path", `Ketu in the 12th from the Karakamsa: a strong pull to liberation (moksha)${in12.some((id) => !MALEFIC.has(id)) ? ", helped by the benefic with it" : ""}.`, "good", "Sutras 1.2.");
    else if (in12.some((id) => !MALEFIC.has(id))) say("Spiritual path", `${names(in12.filter((id) => !MALEFIC.has(id)))} in the 12th from the Karakamsa: merit and a good path after this life.`, "good", "Sutras 1.2.");
  }

  // --- arudha padas
  const A = bhavaArudhas(chart, tables, 1).A, AL = A[0], UL = A[11];
  const padas = A.map((s, i) => {
    const lord = lordOf(s), fromAL = rel(AL, s), inn = at(s), score = company(s, -1) + 0.6 * DIG_SCORE[S[lord][P[lord]]] + (i ? place(fromAL) : 0);
    return { key: PADA[i][0], name: PADA[i][1], of: PADA[i][2], sign: s, house: h(s), in: inn, seen: seeing(s), lord, lordSign: P[lord], lordDignity: DIG[S[lord][P[lord]]], fromAL, score, tone: toneOf(score) };
  });
  const padaText = (p) => ({ good: `${p.of} are well supported and seen favourably`, mixed: `${p.of} bring mixed results`, hard: `${p.of} come under pressure or draw criticism` }[p.tone]);
  padas.forEach((p, i) => { p.text = `${p.name} (${p.key}): ${i === 5 || i === 7 ? { good: `${p.of} stay manageable`, mixed: `${p.of} come and go`, hard: `${p.of} need attention` }[p.tone] : padaText(p)}.`; });
  const padaWhy = (p) => `${p.key} in ${where(p.sign)}; its lord ${NAMES[p.lord]} is ${p.lordDignity} in ${RASI[p.lordSign]}` + (p.in.length ? `; holds ${names(p.in)}` : "") + (p.seen.length ? `; rasi drishti from ${names(p.seen)}` : "") + ".";
  padas.forEach((p) => { p.why = padaWhy(p); });
  say("Self and purpose", `The Arudha Lagna is in ${where(AL)}: the public image is built on ${HOUSE_WORD[h(AL)]}.` + (at(AL).length ? ` ${names(at(AL))} in it: seen as ${list(at(AL).map((id) => IMAGE[id]))}.` : ` No graha is in it, so its lord ${NAMES[padas[0].lord]} colours the image: ${IMAGE[padas[0].lord]}.`), padas[0].tone, padas[0].why);
  { const d = rel(L, AL); say("Self and purpose", [6, 8, 12].includes(d) ? `The Arudha Lagna is ${ord(d)} from the Lagna: people often misjudge the native, and the image differs from the real person.` : `The Arudha Lagna is ${ord(d)} from the Lagna: the image and the real person ${[1, 4, 5, 7, 9, 10].includes(d) ? "support each other" : "are reasonably close"}.`, [6, 8, 12].includes(d) ? "hard" : "good", `Lagna ${RASI[L]}, AL ${RASI[AL]}.`); }
  const al = (n) => at(m12(AL + n - 1)), alR = (n) => RASI[m12(AL + n - 1)];
  { const g = [...al(2), ...al(7)], w = g.filter((id) => [1, 4, 5].includes(id)), ex = g.filter((id) => S[id][P[id]] === 4 && !w.includes(id));
    if (w.length) say("Wealth", `${names(w)} in the 2nd or 7th from the Arudha Lagna: wealth and a good standing.`, "good", `The 2nd from AL is ${alR(2)}, the 7th ${alR(7)}.`);
    if (ex.length) say("Wealth", `${names(ex)}, exalted, in the 2nd or 7th from the Arudha Lagna: wealth and fame.`, "good", `The 2nd from AL is ${alR(2)}, the 7th ${alR(7)}.`);
    if (al(2).includes(8)) say("Health and rivals", "Ketu in the 2nd from the Arudha Lagna: signs of age show early.", "mixed", `The 2nd from AL is ${alR(2)}.`);
    const n7 = al(7).filter((id) => id >= 7);
    if (n7.length) say("Health and rivals", `${names(n7)} in the 7th from the Arudha Lagna: the stomach and digestion need care.`, "mixed", `The 7th from AL is ${alR(7)}.`); }
  { const a = padas[10], b = al(11).length, c = al(12).length;
    say("Wealth", b > c ? "More grahas in the 11th than in the 12th from the Arudha Lagna: gains run ahead of spending." : b < c ? "More grahas in the 12th than in the 11th from the Arudha Lagna: spending keeps pace with gains, so saving needs a plan." : "The 11th and 12th from the Arudha Lagna are balanced: money comes and goes evenly.",
      b > c ? "good" : b < c ? "hard" : "mixed", `The 11th from AL (${alR(11)}) holds ${b ? names(al(11)) : "no graha"}, the 12th (${alR(12)}) ${c ? names(al(12)) : "no graha"}.`); }
  const link = (area, key, what) => { const p = padas.find((x) => x.key === key), d = p.fromAL, bad = [6, 8, 12].includes(d), ok = [1, 3, 4, 5, 7, 9, 10, 11].includes(d);
    say(area, `${p.name} (${key}) is ${d === 1 ? "in the same rasi as" : `${ord(d)} from`} the Arudha Lagna: ${bad ? what[1] : ok ? what[0] : what[2]}.`, bad ? "hard" : ok ? "good" : "mixed", `AL ${RASI[AL]}, ${key} ${RASI[p.sign]}.`); };
  link("Marriage", "A7", ["affection between partners, and dealings with others that help one's standing", "strain between partners or in dealings with others", "partners add to the family's resources"]);
  link("Marriage", "UL", ["the marriage supports one's place in society", "the marriage and public life pull in different directions", "the marriage adds to family and wealth"]);
  link("Career and status", "A10", ["achievements add to one's name", "achievements are not always credited to the native", "achievements add to wealth"]);
  { const u = padas[11], c = S[u.lord][P[u.lord]], s2 = m12(UL + 1), l2 = lordOf(s2), c2 = S[l2][P[l2]], ben = at(s2).filter((id) => !MALEFIC.has(id));
    if (c >= 4) say("Marriage", `The upapada lord ${NAMES[u.lord]} is ${DIG[c]}: a spouse from a good family.`, "good", u.why);
    else if (c === 0) say("Marriage", `The upapada lord ${NAMES[u.lord]} is debilitated: a spouse of humbler background, or a marriage that starts simply.`, "mixed", u.why);
    say("Marriage", ben.length ? `${names(ben)} in the 2nd from the upapada: the marriage is sustained.` : c2 >= 4 ? `The lord of the 2nd from the upapada, ${NAMES[l2]}, is ${DIG[c2]}: the marriage is sustained.` : c2 === 0 ? `The lord of the 2nd from the upapada, ${NAMES[l2]}, is debilitated: the marriage needs care to last.` : `The lord of the 2nd from the upapada, ${NAMES[l2]}, is ${DIG[c2]}: the marriage lasts by ordinary effort.`,
      ben.length || c2 >= 4 ? "good" : c2 === 0 ? "hard" : "mixed", `The 2nd from UL is ${RASI[s2]}.`); }
  // The site's own arudha readings (arudhas.js, after PVR ch. 9), except the plain statement of where AL is.
  arudhaReadings(chart, tables).items.filter((x) => TOPIC_AREA[x.topic] && !x.text.startsWith("The Arudha Lagna (AL)"))
    .forEach((x) => items.push({ area: TOPIC_AREA[x.topic], text: x.text, tone: null, why: x.source + "." }));

  // --- raja yogas by karakas and rasi drishti
  const yogas = [], l5 = lordOf(m12(L + 4));
  const joined = (a, b) => (P[a] === P[b] ? "are together" : rasiAspects(P[a], P[b]) ? "aspect each other by rasi drishti" : null);
  const FRUIT = { "AK-AmK": "rise to authority through one's own ability", "AK-PK": "recognition through intelligence, students or children", "AK-DK": "rise through marriage or partnership",
    "AK-L5": "merit from the past brings position", "AmK-PK": "success as an adviser or through creative work", "AmK-DK": "career helped by the spouse or partners", "AmK-L5": "career helped by learning and good judgement",
    "PK-DK": "a fortunate family life", "PK-L5": "honour through children, learning or followers", "DK-L5": "marriage brings good fortune" };
  const R = { AK, AmK, PK, DK, L5: l5 }, lab = (k) => (k === "L5" ? "the 5th lord" : `the ${k}`);
  const keys = Object.keys(R);
  keys.forEach((a, i) => keys.slice(i + 1).forEach((b) => {
    const x = R[a], y = R[b]; if (x === y) return;
    const j = joined(x, y); if (!j) return;
    const st = (DIG_SCORE[S[x][P[x]]] + DIG_SCORE[S[y][P[y]]]) / 2 + (DIG_SCORE[S[x][P9[x]]] + DIG_SCORE[S[y][P9[y]]]) / 4;
    yogas.push({ name: `${a === "L5" ? "5th lord" : a} and ${b === "L5" ? "5th lord" : b}`, text: `${NAMES[x]} (${lab(a)}) and ${NAMES[y]} (${lab(b)}) ${j}: ${FRUIT[`${a}-${b}`]}.`, level: st >= 0.4 ? "strong" : st <= -0.4 ? "weak" : "moderate" });
  }));
  if (chart.hl && chart.gl) {
    const t = [L, chart.hl.sign, chart.gl.sign], all = NAMES.map((_, id) => id).filter((id) => t.every((s) => P[id] === s || rasiAspects(P[id], s)));
    if (all.length) yogas.push({ name: "Lagna, Hora Lagna and Ghatika Lagna", text: `${names(all)} ${all.length > 1 ? "each join or aspect" : "joins or aspects"} the Lagna, the Hora Lagna (${RASI[t[1]]}) and the Ghatika Lagna (${RASI[t[2]]}): a raja yoga of the sutras, joining self, wealth and power.`, level: "strong" });
  }
  if (joined(1, 5)) yogas.push({ name: "Chandra and Shukra", text: `Chandra and Shukra ${joined(1, 5)}: comforts, vehicles and refinement.`, level: "moderate" });
  { const b = [2, 4, 5].filter((n) => at(m12(P[AK] + n - 1)).some((id) => !MALEFIC.has(id)));
    if (b.length >= 2) yogas.push({ name: "Benefics from the Atma karaka", text: `Benefics in the ${list(b.map(ord))} from the Atma karaka: support, position and an easier rise.`, level: b.length === 3 ? "strong" : "moderate" });
    const m = [3, 6].filter((n) => at(m12(P[AK] + n - 1)).some((id) => MALEFIC.has(id)));
    if (m.length === 2) yogas.push({ name: "Malefics from the Atma karaka", text: "Malefics in both the 3rd and the 6th from the Atma karaka: wins against opposition; leadership in competitive or uniformed work.", level: "strong" }); }
  if (S[AK][KA] >= 4) yogas.push({ name: "Atma karaka in the navamsa", text: `The Atma karaka ${NAMES[AK]} is ${DIG[S[AK][KA]]} in the navamsa: inner strength that carries the whole chart.`, level: "strong" });
  { const n = yogas.filter((y) => y.level !== "weak").length;
    say("Career and status", yogas.length ? `${yogas.length} Jaimini raja yoga${yogas.length > 1 ? "s" : ""} found${n < yogas.length ? `, ${n} of them of moderate or good strength` : ""}: ${n >= 3 ? "strong support for position and recognition" : n ? "some support for position and recognition" : "the promise is there but needs effort to show"}.` : "No Jaimini raja yoga is found: position comes by steady effort rather than sudden rise.", n >= 3 ? "good" : "mixed", "See the Raja yogas and argala tab."); }

  // --- argala (argala.js) on the main points
  const argala = [["Lagna", L, []], ["Arudha Lagna", AL, []], ["Atma karaka", P[AK], [AK]], ["Upapada", UL, []]].map(([name, s, ex]) => {
    const all = argalaOn(s, P, chart.judged, ex), live = all.filter((a) => !a.obstructed);
    const bal = live.reduce((x, a) => x + (a.kind === "subha" ? 1 : a.kind === "papa" ? -1 : 0), 0);
    return { name, sign: s, live, blocked: all.filter((a) => a.obstructed), tone: bal > 0 ? "good" : bal < 0 ? "hard" : "mixed" };
  });

  // --- Chara dasa and its readings
  const cd = charaDasa(chart, tables, engine), t = nowJd(chart, nowMs);
  const THEMES = [["self, health and status", "AK", 0, 1], ["career and achievements", "AmK", 9, 10], ["marriage and partnerships", "DK", 11, 7], ["children, studies and recognition", "PK", 4, 5],
    ["home, property and the mother", "MK", 3, 4], ["the father, teachers and fortune", "PiK", 8, 9], ["siblings and new ventures", "BK", 2, 3], ["competition, debts and health", "GK", 5, 6], ["income and gains", null, 10, 11]];
  const themesOf = (r) => THEMES.map(([name, k, a, hs]) => {
    const why = [], hit = (s, label, inW, asW) => { if (s === r) { why.push(`${label} in it`); return inW; } if (rasiAspects(r, s)) { why.push(`${label} aspected`); return asW; } return 0; };
    let w = 0;
    if (k && kid[k] !== undefined) w += hit(P[kid[k]], `${k} ${NAMES[kid[k]]}`, 3, 1.5);
    w += hit(A[a], PADA[a][0], 2, 1);
    if (m12(L + hs - 1) === r) { w += 2; why.push(`it is H${hs}`); }
    return { name, w, why };
  }).filter((x) => x.w >= 1.5).sort((a, b) => b.w - a.w).slice(0, 3);
  const readRasi = (r) => {
    const lord = lordOf(r), bad = [6, 8, 12];
    const strengthen = [3, 6, 11].reduce((n, x) => n + at(m12(r + x - 1)).filter((id) => MALEFIC.has(id)).length, 0); // malefics help in the 3rd, 6th and 11th
    const score = company(r, -1) + 0.7 * DIG_SCORE[S[lord][P[lord]]] + Math.min(0.5, 0.2 * strengthen) + (bad.includes(rel(AL, r)) ? -0.3 : 0.1) + (bad.includes(rel(P[AK], r)) ? -0.3 : 0.1);
    return { rasi: r, lord, tone: toneOf(score), score, themes: themesOf(r),
      why: `Lord ${NAMES[lord]} ${DIG[S[lord][P[lord]]]}; ${at(r).length ? `holds ${names(at(r))}` : "no graha in it"}${seeing(r).length ? `; rasi drishti from ${names(seeing(r))}` : ""}; ${ord(rel(AL, r))} from AL, ${ord(rel(P[AK], r))} from the AK.` };
  };
  const reads = Array.from({ length: 12 }, (_, r) => readRasi(r));
  const maha = running(cd.mahas, t), antar = maha && running(maha.antars, t), coming = [];
  if (maha) { const all = cd.mahas.flatMap((m) => m.antars.map((a) => ({ m, a }))), i = all.findIndex((x) => x.a === antar); if (i >= 0) coming.push(...all.slice(i + 1, i + 5)); }

  // The Atma karaka by each of the two methods, to show when they differ.
  const seven = charaKarakas(deg, KARAKA_METHOD.SEVEN_NO_PIK)[0], eight = charaKarakas(deg, KARAKA_METHOD.EIGHT)[0];
  return { method, order, kid, karakas, how, KA, KAhouse: h(KA), L9, items, padas, yogas, argala, cd, reads, now: { t, maha, antar, coming }, AL, UL, seven, eight };
}
