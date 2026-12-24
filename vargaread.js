// Readings from the divisional charts, by area of life. This is the site's own synthesis, following the steps
// of a Parashari divisional-chart method (D1 first, then the relevant varga, strength, dasa and transits);
// it is not a PyJHora feature. Every factor is one of a few standard rules, listed in RULES below, and the
// result is a simple tally of those factors, shown in full so the reasoning can be checked.
//
// Standard rules used (general Parashari principles, stated in our own words):
//  - A bhava is supported when its lord sits in a kendra (1, 4, 7, 10) or trikona (1, 5, 9) of the same chart,
//    a little by the 2nd or 11th, and weakened in a dusthana (6, 8, 12).
//  - Dignity by rasi: exalted best, then own rasi, a friend's, a neutral's, an enemy's; debilitated worst.
//    (PyJHora's table const.house_strengths_of_planets, which also covers Rahu and Ketu.)
//  - Benefics in or aspecting a bhava help it; malefics hurt it, except in the 3rd, 6th and 11th (upachaya),
//    where malefics are counted as helpful. Benefics and malefics as PyJHora gives them (yogas.js).
//  - Aspects: 7th for all; Shani also 3rd and 10th, Mangal 4th and 8th, Guru 5th and 9th.
//  - Vargottama (same rasi in D1 and D9) strengthens a graha. A combust graha is weakened.
//  - The D1 promise counts most; the varga confirms, refines or qualifies it (weight 0.7 against 1). Scores are
//    averaged per bhava read. Leaning: 2.5 or more strong, 0.75 good, above -0.75 mixed, above -2.5 weak, else challenging.
//  - A dasa or bhukti brings up a matter when its lord owns or occupies the matter's bhava in D1, or is its karaka.
//  - Guru transiting a bhava or aspecting it supports it; Shani doing so brings pressure, delay and responsibility.
import { vargaSign } from "./vargas.js";
import { lifeStory } from "./lifeline.js?v=27";
import { RASI_DIRECTION, PVR_BOOK, RASI_IND, GRAHA_PVR, TASTE_CAUTION } from "./pvr.js";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const OWNER = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4]; // PyJHora const.house_owners
const VNAME = { 1: "rasi chart", 2: "Hora (D2)", 3: "Drekkana (D3)", 4: "Chaturthamsa (D4)", 6: "Shashthamsa (D6)", 7: "Saptamsa (D7)",
  9: "Navamsa (D9)", 10: "Dasamsa (D10)", 12: "Dwadasamsa (D12)", 16: "Shodasamsa (D16)", 20: "Vimsamsa (D20)",
  24: "Chaturvimsamsa (D24)", 30: "Trimsamsa (D30)" };
const ASPECTS = { 2: [4, 7, 8], 4: [5, 7, 9], 6: [3, 7, 10] };
const DIGNITY = { 4: ["exalted", 2], 5: ["in its own rasi", 1.5], 3: ["in a friend's rasi", 0.5], 2: ["in a neutral rasi", 0],
  1: ["in an enemy's rasi", -0.5], 0: ["debilitated", -2] };
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
const houseOf = (sign, lagna) => ((sign - lagna + 12) % 12) + 1;
const placeScore = (h) => ([1, 4, 5, 7, 9, 10].includes(h) ? 1 : [2, 11].includes(h) ? 0.5 : [6, 8, 12].includes(h) ? -1 : 0);
const placeWord = (h) => ([1, 4, 7, 10].includes(h) ? (h === 1 ? "the Lagna (a kendra and trikona)" : `H${h}, a kendra`)
  : [5, 9].includes(h) ? `H${h}, a trikona` : [6, 8, 12].includes(h) ? `H${h}, a dusthana` : `H${h}`);

