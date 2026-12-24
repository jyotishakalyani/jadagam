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
export const KARAKA_METHOD = { EIGHT: 1, SEVEN_NO_PIK: 2, SEVEN_PK_MK: 3, MIXED: 4 };

// In PyJHora's order: atma, amatya, bhratri, maitri (matri), pitri, putra, jnaati, dara.
export const KARAKAS = [
  { key: "AK", name: "Atma karaka", of: "the self, the soul and its main lesson" },
  { key: "AmK", name: "Amatya karaka", of: "career, counsel and the work one does" },
  { key: "BK", name: "Bhratri karaka", of: "brothers, sisters and courage" },
  { key: "MK", name: "Matri karaka", of: "the mother, home and property" },
  { key: "PiK", name: "Pitri karaka", of: "the father and elders" },
  { key: "PK", name: "Putra karaka", of: "children and creativity" },
  { key: "GK", name: "Gnati karaka", of: "rivals, disputes and illness" },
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
