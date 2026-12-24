// Chara (movable) karakas, ported from PyJHora horoscope/chart/charts.py chara_karakas() (and house.py
// chara_karakas(), which is the 8-karaka method). The grahas are ranked by how far they have gone in their
// rasi (degrees within the rasi, highest first); Rahu, which moves backwards, is counted as 30° minus its
// degrees. Ties keep PyJHora's order (Surya to Shani, then Rahu), as Python's stable sort does.
//
// Methods (PyJHora const.CHARA_KARAKA_METHOD):
//   1 EIGHT  — Surya to Rahu, eight karakas (Parasara; PyJHora's default)
//   2 SEVEN_NO_PIK — Surya to Shani, seven karakas, no Pitri karaka (K.N. Rao's practice)
//   3 SEVEN_PK_MK  — Surya to Shani, seven karakas, the Putra karaka is the same graha as the Matri karaka
//   4 MIXED  — eight karakas when two of Surya..Shani share the same whole degree, else method 3
import { strongerPlanet } from "./yogas.js?v=38";

export const KARAKA_METHOD = { EIGHT: 1, SEVEN_NO_PIK: 2, SEVEN_PK_MK: 3, MIXED: 4 };

// In PyJHora's order: atma, amatya, bhratri, maitri (matri), pitri, putra, jnaati, dara.
export const KARAKAS = [
  { key: "AK", name: "Atma karaka", of: "the self, the soul and its main lesson" },
  { key: "AmK", name: "Amatya karaka", of: "career, the work one does, and one's advisers and counsellors" },
  { key: "BK", name: "Bhratri karaka", of: "brothers, sisters and courage" },
  { key: "MK", name: "Matri karaka", of: "the mother, home and property" },
  { key: "PiK", name: "Pitri karaka", of: "the father, elders and one's boss" },
  { key: "PK", name: "Putra karaka", of: "children, creativity, and one's subordinates and followers" },
  { key: "GK", name: "Gnati karaka", of: "rivals and competitors (the word means a paternal cousin), disputes and illness" },
  { key: "DK", name: "Dara karaka", of: "the spouse and partners" },
];

// degs: degrees within the rasi (0–30) of Surya..Rahu (index 0..7; more entries are ignored).
// Returns an array of 8: the graha id holding each karaka in KARAKAS order (null when the method has none).
export function charaKarakas(degs, method = KARAKA_METHOD.EIGHT) {
  const seven = [0, 1, 2, 3, 4, 5, 6].map((id) => [id, degs[id]]);
  const rank = (rows) => rows.slice().sort((a, b) => b[1] - a[1]).map((r) => r[0]);
  const eight = () => rank([...seven, [7, 30 - degs[7]]]);
  const s = rank(seven);
  if (method === KARAKA_METHOD.EIGHT) return eight();
  if (method === KARAKA_METHOD.SEVEN_NO_PIK) return [...s.slice(0, 4), null, ...s.slice(4)];
  const merged = [...s.slice(0, 5), s[3], ...s.slice(5)];
  if (method === KARAKA_METHOD.SEVEN_PK_MK) return merged;
  const whole = seven.map((r) => Math.floor(r[1]));
  return new Set(whole).size !== whole.length ? eight() : merged;
}

// The karakas each graha holds: { id: ["AK", ...] }.
export function karakasByGraha(order) {
  const out = {};
  order.forEach((id, k) => { if (id !== null && id !== undefined) (out[id] ||= []).push(KARAKAS[k].key); });
  return out;
}

// Naisargika (natural, fixed) karakas of the twelve bhavas, PyJHora const.naisargika_karakas.
export const NAISARGIKA = [0, 4, 2, 1, 4, 2, 5, 6, 4, 3, 4, 6];

const NM = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
// Sthira (fixed) karakas, ported from PyJHora house.sthira_karakas(): the stronger of Surya and Shukra, the stronger
// of Chandra and Mangal, then Mangal, Budha, Guru, Shukra, Shani. "Stronger" uses PyJHora's rules
// (house.stronger_planet_from_planet_positions, ported in yogas.js). Checked by tools/karaka_compare.mjs.
// The relatives each one stands for (P.V.R. Narasimha Rao, "Vedic Astrology: An Integrated Approach", ch. 8, in our
// words). They are used to read and time dangers to these relatives.
export const STHIRA = [
  { key: "father", of: "the father" },
  { key: "mother", of: "the mother" },
  { key: "younger", of: "younger brothers and sisters, and the brothers- and sisters-in-law" },
  { key: "maternal", of: "maternal relatives (the mother's brothers and sisters)" },
  { key: "husband", of: "the husband, sons and the paternal grandfather" },
  { key: "wife", of: "the wife, the father-in-law and the maternal grandparents" },
  { key: "elder", of: "elder brothers and sisters" },
];
export function sthiraKarakas(chart, tables) {
  return [strongerPlanet(chart, tables, 0, 5), strongerPlanet(chart, tables, 1, 2), 2, 3, 4, 5, 6];
}

// Topic items: the Atma karaka under Personality (the self), the Dara karaka under Marriage, and so on.
const TOPIC = { AK: "Personality", AmK: "Career", BK: "Siblings", MK: "Parents", PiK: "Parents", PK: "Children", GK: "Health", DK: "Marriage" };
const STOPIC = { father: "Parents", mother: "Parents", younger: "Siblings", maternal: "Parents", husband: "Marriage", wife: "Marriage", elder: "Siblings" };
export function karakaItems(order, sthira) {
  const src = "Chara karakas (PyJHora, 8-karaka method)";
  const out = order.map((id, k) => (id === null || id === undefined ? null : {
    text: `${NM[id]} is the ${KARAKAS[k].name} (${KARAKAS[k].key}), the graha that signifies ${KARAKAS[k].of} in this chart.`,
    source: src, fallback: TOPIC[KARAKAS[k].key] })).filter(Boolean);
  (sthira || []).forEach((id, k) => {
    if (k > 1) return; // only the two that depend on the chart; the rest are always the same graha
    out.push({ text: `${NM[id]} is the sthira (fixed) karaka of ${STHIRA[k].of}: it was found stronger than ${NM[k === 0 ? (id === 0 ? 5 : 0) : (id === 1 ? 2 : 1)]}.`,
      source: "Sthira karakas (PyJHora)", fallback: STOPIC[STHIRA[k].key] });
  });
  return out;
}