// The areas of life, with the charts and bhavas the method reads for each.
// karakas(sex) gives the significators; vargas: [chart, bhavas read there].
export const AREAS = [
  { key: "marriage", name: "Marriage", topic: "Marriage", what: "marriage and married life", houses: [7],
    karakas: (sex) => (sex === "F" ? [5, 4] : [5]), vargas: [[9, [7]]], direction: { h: 7, of: "the spouse (the direction the spouse comes from or is linked with)" },
    ind: { h: 7, fields: ["looks", "nature"], of: "the spouse's look and nature" },
    note: "For a woman's chart Guru is also read as the karaka of the husband, as is traditional." },
  { key: "career", name: "Career", topic: "Career", what: "career, work and standing", houses: [10],
    karakas: () => [0, 6, 3, 4], vargas: [[10, [10, 6, 11]]], ind: { h: 10, fields: ["work", "places"], of: "the kind of work and workplace" },
    note: "Ability, actual employment, income and status are different things; this reads the chart's support for the career as a whole." },
  { key: "wealth", name: "Wealth", topic: "Wealth", what: "wealth and finances", houses: [2, 11],
    karakas: () => [4, 5], vargas: [[2, [2, 11]], [9, [2, 11]]],
    note: "This is not a measure of net worth; it reads the support for earning and keeping wealth." },
  { key: "children", name: "Children", topic: "Children", what: "children and the joy from them", houses: [5],
    karakas: () => [4], vargas: [[7, [5]], [9, [5]]], childSex: true,
    note: "Astrology cannot diagnose fertility, nor say with certainty the number or sex of children." },
  { key: "education", name: "Education", topic: "Education", what: "learning and education", houses: [4, 5, 9],
    karakas: () => [3, 4], vargas: [[24, [4, 5, 9]]],
    note: "The D24 changes rasi every 1¼°, so it is sensitive to the birth time." },
  { key: "property", name: "Property", topic: "Housing", what: "home and property", houses: [4],
    karakas: () => [2, 1], vargas: [[4, [4]]], direction: { h: 4, of: "home and property" },
    ind: { h: 4, fields: ["places"], of: "the surroundings of home and property" }, abroad: true, note: "" },
  { key: "vehicles", name: "Vehicles and comforts", topic: "Vehicles", what: "vehicles and comforts", houses: [4],
    karakas: () => [5, 1], vargas: [[16, [4]]], note: "The D16 is not used to predict accidents." },
  { key: "parents", name: "Parents", topic: "Parents", what: "the parents and the family background", houses: [4, 9],
    karakas: () => [1, 0], vargas: [[12, [4, 9]]],
    note: "H4 and Chandra stand for the mother, H9 and Surya for the father. Nothing here speaks of the parents' longevity." },
  { key: "siblings", name: "Siblings", topic: "Siblings", what: "brothers and sisters, courage and effort", houses: [3, 11],
    karakas: () => [2], vargas: [[3, [3, 11]]], note: "" },
  { key: "spiritual", name: "Spiritual life", topic: "Other", what: "religious and spiritual life", houses: [5, 9, 12],
    karakas: () => [4, 8], vargas: [[20, [5, 9, 12]], [9, [9]]], note: "No chart alone shows liberation (moksha)." },
  { key: "health", name: "Health and adversity", topic: "Health", what: "resilience in health and in difficult times",
    houses: [1, 6, 8], karakas: () => [0], vargas: [[6, [1, 6]], [30, [1]]], ind: { h: [6, 8], fields: ["body"], of: "the parts of the body to look after", d1only: true }, diet: true,
    note: "Read with caution: astrology does not replace medical advice, and nothing here predicts illness, accidents or death. The D30 changes rasi every few degrees and is sensitive to the birth time." },
];

