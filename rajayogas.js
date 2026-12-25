// Raja yogas and Raja sambandha yogas of P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 11
// (§11.7: the basic Raja yoga of kendra and trikona lords, its magnitude and "More Raaja Yogas" (1)–(18); §11.8:
// Raja sambandha yogas (1)–(15)). PyJHora has none of these except the basic pairs, so they follow the book, with
// the texts in our own words. Each yoga is also read for today: a "king" is the head of a company or
// organisation, high office in government or politics, or the top of one's own profession, and the field is read
// from the career grahas (the 10th lord and the Amatya karaka).
//
// Conventions: lords are the plain rasi lords (data/tables.json house_owners); aspects are graha drishti (7th for
// all, Mangal 4/8, Guru 5/9, Shani 3/10; Rahu and Ketu as engine.js gives them); benefics and malefics are those
// yogas.js found for the chart (PVR's method: Chandra by the tithi, Budha by his company). "Strong" is the strength
// verdict of conditions.js. HL and GL are the Hora and Ghatika lagnas (engine.js), AL, A7 and A9 the arudhas.
import { vargaSign } from "./vargas.js?v=56";
import { houseOffsetsOf } from "./engine.js?v=56";
import { bhavaArudhas } from "./arudhas.js?v=56";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
export const PVR11 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach";

// The field of work for a career graha, in today's terms.
export const FIELD = {
  0: "government, administration or politics", 1: "public-facing work: health care, food, hospitality, travel or public institutions",
  2: "defence, the police, engineering, surgery or sport", 3: "business, trade, finance, information technology, media or writing",
  4: "education, law, banking, advisory work or religious institutions", 5: "the arts, entertainment, fashion, luxury goods or hospitality",
  6: "large organisations and industry, labour, mining, construction or public administration",
  7: "politics, foreign or multinational firms, or new technology", 8: "research, medicine, technical work or spiritual institutions",
};

