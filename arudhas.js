// Arudha padas (bhava arudhas) and the readings drawn from them, after P.V.R. Narasimha Rao, Vedic Astrology: An
// Integrated Approach, ch. 9, retold in our own words.
// The lagna shows the true self; the arudha of a bhava shows the maya around its matters: how the world sees them.
// Computation (PVR §9.2, as PyJHora): count from the bhava's sign to the sign of its lord, count as many again from the
// lord; if that lands in the 1st or 7th from the bhava, take the 10th from there. For Vrischika and Kumbha the stronger
// co-lord is used (PyJHora house.house_owner_from_planet_positions). In a divisional chart the same is done with the
// signs of that chart (the strength tie-breaks use the rasi degrees).
// AL = arudha lagna (A1), UL = upapada (A12), A7 = darapada, A10 = rajyapada.
// Readings used here (PVR §9.3-9.4): the 3rd and 6th from AL (malefics: bold, wins over rivals, material success;
// benefics: gentle and saintly); the 11th and 12th from AL (gains and expenses); the grahas in UL (the spouse) and in
// the 2nd, 7th and 8th from UL (the end and the length of the marriage); A10 in the D10 (the workplace) and A5 there
// (power and awards); A4 in the D16 (the vehicle); A4, A5 and A9 in the D24 (the place of study, the results in
// examinations, higher degrees) and A3 there (books and writings); A7 (the people one deals with). Where the book gives
// a meaning for only some grahas (in UL: Budha, Ketu, Surya, Mangal, Guru, Shani; in A10: Mangal, Guru), the others
// are given their general significations, said as such.
import { vargaSign } from "./vargas.js?v=48";
import { signOwner } from "./yogas.js?v=48";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const MALEFIC = new Set([0, 2, 6, 7, 8]); // natural malefics (PVR speaks of natural benefics and malefics here)
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
export const PVR9 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 9";

// The bhava arudhas of divisional chart n: { L, P (signs of the grahas), A (A[h-1] = sign of the arudha of bhava h) }.
export function bhavaArudhas(chart, tables, n = 1) {
  const Ld = chart.lagna.lon % 30, L = vargaSign(n, chart.lagna.sign, Ld);
  const pos = chart.planets.map((p) => [vargaSign(n, p.sign, p.lon % 30), p.lon % 30]);
  const A = [];
  for (let h = 1; h <= 12; h++) {
    const s = (L + h - 1) % 12, lord = signOwner(tables, [L, Ld], pos, s), ls = pos[lord][0];
    let a = (2 * ls - s + 24) % 12;
    if (a === s || a === (s + 6) % 12) a = (a + 9) % 12;
    A.push(a);
  }
  return { n, L, P: pos.map((x) => x[0]), A };
}

// What the spouse is like for a graha in UL: [when it is well placed, when it is afflicted]. Budha, Ketu, Surya,
// Mangal, Guru and Shani from PVR §9.4; Chandra, Shukra and Rahu by their general significations.
const UL_GRAHA = {
  0: ["a charming spouse from a respectable family", "an authoritative, domineering spouse"],
  1: ["a caring, sensitive spouse (Chandra's general nature)", "a moody, changeable spouse (Chandra's general nature)"],
  2: ["a bold, energetic spouse", "a quarrelsome spouse"],
  3: ["an intelligent spouse", "an indecisive spouse"],
  4: ["a noble, principled spouse", "a self-righteous spouse"],
  5: ["a graceful, affectionate spouse (Shukra's general nature)", "a pleasure-seeking spouse (Shukra's general nature)"],
  6: ["a serious, dutiful spouse, perhaps older", "a cold or mean-spirited spouse"],
  7: ["a spouse of unusual or foreign background (Rahu's general nature)", "a secretive or deceptive spouse (Rahu's general nature)"],
  8: ["a spiritual spouse", "a short-tempered spouse"],
};
// The workplace for a graha in A10 of the D10. Mangal and Guru from PVR §9.4, the rest by general significations.
const A10_GRAHA = {
  0: "government, administration or positions of authority", 1: "public dealings — hospitals, food, travel or service to the public",
  2: "dynamic places — engineering, the police, the army or sport", 3: "commerce, writing, accounts, media or communication",
  4: "a university or college, a court of law or a temple", 5: "the arts, fashion, luxury goods, entertainment or finance",
  6: "factories, mines, labour, construction or old institutions", 7: "foreign firms, new technology or unconventional fields",
  8: "research, healing, spiritual or secluded places",
};