// chart: engine chart (with chart.found = findYogas result, chart.combustRetro, chart.outlook).
export function vargaReadings(chart, tables) {
  const S = tables.house_strengths_of_planets, sex = chart.input.sex || "";
  const benefic = new Set(chart.found.benefics.filter((p) => typeof p === "number"));
  const combust = new Set(chart.combustRetro.filter((c) => c.combust).map((c) => c.id));
  const lagnaD1 = chart.lagna.sign;
  const signIn = (n, id) => (id === "L" ? vargaSign(n, chart.lagna.sign, chart.lagna.lon % 30)
    : vargaSign(n, chart.planets[id].sign, chart.planets[id].lon % 30));
  const chartOf = (n) => {
    const L = signIn(n, "L"), signs = NAMES.map((_, id) => signIn(n, id));
    return { n, L, signs, house: (id) => houseOf(signs[id], L), lordOf: (h) => OWNER[(L + h - 1) % 12] };
  };
  const D1 = chartOf(1);
  const dig = (id, sign) => DIGNITY[S[id][sign]];
  const aspecting = (C, h) => NAMES.map((_, id) => id).filter((id) => {
    const from = C.house(id);
    return (ASPECTS[id] || [7]).some((k) => ((from + k - 2) % 12) + 1 === h);
  });

  return AREAS.map((A) => {
    const factors = [], add = (where, score, text) => factors.push({ where, score, text });
    const karakas = A.karakas(sex);
    // --- one bhava of one chart: its lord, occupants and aspects
    const readHouse = (C, h, where, label) => {
      const lord = C.lordOf(h), lh = C.house(lord), [dw, ds] = dig(lord, C.signs[lord]);
      const ps = placeScore(lh), lines = [];
      add(where, ps, `${label}: the lord of H${h}, ${NAMES[lord]}, sits in ${placeWord(lh)}${ps > 0 ? " — support" : ps < 0 ? " — a weakness" : ""}.`);
      add(where, ds, `${label}: ${NAMES[lord]}, lord of H${h}, is ${dw}.`);
      if (where === "D1" && combust.has(lord)) add(where, -0.5, `${label}: ${NAMES[lord]}, lord of H${h}, is combust.`);
      const inside = NAMES.map((_, id) => id).filter((id) => C.house(id) === h);
      const upachaya = [3, 6, 11].includes(h);
      for (const id of inside) {
        const good = benefic.has(id) || upachaya;
        add(where, good ? 0.5 : -0.5, `${label}: ${NAMES[id]} sits in H${h}${benefic.has(id) ? " (a benefic)" : upachaya ? " (a malefic, but helpful in an upachaya bhava)" : " (a malefic)"}.`);
      }
      const asp = aspecting(C, h).filter((id) => !inside.includes(id));
      for (const id of asp) {
        const good = benefic.has(id) || upachaya;
        add(where, good ? 0.25 : -0.25, `${label}: ${NAMES[id]} aspects H${h}${benefic.has(id) ? " (a benefic)" : upachaya ? " (a malefic, helpful here)" : " (a malefic)"}.`);
      }
      lines.push(`H${h} is ${RASI[(C.L + h - 1) % 12]}; its lord ${NAMES[lord]} is in H${lh} (${RASI[C.signs[lord]]}), ${dw}.`);
      lines.push(inside.length ? `In H${h}: ${list(inside.map((id) => NAMES[id]))}.` : `No graha in H${h}.`);
      if (asp.length) lines.push(`Aspected by ${list(asp.map((id) => NAMES[id]))}.`);
      return { h, lord, lines };
    };

    // Step 1: the promise in the rasi chart.
    const d1 = A.houses.map((h) => readHouse(D1, h, "D1", "D1"));
    const kar = karakas.map((id) => {
      const h = D1.house(id), [dw, ds] = dig(id, D1.signs[id]);
      add("D1", ds * 0.5, `D1: the karaka ${NAMES[id]} is ${dw}.`);
      if (combust.has(id)) add("D1", -0.25, `D1: the karaka ${NAMES[id]} is combust.`);
      return `${NAMES[id]} in H${h} (${RASI[D1.signs[id]]}), ${dw}${combust.has(id) ? ", combust" : ""}${chart.planets[id].retro ? ", retrograde" : ""}.`;
    });

    // Steps 2–7: each relevant varga.
    const natalLords = [...new Set(A.houses.map((h) => D1.lordOf(h)))];
    const vargas = A.vargas.map(([n, houses]) => {
      const C = chartOf(n), tag = `D${n}`, lines = [];
      const ll = C.lordOf(1), [lw, ls] = dig(ll, C.signs[ll]), llh = C.house(ll);
      lines.push(`Lagna in ${RASI[C.L]}; its lord ${NAMES[ll]} is in H${llh}, ${lw}.`);
      add(tag, (placeScore(llh) + ls) / 2, `${tag}: the ${tag} Lagna lord ${NAMES[ll]} is in ${placeWord(llh)}, ${lw}.`);
      const hs = houses.map((h) => readHouse(C, h, tag, tag));
      // The natal lords and karakas carried into the varga (the varga qualifies the D1 promise).
      const carried = [...new Set([...natalLords, ...karakas])].map((id) => {
        const [w, s] = dig(id, C.signs[id]);
        const role = natalLords.includes(id) ? `natal lord of ${A.houses.filter((h) => D1.lordOf(h) === id).map((h) => "H" + h).join(", ")}` : "karaka";
        add(tag, s * 0.5, `${tag}: ${NAMES[id]} (${role}) is ${w} in the ${tag}.`);
        let t = `${NAMES[id]} (${role}): H${C.house(id)} of the ${tag}, ${RASI[C.signs[id]]}, ${w}`;
        if (n === 9 && C.signs[id] === D1.signs[id]) { add(tag, 0.75, `D9: ${NAMES[id]} is vargottama (same rasi in D1 and D9).`); t += ", vargottama"; }
        return t + ".";
      });
      return { n, name: VNAME[n], lines, houses: hs, carried };
    });

    // Steps 9–10: dasa and transits (the window of the period outlook: the last 6 months and the coming year).
    const hits = (id) => {
      const why = [];
      A.houses.forEach((h) => { if (D1.lordOf(h) === id) why.push(`lord of H${h}`); if (D1.house(id) === h) why.push(`in H${h}`); });
      if (karakas.includes(id)) why.push("karaka");
      return why;
    };
    const dasa = chart.outlook.bhuktis.filter((b) => b.status !== "past").map((b) => {
      const m = NAMES.indexOf(b.maha), k = NAMES.indexOf(b.bhukti), wm = hits(m), wk = hits(k);
      return { ...b, active: wm.length > 0 || wk.length > 0,
        why: [wm.length && `${b.maha} (${wm.join(", ")})`, k !== m && wk.length && `${b.bhukti} (${wk.join(", ")})`].filter(Boolean) };
    });
    const transits = chart.outlook.transits.filter((t) => (t.id === 4 || t.id === 6) && t.status !== "past").flatMap((t) => {
      const on = A.houses.filter((h) => t.fromLagna === h || (ASPECTS[t.id]).some((k) => ((t.fromLagna + k - 2) % 12) + 1 === h));
      return on.length ? [{ ...t, on }] : [];
    });

    // Direction (P.V.R. Narasimha Rao §2.2.8: each rasi shows a direction): the rasi of the bhava and of its lord,
    // in the rasi chart and in the area's divisional chart. The direction named most often is the main indication.
    let direction = null;
    if (A.direction) {
      const h = A.direction.h, picks = [];
      const note = (label, sign) => { picks.push(RASI_DIRECTION(sign)); return `${label} ${RASI[sign]} (${RASI_DIRECTION(sign)})`; };
      const C = chartOf(A.vargas[0][0]), lordD1 = D1.lordOf(h);
      const parts = [note(`H${h} of the rasi chart is`, (D1.L + h - 1) % 12), note(`its lord ${NAMES[lordD1]} is in`, D1.signs[lordD1]),
        note(`in the D${C.n}, H${h} is`, (C.L + h - 1) % 12)];
      const tally = {}; picks.forEach((d) => (tally[d] = (tally[d] || 0) + 1));
      const top = Math.max(...Object.values(tally)), main = Object.keys(tally).filter((d) => tally[d] === top);
      direction = { lines: [parts.join("; ") + "."],
        main, text: `By P.V.R. Narasimha Rao's rasi directions, ${A.direction.of} point${A.key === "property" ? "" : "s"} mainly to the ${list(main)}.` };
      direction.lines.push(main.length > 1 ? `No single direction stands out: ${list(main)} are equally indicated.` : `The ${main[0]} is named ${top} of 3 times, so it is the main indication.`);
      direction.lines.push(`Source: ${PVR_BOOK}, §2.2.8 (Mesha, Simha, Dhanus east; Vrishabha, Kanya, Makara south; Mithuna, Tula, Kumbha west; Kataka, Vrischika, Meena north). Reading the bhava, its lord and the divisional chart together is this site's way of applying it.`);
    }

    // Rasi indications (P.V.R. Narasimha Rao §2.3): the words the book gives for the rasi of the bhava, in the rasi
    // chart and in the area's divisional chart (the use for each area is this site's application).
    let ind = null;
    if (A.ind) {
      const FIELD = { looks: "look", nature: "nature", work: "work", places: "places", body: "body" };
      const hs = [].concat(A.ind.h), C = chartOf(A.vargas[0][0]), lines = [], short = [];
      const say = (label, sign) => {
        const r = RASI_IND[sign], bits = A.ind.fields.filter((f) => r[f]).map((f) => `${FIELD[f]}: ${r[f]}`);
        if (bits.length) {
          lines.push(`${label} ${RASI[sign]} — ${bits.join("; ")}.`);
          const sh = `${RASI[sign]} (${A.ind.fields.map((f) => r[f]).filter(Boolean)[0]})`;
          if (!short.includes(sh)) short.push(sh);
        }
      };
      hs.forEach((h) => say(`H${h} of the rasi chart is`, (D1.L + h - 1) % 12));
      if (!A.ind.d1only) hs.forEach((h) => say(`In the D${C.n}, H${h} is`, (C.L + h - 1) % 12));
      lines.push(`Source: ${PVR_BOOK}, §2.3 (indications of the rasis). Using the rasi of H${hs.join(" and H")} for ${A.ind.of} is this site's application.`);
      ind = { lines, text: `By P.V.R. Narasimha Rao's indications of the rasis, ${A.ind.of}: ${short.join("; ")}.` };
    }

    // Sex of the first child, by P.V.R. Narasimha Rao §3.2.7: male grahas (Surya, Mangal, Guru) influencing the
    // bhava of the first child (H5) suggest a son, female grahas (Chandra, Shukra) a daughter. His examples put
    // Budha (called eunuch) on either side, so eunuch grahas (Budha, Shani) are listed but not counted. Influence
    // here = in H5, aspecting H5, or lord of H5, in the rasi chart and the D7 (this choice is the site's).
    let childSex = null;
    if (A.childSex) {
      const lines = [], tally = { male: 0, female: 0 };
      [D1, chartOf(7)].forEach((C) => {
        const infl = [...new Set([...NAMES.map((_, id) => id).filter((id) => C.house(id) === 5), ...aspecting(C, 5), C.lordOf(5)])].filter((id) => id < 7);
        const by = (sx) => infl.filter((id) => GRAHA_PVR[id].sex === sx).map((id) => NAMES[id]);
        const m = by("male"), f = by("female"), e = by("eunuch");
        tally.male += m.length; tally.female += f.length;
        lines.push(`${C.n === 1 ? "Rasi chart" : "D7"}: H5 is influenced by ${infl.length ? list(infl.map((id) => NAMES[id])) : "no graha"} — male: ${m.length ? list(m) : "none"}; female: ${f.length ? list(f) : "none"}${e.length ? `; eunuch (not counted): ${list(e)}` : ""}.`);
      });
      const lean = tally.male > tally.female ? "a son" : tally.female > tally.male ? "a daughter" : null;
      lines.push(lean ? `On his indication this leans towards ${lean} as the first child (${tally.male} male against ${tally.female} female influences).` : `The male and female influences are equal (${tally.male} each), so his indication gives no lean.`);
      lines.push(`Source: ${PVR_BOOK}, §3.2.7. Only an indication: it cannot say the sex of a child with certainty.`);
      childSex = { lines };
    }

    // Number of children (an indication): the 5th bhava in the rasi chart and the D7. Benefics in it count +1,
    // benefics aspecting it +0.5, malefics in it -0.5 and aspecting it -0.25; its lord strong (exalted, own or
    // friend's rasi) +1 or weak (enemy's or debilitated) -1, in a kendra or trikona +0.5, in 6/8/12 -1; Guru, the
    // karaka of children, strong +0.5 or weak -0.5 (D1). The site's synthesis of the usual rules.
    let childCount = null;
    if (A.childSex) {
      let sc = 0;
      const lines = [];
      [D1, chartOf(7)].forEach((C) => {
        const nm = C.n === 1 ? "Rasi chart" : "D7", inH = NAMES.map((_, id) => id).filter((id) => C.house(id) === 5);
        const asp = aspecting(C, 5).filter((id) => !inH.includes(id)), lord = C.lordOf(5), [lw, ls] = dig(lord, C.signs[lord]);
        let v = 0;
        inH.forEach((id) => (v += benefic.has(id) ? 1 : -0.5));
        asp.forEach((id) => (v += benefic.has(id) ? 0.5 : -0.25));
        v += ls > 0.4 ? 1 : ls < 0 ? -1 : 0;
        const lp = placeScore(C.house(lord)); v += lp > 0.6 ? 0.5 : lp < 0 ? -1 : 0;
        sc += v;
        lines.push(`${nm}: in H5 ${inH.length ? list(inH.map((id) => `${NAMES[id]}${benefic.has(id) ? " (benefic)" : " (malefic)"}`)) : "no graha"}; aspected by ${asp.length ? list(asp.map((id) => NAMES[id])) : "none"}; the 5th lord ${NAMES[lord]} is ${lw} in H${C.house(lord)} — score ${v >= 0 ? "+" : ""}${v.toFixed(2)}.`);
      });
      const [, gs] = dig(4, D1.signs[4]); const g = gs > 0.4 ? 0.5 : gs < 0 ? -0.5 : 0; sc += g;
      lines.push(`Guru, the karaka of children, is ${dig(4, D1.signs[4])[0]} in the rasi chart${g ? ` (${g > 0 ? "+" : ""}${g})` : ""}.`);
      const n = sc >= 3 ? "three or more children" : sc >= 1.25 ? "two or three children" : sc >= -1.25 ? "one or two children" : "one child, or children after delay and effort";
      lines.push(`Total ${sc >= 0 ? "+" : ""}${sc.toFixed(2)}: the charts indicate ${n}. (3 or more: three or more; 1.25 or more: two or three; −1.25 or more: one or two; lower: one, or after delay.)`);
      lines.push("An indication only: family planning, health and choice decide the actual number today.");
      childCount = { lines, n, text: `The charts indicate ${n}.` };
    }

    // Diet (ch. 3, grahas and tastes): avoid the taste of a graha whose troubles are indicated. The book times
    // this with Shoola dasa, which the site does not calculate, so only the rule and its examples are shown.
    const diet = A.diet ? [
      `Each graha governs a taste: ${NAMES.slice(0, 7).map((n, id) => `${n} ${GRAHA_PVR[id].taste}${GRAHA_PVR[id].eg ? " (" + GRAHA_PVR[id].eg + ")" : ""}`).join("; ")}.`,
      "His advice: in a period when a graha's troubles are indicated, cut down on that graha's taste. His examples: " + Object.values(TASTE_CAUTION).join("; ") + ".",
      "He times such periods with Shoola dasa (a dasa that shows suffering), which this site does not calculate yet, so no period is named here.",
      `Source: ${PVR_BOOK}, ch. 3 (grahas and tastes). General guidance, not medical advice.`,
    ] : null;

    // Living abroad (P.V.R. Narasimha Rao §6.5): in the D4, the 9th and 12th bhavas and Rahu show foreign residence;
    // links between them (e.g. the 12th lord with Rahu in the 9th) suggest living abroad, in the periods of Rahu,
    // the 12th lord or the 9th lord. Links counted here: Rahu in H9 or H12; the 9th or 12th lord in H9 or H12;
    // the 9th or 12th lord with Rahu, or aspected by Rahu (counting the links this way is the site's).
    let abroad = null;
    if (A.abroad) {
      const C = chartOf(4), l9 = C.lordOf(9), l12 = C.lordOf(12), links = [];
      const inH = (id, hs) => hs.includes(C.house(id));
      if (inH(7, [9, 12])) links.push(`Rahu is in H${C.house(7)}`);
      [[l12, 12], [l9, 9]].forEach(([l, k]) => {
        if (l === 7) return;
        if (inH(l, [9, 12])) links.push(`the ${k}th lord ${NAMES[l]} is in H${C.house(l)}`);
        if (C.house(l) === C.house(7)) links.push(`the ${k}th lord ${NAMES[l]} is with Rahu`);
        else if (aspecting(C, C.house(l)).includes(7)) links.push(`Rahu aspects the ${k}th lord ${NAMES[l]}`);
      });
      const uniq = [...new Set(links)], lords = [...new Set(["Rahu", NAMES[l12], NAMES[l9]])];
      abroad = { lines: [
        `In the D4, the 9th lord is ${NAMES[l9]} (in H${C.house(l9)}), the 12th lord is ${NAMES[l12]} (in H${C.house(l12)}) and Rahu is in H${C.house(7)}.`,
        uniq.length ? `Links to foreign residence: ${list(uniq)}. ${uniq.length >= 2 ? "Several links: living abroad is clearly indicated" : "One link: living abroad is possible"}, most likely in the periods of ${list(lords)}.`
          : "No direct link between the 9th and 12th bhavas and Rahu: living abroad is not specially indicated in the D4.",
        `Source: ${PVR_BOOK}, §6.5. Counting the links this way is the site's application of his example.`] };
      abroad.text = uniq.length >= 2 ? "The D4 also shows clear links to living abroad." : uniq.length ? "The D4 shows one link to living abroad." : "";
    }

    // Step 11: the synthesis.
    const sum = (w) => factors.filter((f) => (w === "D1" ? f.where === "D1" : f.where !== "D1")).reduce((a, f) => a + f.score, 0);
    // Averaged per bhava read, so an area that reads three bhavas is judged on the same scale as one that reads one.
    const perVarga = A.vargas.map(([n, hs]) => factors.filter((f) => f.where === "D" + n).reduce((a, f) => a + f.score, 0) / hs.length);
    const s1 = sum("D1") / A.houses.length, sv = perVarga.reduce((a, b) => a + b, 0) / perVarga.length, total = s1 + 0.7 * sv;
    const lean = total >= 2.5 ? ["strong", `The rasi chart and the ${A.vargas.map(([n]) => "D" + n).join(" and ")} together give good support for ${A.what}.`]
      : total >= 0.75 ? ["good", `The charts support ${A.what}, with some mixed factors.`]
      : total > -0.75 ? ["mixed", `The indications for ${A.what} are mixed: some factors help and some hold back, so results depend on effort and timing.`]
      : total > -2.5 ? ["weak", `${A.what[0].toUpperCase() + A.what.slice(1)} may need more effort; the charts show obstacles or delays alongside the help.`]
      : ["challenging", `The charts show several obstacles for ${A.what}; delays and extra effort are likely, though other factors in the chart can soften this.`];
    if (A.key === "health") lean[1] = { strong: "The charts show good resilience: few weak points stand out in the bhavas of health and adversity.",
      good: "The charts show reasonable resilience, with a few areas that need care.",
      mixed: "The charts are mixed on health and adversity: some areas need care, and good habits matter.",
      weak: "The charts point to some areas that need care in health and in difficult times; prevention and patience help.",
      challenging: "The charts point to several areas that need care in health and in difficult times; prevention, patience and good advice matter." }[lean[0]];
    const agree = Math.sign(Math.round(s1)) === Math.sign(Math.round(sv)) || (Math.abs(s1) < 1 && Math.abs(sv) < 1);
    const fine = A.vargas.some(([n]) => n >= 24);
    const confidence = agree && !fine ? "moderate" : "low to moderate";
    const now = dasa.find((b) => b.status === "now"), nextActive = dasa.find((b) => b.status === "coming" && b.active);
    let timing = "";
    if (now && now.active) timing = `The running ${now.maha}–${now.bhukti} period brings these matters up now (${now.why.join("; ")}).`;
    else if (nextActive) timing = `The ${nextActive.maha}–${nextActive.bhukti} period from ${nextActive.start_date} brings them up (${nextActive.why.join("; ")}).`;
    const gTransit = transits.find((t) => t.id === 4);
    if (gTransit) timing += ` Guru's transit through ${gTransit.rasi} (${gTransit.start_date ? "from " + gTransit.start_date : "now"}) supports ${A.houses.length > 1 ? "these bhavas" : "this bhava"}.`;
    const life = lifeStory({ chart, A, karakas, D1, C: chartOf(A.vargas[0][0]), dig: (id, sg) => dig(id, sg), aspecting, benefic, combust, placeScore, total });
    return { ...A, life, d1, kar, vargas, dasa, transits, factors, s1, sv, total, lean, confidence, agree, timing: timing.trim(), direction, ind, childSex, childCount, diet, abroad,
      summary: `${lean[1]}${timing ? " " + timing.trim() : ""}${direction ? " " + direction.text : ""}${ind ? " " + ind.text : ""}${abroad && abroad.text ? " " + abroad.text : ""}${life && life.event ? " " + life.event.text : ""}${childCount ? " " + childCount.text : ""}` };
  });
}

// Items for "Predictions by topic": one summary sentence per area.
export function vargaTopicItems(areas) {
  return areas.map((a) => ({ text: a.summary, source: `${a.name}: D1 + ${a.vargas.map((v) => "D" + v.n).join(" + ")}`, fallback: a.topic }));
}