// Returns { items: [{ key, group: "raja" | "sambandha", name, rule, result, grahas, strength, partial, weight, topics }],
//           careerGrahas, fields, modern: { raja, sambandha }, alA7: { apart, text } }.
export function advancedRajaYogas(chart, tables) {
  const S = tables.house_strengths_of_planets, own = tables.house_owners, L = chart.lagna.sign;
  const P = chart.planets, sg = (id) => P[id].sign, hs = (k, from = L) => (from + k - 1) % 12;
  const lord = (k) => own[hs(k)];
  const J = chart.judged || {}, F = chart.found || {};
  const ben = new Set((F.benefics || [4, 5]).filter((x) => typeof x === "number"));
  const mal = new Set((F.malefics || [0, 2, 6, 7, 8]).filter((x) => typeof x === "number"));
  const ch = chart.chara || [], AK = ch[0], AmK = ch[1], PK = ch[5];
  const aspects = (id, sign) => P[id].aspects.some((a) => a.sign === sign);
  const inSign = (sign) => P.filter((p) => p.sign === sign).map((p) => p.id);
  const joinsOrAspects = (id, sign) => sg(id) === sign || aspects(id, sign);
  const together = (a, b) => a !== b && sg(a) === sg(b);
  const mutualAspect = (a, b) => aspects(a, sg(b)) && aspects(b, sg(a));
  const ownOrExalt = (id, sign = sg(id)) => S[id][sign] >= 4;
  const debil = (id) => S[id][sg(id)] === 0;
  const combust = (id) => !!chart.combustRetro?.some((c) => c.id === id && c.combust);
  const benAspects = (id) => [...ben].some((b) => b !== id && aspects(b, sg(id)));
  const kendra = (from) => [1, 4, 7, 10].map((k) => hs(k, from)), trine = (from) => [1, 5, 9].map((k) => hs(k, from));
  const nav = (id) => vargaSign(9, P[id].sign, P[id].deg);
  const word = (id) => (J[id]?.verdict === "strong" ? 1 : J[id]?.verdict === "weak" ? 0.25 : 0.6);
  const strengthOf = (ids) => { const w = ids.map(word); return w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0.6; };
  const items = [];
  const add = (group, n, name, rule, result, grahas, topics, partial = false) => {
    const ids = [...new Set(grahas.filter((x) => x != null))], st = strengthOf(ids);
    items.push({ key: `${group}_${n}`, group, n, name, rule, result, grahas: ids.map((id) => NAMES[id]), strength: st >= 0.9 ? "strong" : st <= 0.35 ? "weak" : "moderate",
      partial, weight: 0.4 * st * (partial ? 0.5 : 1), topics });
  };
  const AR = bhavaArudhas(chart, tables, 1), AL = AR.A[0], A7 = AR.A[6], A9 = AR.A[8];
  const HL = chart.hl?.sign, GL = chart.gl?.sign;

  // §11.7.1, the basic Raja yoga of associated kendra and trikona lords, is PyJHora's raja_yoga (yogas.js), shown and
  // weighed there; it is not repeated here.
  // §11.7.3 More Raja yogas.
  { const a = AK != null && PK != null && together(AK, PK), b = together(lord(1), lord(5));
    if (a || b) add("raja", 1, "Raja yoga of the Atma and Putra karakas", "The Atma karaka and the Putra karaka are together, and the Lagna and 5th lords are together.",
      "Power and prosperity.", [...(a ? [AK, PK] : []), ...(b ? [lord(1), lord(5)] : [])], ["Career", "Wealth"], !(a && b)); }
  if (sg(lord(1)) === hs(5) && sg(lord(5)) === L && AK != null && PK != null && [L, hs(5)].includes(sg(AK)) && [L, hs(5)].includes(sg(PK))
    && [AK, PK].every((id) => ownOrExalt(id) || S[id][nav(id)] === 5 || benAspects(id)))
    add("raja", 2, "Maharaja yoga", "The Lagna lord is in the 5th and the 5th lord in the Lagna, with the Atma and Putra karakas in the Lagna or the 5th, in their own rasi or navamsa, exalted or aspected by benefics.",
      "A great leader, loved by those around him.", [lord(1), lord(5), AK, PK], ["Career", "Wealth"]);
  if (AK != null && [1, 5, 7].map((k) => hs(k)).includes(sg(lord(9))) && [1, 5, 7].map((k) => hs(k)).includes(sg(AK)) && benAspects(lord(9)) && benAspects(AK))
    add("raja", 3, "Raja yoga of the 9th lord and the Atma karaka", "The 9th lord and the Atma karaka are in the Lagna, 5th or 7th, aspected by benefics.", "Power and good fortune.", [lord(9), AK], ["Career"]);
  if (AK != null && [lord(1), AK].every((f) => [2, 4, 5].every((k) => inSign(hs(k, sg(f))).some((id) => ben.has(id)))))
    add("raja", 4, "Raja yoga of benefics around the Lagna lord and Atma karaka", "Benefics occupy the 2nd, 4th and 5th from both the Lagna lord and the Atma karaka.", "Rises to rule (a leading position).", [lord(1), AK], ["Career"]);
  if (AK != null && [lord(1), AK].every((f) => [3, 6].every((k) => { const s = hs(k, sg(f)); return P.some((p) => mal.has(p.id) && joinsOrAspects(p.id, s)); })))
    add("raja", 5, "Raja yoga of malefics in the 3rd and 6th", "Malefics occupy or aspect the 3rd and 6th from both the Lagna lord and the Atma karaka.", "Rises to rule, by courage and by overcoming rivals.", [lord(1), AK], ["Career", "Enemies"]);
  if (HL != null && GL != null) {
    const by = P.filter((p) => [L, HL, GL].every((s) => joinsOrAspects(p.id, s) || own[s] === p.id)).map((p) => p.id);
    if (by.length) add("raja", 6, "Raja yoga of the Lagna, Hora Lagna and Ghatika Lagna", `${list(by.map((id) => NAMES[id]))} joins, aspects or owns the Lagna, HL and GL alike.`,
      "Wealth (HL) and power (GL) through the grahas named, most of all in their periods.", by, ["Career", "Wealth"]);
  }
  { const vs = [1, 9, 2, 3, 12, 30], lagV = (n) => vargaSign(n, L, chart.lagna.deg);
    const by = P.filter((p) => vs.every((n) => houseOffsetsOf(p.id).some((o) => (vargaSign(n, p.sign, p.deg) + o - 1) % 12 === lagV(n)))).map((p) => p.id);
    if (by.length) add("raja", 7, "Raja yoga of the shadvargas", `${list(by.map((id) => NAMES[id]))} aspects the Lagna in all six of the shadvargas (D1, D9, D2, D3, D12, D30).`, "Power through the grahas named.", by, ["Career"]); }
  if (HL != null && GL != null && [L, HL, GL].every((s) => inSign(s).some((id) => ownOrExalt(id, s))))
    add("raja", 8, "Raja yoga of the three lagnas", "The Lagna, HL and GL each hold a graha in its own or exaltation rasi.", "Rises to rule (a leading position).",
      [L, HL, GL].flatMap((s) => inSign(s).filter((id) => ownOrExalt(id, s))), ["Career"]);
  { const ok = [1, 9, 3].map((n) => { const lag = vargaSign(n, L, chart.lagna.deg); return P.filter((p) => vargaSign(n, p.sign, p.deg) === lag && S[p.id][lag] >= 4).map((p) => p.id); });
    if (ok.every((a) => a.length)) add("raja", 9, "Raja yoga of the Lagnas of D1, D9 and D3", "The Lagna of the rasi chart, the navamsa and the drekkana each hold a graha in its own or exaltation rasi.", "Rises to rule (a leading position).", ok.flat(), ["Career"]); }
  const l1Firm = ownOrExalt(lord(1)) && aspects(lord(1), L);
  if (l1Firm && [3, 6, 8].some((k) => inSign(hs(k)).some(debil)))
    add("raja", 10, "Raja yoga of debilitated grahas in the 3rd, 6th or 8th", "Debilitated grahas sit in the 3rd, 6th or 8th, and the Lagna lord, in its own or exaltation rasi, aspects the Lagna.", "Power, as the forces against one fall weak.",
      [lord(1), ...[3, 6, 8].flatMap((k) => inSign(hs(k)).filter(debil))], ["Career", "Enemies"]);
  if (l1Firm && [6, 8, 12].every((k) => { const id = lord(k); return debil(id) || combust(id) || S[id][sg(id)] === 1; }))
    add("raja", 11, "Raja yoga of weak dusthana lords", "The 6th, 8th and 12th lords are debilitated, combust or in enemies' rasis, and the Lagna lord, in its own or exaltation rasi, aspects the Lagna.", "Power, as the obstacles in life are weak.",
      [lord(1), lord(6), lord(8), lord(12)], ["Career", "Enemies"]);
  if (lord(5) !== lord(9) && (together(lord(5), lord(9)) || mutualAspect(lord(5), lord(9))))
    add("raja", 12, "Prosperity yoga of the 5th and 9th lords", "The 5th and 9th lords are together or in mutual aspect.", "Prosperity.", [lord(5), lord(9)], ["Wealth"]);
  if (sg(lord(4)) === hs(10) && sg(lord(10)) === hs(4) && [lord(4), lord(10)].every((id) => [lord(5), lord(9)].some((t) => t !== id && aspects(t, sg(id)))))
    add("raja", 13, "Raja yoga of the 4th–10th exchange", "The 4th and 10th lords are in exchange, and both are aspected by the 5th or 9th lord.", "Power and standing.", [lord(4), lord(10), lord(5), lord(9)], ["Career", "Housing"]);
  if ([1, 4, 10].map((k) => hs(k)).includes(sg(lord(5))) && [lord(1), lord(9)].some((t) => t !== lord(5) && together(t, lord(5))))
    add("raja", 14, "Raja yoga of the 5th lord in a kendra", "The 5th lord is in the Lagna, 4th or 10th, joined by the Lagna lord or the 9th lord.", "Rises to rule (a leading position).", [lord(5), lord(1), lord(9)], ["Career"]);
  if (J[1]?.verdict !== "weak" && nav(1) === sg(1) && P.filter((p) => p.id !== 1 && aspects(p.id, sg(1))).length >= 4)
    add("raja", 15, "Raja yoga of a vargottama Chandra", "Chandra is strong and vargottama, and four or more grahas aspect it.", "Rises to rule (a leading position).", [1], ["Career", "Personality"]);
  { const mt = tables.moola_trikona_of_planets, ids = P.filter((p) => p.id <= 6 && (S[p.id][p.sign] === 4 || mt[p.id] === p.sign)).map((p) => p.id);
    if (ids.length >= 4) add("raja", 16, "Raja yoga of four exalted or moolatrikona grahas", `${list(ids.map((id) => NAMES[id]))} are in exaltation or moolatrikona.`, "Rises high even from a humble family.", ids, ["Career", "Wealth"]); }
  { const inK = P.filter((p) => kendra(L).includes(p.sign)).map((p) => p.id), maleIds = P.filter((p) => mal.has(p.id)).map((p) => p.id);
    if (inK.length && inK.every((id) => ben.has(id)) && maleIds.every((id) => [3, 6, 11].map((k) => hs(k)).includes(sg(id))))
      add("raja", 17, "Raja yoga of benefics in kendras and malefics in upachayas", "Only benefics sit in the kendras, and the malefics are in the 3rd, 6th and 11th.", "Rises high even from a humble family.", [...inK, ...maleIds], ["Career"]); }
  // (18) AL and the darapada A7 not in mutual 2/12 or 6/8 make the Raja yogas more effective.
  const d = (A7 - AL + 12) % 12, apart = [1, 11, 5, 7].includes(d);
  const alA7 = { apart, text: apart ? `The Arudha Lagna and the darapada (A7) are in mutual ${d === 1 || d === 11 ? "2nd/12th" : "6th/8th"} positions, which the book says makes the Raja yogas less effective.`
    : "The Arudha Lagna and the darapada (A7) are not in mutual 2nd/12th or 6th/8th positions, which the book says makes the Raja yogas more effective." };
  if (apart) items.forEach((y) => { if (y.group === "raja") y.weight *= 0.5; });

  // §11.8 Raja sambandha yogas: association with those in power.
  const S8 = (n, name, rule, result, grahas, topics = ["Career"]) => add("sambandha", n, name, rule, result, grahas, topics);
  const L10 = lord(10), L11 = lord(11);
  if (AmK != null) {
    const disp = own[sg(AmK)];
    const by = [AmK, disp].filter((x, i, a) => a.indexOf(x) === i && x !== L10 && (together(x, L10) || aspects(x, sg(L10))));
    if (by.length) S8(1, "Raja sambandha yoga of the 10th lord and the Amatya karaka", `The 10th lord ${NAMES[L10]} is joined or aspected by ${by.map((x) => (x === AmK ? `the Amatya karaka ${NAMES[x]}` : `the Amatya karaka's dispositor ${NAMES[x]}`)).join(" and ")}.`, "An important person at the court of the powerful.", [L10, ...by]);
  }
  if (aspects(L11, hs(11)) && ![10, 11].some((k) => P.some((p) => mal.has(p.id) && joinsOrAspects(p.id, hs(k)))))
    S8(2, "Raja sambandha yoga of the 11th lord", "The 11th lord aspects the 11th, and no malefic joins or aspects the 10th or 11th.", "An important person at the court of the powerful.", [L11]);
  if (AK != null && AmK != null && together(AK, AmK)) S8(3, "Raja sambandha yoga of the Atma and Amatya karakas", "The Atma karaka and the Amatya karaka are together.", "Very intelligent; becomes a minister (a top adviser or executive).", [AK, AmK]);
  if (AmK != null && ownOrExalt(AmK)) S8(4, "Raja sambandha yoga of a strong Amatya karaka", "The Amatya karaka is in its own or exaltation rasi.", "Becomes a minister (a top adviser or executive).", [AmK]);
  if (AmK != null && trine(L).includes(sg(AmK))) S8(5, "Raja sambandha yoga of the Amatya karaka in a trikona", "The Amatya karaka is in a trikona from the Lagna.", "A famous minister (a well-known adviser or executive).", [AmK]);
  if (AK != null && AmK != null && AK !== AmK && [...kendra(sg(AK)), ...trine(sg(AK))].includes(sg(AmK))) S8(6, "Raja sambandha yoga of the Amatya karaka from the Atma karaka", "The Amatya karaka is in a kendra or trikona from the Atma karaka.", "An associate liked by those in power.", [AK, AmK]);
  if (AK != null && [L, AL, sg(AK)].every((f) => [3, 6].every((k) => inSign(hs(k, f)).some((id) => mal.has(id)))))
    S8(7, "Raja sambandha yoga of the army chief", "Malefics occupy the 3rd and 6th from the Lagna, the Arudha Lagna and the Atma karaka.", "A powerful chief of an army (in today's terms, of the forces, the police or a large organisation in a hard field).", [AK], ["Career", "Enemies"]);
  if (AK != null && ownOrExalt(AK) && [...kendra(L), ...trine(L)].includes(sg(AK)) && AK !== lord(9) && (together(AK, lord(9)) || aspects(AK, sg(lord(9)))))
    S8(8, "Raja sambandha yoga of a strong Atma karaka and the 9th lord", "The Atma karaka, in its own or exaltation rasi in a kendra or trikona, joins or aspects the 9th lord.", "Becomes a minister (a top adviser or executive).", [AK, lord(9)]);
  if (AK != null && own[sg(1)] === AK && sg(AK) === L && inSign(L).some((id) => id !== AK && ben.has(id)))
    S8(9, "Raja sambandha yoga of the Atma karaka in the Lagna", "The Atma karaka is Chandra's dispositor and sits in the Lagna with a benefic.", "Becomes a minister late in life.", [AK]);
  if (AK != null && [5, 7, 9, 10].map((k) => hs(k)).includes(sg(AK)) && inSign(sg(AK)).some((id) => id !== AK && ben.has(id)))
    S8(10, "Raja sambandha yoga of the Atma karaka with a benefic", "The Atma karaka is in the 5th, 7th, 9th or 10th with a benefic.", "Close to those in power, and earns through them.", [AK], ["Career", "Wealth"]);
  if (A9 === L || (AK != null && sg(AK) === hs(9)))
    S8(11, "Raja sambandha yoga of the bhagyapada", A9 === L ? "The arudha of the 9th (A9, the bhagyapada) is in the Lagna." : "The Atma karaka is in the 9th.", "Fortunate, and close to those in power.", A9 === L ? [] : [AK]);
  if (AK != null && sg(L11) === hs(11) && !P.some((p) => mal.has(p.id) && p.id !== L11 && aspects(p.id, hs(11))) && inSign(sg(AK)).some((id) => id !== AK && ben.has(id)))
    S8(12, "Raja sambandha yoga of gains from the powerful", "The 11th lord is in the 11th with no malefic aspecting it, and the Atma karaka is with benefics.", "Gains from those in power.", [L11, AK], ["Career", "Wealth"]);
  if (sg(lord(1)) === hs(10) && sg(L10) === L) S8(13, "Raja sambandha yoga of the 1st–10th exchange", "The Lagna lord is in the 10th and the 10th lord in the Lagna.", "Powerful, and close to those in power.", [lord(1), L10]);
  if (AK != null && sg(1) === hs(4, sg(AK)) && sg(5) === hs(4, sg(AK))) S8(14, "Raja sambandha yoga of royal insignia", "Chandra and Shukra are in the 4th from the Atma karaka.", "Has the insignia of rank (in today's terms, the trappings of a senior post).", [1, 5, AK]);
  if ([lord(1), AK].some((x) => x != null && x !== lord(5) && together(x, lord(5))) && [...kendra(L), ...trine(L)].includes(sg(lord(5))))
    S8(15, "Raja sambandha yoga of the 5th lord", "The Lagna lord or the Atma karaka joins the 5th lord in a kendra or trikona.", "A friend of those in power.", [lord(5), lord(1), AK]);

  // Today's reading, from the career grahas.
  const careerGrahas = [...new Set([L10, AmK, ...inSign(hs(10))].filter((x) => x != null))].slice(0, 3);
  const fields = [...new Set(careerGrahas.map((id) => FIELD[id]))];
  const by = list(careerGrahas.map((id) => `${NAMES[id]} (${id === L10 ? "the 10th lord" : id === AmK ? "the Amatya karaka" : "in the 10th"})`));
  const politics = careerGrahas.some((id) => id === 0 || id === 7) || [0, 7].some((id) => sg(id) === hs(10));
  const where = `The career grahas, ${by}, point to ${fields.join("; or ")}${politics ? "; Surya or Rahu among them also opens the way to public office and politics" : ""}.`;
  const has = (g) => items.some((y) => y.group === g);
  const modern = {
    raja: has("raja") || Object.keys(F.raja || {}).length ? `In today's terms a Raja yoga does not make one a king: it gives a leading position — heading a company or organisation, high office in government or politics, or the top of one's own profession — in the measure the yoga is strong. ${where} So the rise is most likely as a head or leader in that line, in the dasas of the grahas that form the yoga.` : "",
    sambandha: has("sambandha") ? `In today's terms a Raja sambandha yoga gives work close to those in power rather than the top seat itself: a senior adviser, secretary, senior manager, board member or consultant to leaders, or a senior civil servant. ${where} So that is the field where such a place is most likely.` : "",
  };
  return { items, careerGrahas, fields, modern, alA7, hl: HL, gl: GL };
}