// Readings and verdict factors. Returns { items: [{text, source, topic}], factors: {topic: [{score, text}]},
// serious: {topic: [text]}, ul, al, a10 (the arudha signs), ulLord, a10Lord }.
export function arudhaReadings(chart, tables) {
  const J = chart.judged || [];
  const D1 = bhavaArudhas(chart, tables, 1), D10 = bhavaArudhas(chart, tables, 10);
  const D16 = bhavaArudhas(chart, tables, 16), D24 = bhavaArudhas(chart, tables, 24);
  const items = [], factors = {}, serious = {};
  const src = `Arudha padas (${PVR9.replace(", Vedic Astrology: An Integrated Approach", "")})`;
  const say = (topic, text) => items.push({ text, source: src, topic, fallback: topic });
  const add = (topic, score, text) => (factors[topic] ||= []).push({ score, text });
  const at = (C, s) => C.P.map((x, id) => (x === s ? id : -1)).filter((id) => id >= 0);
  const from = (a, k) => (a + k - 1) % 12;
  const hOf = (s) => ((s - chart.lagna.sign + 12) % 12) + 1;
  const nm = (ids) => list(ids.map((id) => NAMES[id]));
  const good = (id) => (J[id] ? !J[id].afflicted && J[id].verdict !== "weak" : true);

  // --- AL: status; the 3rd and 6th from it; the 11th and 12th from it.
  const AL = D1.A[0], inAL = at(D1, AL);
  say("Personality", `The Arudha Lagna (AL), how the world sees the native, is in ${RASI[AL]} (H${hOf(AL)})${inAL.length ? `, with ${nm(inAL)} in it` : ""}.`);
  const s36 = [...at(D1, from(AL, 3)), ...at(D1, from(AL, 6))], mal36 = s36.filter((id) => MALEFIC.has(id)), ben36 = s36.filter((id) => !MALEFIC.has(id));
  if (mal36.length) {
    say("Enemies", `${nm(mal36)} in the 3rd or 6th from AL: seen as bold, one who strikes rivals hard — victory over enemies and material success.`);
    add("Enemies", Math.min(1, 0.5 * mal36.length), `AL: malefics (${nm(mal36)}) in the 3rd/6th from AL — victory over rivals`);
    add("Career", Math.min(0.5, 0.25 * mal36.length), `AL: malefics (${nm(mal36)}) in the 3rd/6th from AL — material success`);
  }
  if (ben36.length) {
    say("Other", `${nm(ben36)} in the 3rd or 6th from AL: gentle and restrained in public, slow to fight — the mark of saints and mild-natured people.`);
    add("Other", Math.min(1, 0.5 * ben36.length), `AL: benefics (${nm(ben36)}) in the 3rd/6th from AL — a saintly, restrained nature`);
    add("Enemies", -0.25, `AL: benefics (${nm(ben36)}) in the 3rd/6th from AL — does not fight back`);
  }
  const g11 = at(D1, from(AL, 11)), g12 = at(D1, from(AL, 12));
  if (g11.length) {
    say("Wealth", `${nm(g11)} in the 11th from AL: steady gains${g11.some((id) => MALEFIC.has(id)) ? ", some by hard or unusual means" : ""}.`);
    add("Wealth", Math.min(0.75, 0.25 * g11.length), `AL: ${nm(g11)} in the 11th from AL — gains`);
  } else {
    const l = signOwner(tables, [chart.lagna.sign, chart.lagna.lon % 30], chart.planets.map((p) => [p.sign, p.lon % 30]), from(AL, 11));
    say("Wealth", `No graha in the 11th from AL (${RASI[from(AL, 11)]}): gains come through its lord ${NAMES[l]}${J[l] ? `, which is ${J[l].verdict === "moderate" ? "of moderate strength" : J[l].verdict}` : ""}.`);
    if (J[l]) add("Wealth", J[l].verdict === "strong" ? 0.25 : J[l].verdict === "weak" ? -0.25 : 0, `AL: the lord of the 11th from AL, ${NAMES[l]}, is ${J[l].verdict}`);
  }
  const m12 = g12.filter((id) => MALEFIC.has(id)), b12 = g12.filter((id) => !MALEFIC.has(id));
  if (m12.length) { say("Wealth", `${nm(m12)} in the 12th from AL: losses and heavy, unwanted expenses.`); add("Wealth", -0.25 * m12.length, `AL: malefics (${nm(m12)}) in the 12th from AL — losses`); }
  if (b12.length) say("Wealth", `${nm(b12)} in the 12th from AL: money is spent on good causes and comforts.`);

  // --- UL: the spouse; the 2nd, 7th and 8th from UL.
  const UL = D1.A[11], inUL = at(D1, UL);
  const ulLord = signOwner(tables, [chart.lagna.sign, chart.lagna.lon % 30], chart.planets.map((p) => [p.sign, p.lon % 30]), UL);
  say("Marriage", `The upapada (UL), which shows the marriage and the spouse, is in ${RASI[UL]} (H${hOf(UL)}).${inUL.length ? " " + inUL.map((id) => `${NAMES[id]} in UL: ${UL_GRAHA[id][good(id) ? 0 : 1]}.`).join(" ") : ""}`);
  inUL.filter((id) => MALEFIC.has(id) && !good(id)).forEach((id) => add("Marriage", -0.25, `UL: an afflicted ${NAMES[id]} in UL — a difficult spouse`));
  inUL.filter((id) => !MALEFIC.has(id) && good(id)).forEach((id) => add("Marriage", 0.25, `UL: a well-placed ${NAMES[id]} in UL — a good spouse`));
  const end = [2, 7].flatMap((k) => at(D1, from(UL, k)).filter((id) => MALEFIC.has(id) && id !== 0).map((id) => [id, k]));
  const u8 = at(D1, from(UL, 8)), m8 = u8.filter((id) => MALEFIC.has(id) && id !== 0), b8 = u8.filter((id) => !MALEFIC.has(id));
  if (end.length) {
    say("Marriage", `${list(end.map(([id, k]) => `${NAMES[id]} in the ${ord(k)} from UL`))}: troubles that threaten the marriage; it can end in separation.`);
    end.forEach(([id, k]) => add("Marriage", -0.5, `UL: ${NAMES[id]} in the ${ord(k)} from UL — the marriage is threatened`));
  }
  if (m8.length) { say("Marriage", `${nm(m8)} in the 8th from UL: a rough married life, and the marriage may not last.`); m8.forEach((id) => add("Marriage", -0.5, `UL: ${NAMES[id]} in the 8th from UL — a rough, shortened marriage`)); }
  if (b8.length) { say("Marriage", `${nm(b8)} in the 8th from UL: the marriage lasts long.`); add("Marriage", 0.5, `UL: ${nm(b8)} in the 8th from UL — a long marriage`); }
  if (!end.length && !m8.length && !b8.length) say("Marriage", "No malefic in the 2nd, 7th or 8th from UL: nothing there threatens the marriage.");
  if (end.length + m8.length >= 2) (serious.Marriage ||= []).push(`${list([...end.map(([id, k]) => `${NAMES[id]} in the ${ord(k)}`), ...m8.map((id) => `${NAMES[id]} in the 8th`)])} from the upapada (UL)`);

  // --- A10 and A5 in the D10.
  const A10 = D10.A[9], in10 = at(D10, A10);
  const a10Lord = signOwner(tables, [D10.L, chart.lagna.lon % 30], D10.P.map((x, i) => [x, chart.planets[i].lon % 30]), A10);
  say("Career", in10.length ? `A10 in the D10, the workplace, is in ${RASI[A10]} with ${nm(in10)}: work in ${list(in10.map((id) => A10_GRAHA[id]))}.`
    : `A10 in the D10, the workplace, is in ${RASI[A10]} with no graha in it: the workplace is not marked out.`);
  in10.forEach((id) => add("Career", MALEFIC.has(id) ? 0 : 0.25, `D10: ${NAMES[id]} in A10 — the workplace`));
  const in5 = at(D10, D10.A[4]).filter((id) => !MALEFIC.has(id) || (J[id] && J[id].verdict === "strong"));
  if (in5.length) { say("Career", `${nm(in5)} in A5 of the D10: positions of power and awards.`); add("Career", 0.25 * Math.min(2, in5.length), `D10: ${nm(in5)} in A5 — power and awards`); }

  // --- A4 in the D16 (the vehicle).
  const v = at(D16, D16.A[3]);
  if (v.length) {
    const bv = v.filter((id) => !MALEFIC.has(id)), mv = v.filter((id) => MALEFIC.has(id));
    say("Vehicles", `${nm(v)} in A4 of the D16: ${bv.length && !mv.length ? "fine, comfortable vehicles" : mv.length && !bv.length ? "modest, old or troublesome vehicles" : "vehicles that are partly fine, partly troublesome"}.`);
    add("Vehicles", 0.25 * bv.length - 0.25 * mv.filter((id) => id === 6 || id >= 7).length, `D16: ${nm(v)} in A4 — the vehicle`);
  }

  // --- A4, A5, A9 and A3 in the D24 (learning).
  [[4, "the place of study", "a reputed school or university", "a modest or unsettled place of study"],
   [5, "the results of examinations", "good marks and distinctions", "poor or uneven results in examinations"],
   [9, "higher degrees", "advanced degrees", "few formal degrees"]].forEach(([k, what, yes, no]) => {
    const g = at(D24, D24.A[k - 1]);
    if (!g.length) return;
    const b = g.filter((id) => !MALEFIC.has(id)).length, m = g.length - b;
    say("Education", `${nm(g)} in A${k} of the D24, ${what}: ${b > m ? yes : m > b ? no : `${yes}, with obstacles`}.`);
    add("Education", 0.25 * (b - m), `D24: ${nm(g)} in A${k} — ${what}`);
  });
  const w = at(D24, D24.A[2]).filter((id) => [3, 4, 5].includes(id));
  if (w.length) say("Education", `${nm(w)} in A3 of the D24: known for books or writings.`);

  // --- A7, the darapada: the people one deals with.
  const g7 = at(D1, D1.A[6]);
  if (g7.length) {
    const b = g7.filter((id) => !MALEFIC.has(id)).length, m = g7.length - b;
    say("Business", `${nm(g7)} in the darapada (A7), the people one deals with: ${b > m ? "cultured and reputable associates" : g7.length === 1 && g7[0] === 8 ? "ascetics, seekers or unusual people" : m > b ? `forceful or rough associates${g7.includes(7) ? ", some of them foreigners" : ""}` : "associates of both kinds"}.`);
    add("Business", 0.25 * (b - m), `A7: ${nm(g7)} in the darapada — the associates`);
  }
  return { items, factors, serious, al: AL, ul: UL, a10: A10, ulLord, a10Lord };
}
