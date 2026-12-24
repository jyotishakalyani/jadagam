// Divisional (varga) charts: a port of PyJHora 5.0.8.5 horoscope/chart/charts.py, each chart with PyJHora's
// default method (const.dN_chart_method_default). vargaSign(n, sign, deg) gives the rasi (0 = Mesha) that a
// body at `deg` degrees in rasi `sign` occupies in the Dn chart. Checked by tools/varga_compare.mjs.

const ODD = (s) => s % 2 === 0;            // Mesha, Mithuna, ... (PyJHora's odd_signs = [0,2,4,...])
const MOVABLE = (s) => s % 3 === 0, FIXED = (s) => s % 3 === 1; // otherwise dual
const ELEMENT = (s) => s % 4;              // 0 fire, 1 earth, 2 air, 3 water
const part = (deg, n) => Math.floor(deg / (30 / n)); // PyJHora: int(long // (30/dvf))

// D2, PyJHora's default "Parasara with parivritti and even-sign reversal" (utils.parivritti_even_reverse).
function parivrittiEvenReverse(n, sign, h) {
  const base = (Math.floor(sign / 2) * 2 * n) % 12;
  return ODD(sign) ? (base + h) % 12 : (base + n + (n - 1 - h)) % 12;
}
// D30, Parasara: [from°, to°, rasi]; the first range that holds the degree wins, as in PyJHora.
const D30_ODD = [[0, 5, 0], [5, 10, 10], [10, 18, 8], [18, 25, 2], [25, 30, 6]];
const D30_EVEN = [[0, 5, 1], [5, 12, 5], [12, 20, 11], [20, 25, 9], [25, 30, 7]];
const D5_ODD = [0, 10, 8, 2, 6], D5_EVEN = [1, 5, 11, 9, 7];

const RULES = {
  2: (s, d) => parivrittiEvenReverse(2, s, part(d, 2)),
  3: (s, d) => (s + part(d, 3) * 4) % 12,
  4: (s, d) => (s + part(d, 4) * 3) % 12,
  5: (s, d) => (ODD(s) ? D5_ODD : D5_EVEN)[part(d, 5)] % 12,
  6: (s, d) => { const l = part(d, 6); return ODD(s) ? l % 12 : (l + 6) % 12; },
  7: (s, d) => { const l = part(d, 7); return ODD(s) ? (s + l) % 12 : (s + l + 6) % 12; },
  8: (s, d) => { const l = part(d, 8); return MOVABLE(s) ? l % 12 : FIXED(s) ? (l + 8) % 12 : (l + 4) % 12; },
  9: (s, d) => ([0, 9, 6, 3][ELEMENT(s)] + part(d, 9)) % 12,
  10: (s, d) => { const l = part(d, 10); return ODD(s) ? (s + l) % 12 : (s + l + 8) % 12; },
  11: (s, d) => (12 - s + part(d, 11)) % 12,
  12: (s, d) => (s + part(d, 12)) % 12,
  16: (s, d) => { const l = part(d, 16); return MOVABLE(s) ? l % 12 : FIXED(s) ? (l + 4) % 12 : (l + 8) % 12; },
  20: (s, d) => { const l = part(d, 20); return MOVABLE(s) ? l % 12 : FIXED(s) ? (l + 8) % 12 : (l + 4) % 12; },
  24: (s, d) => { const l = part(d, 24); return ODD(s) ? (4 + l) % 12 : (3 + l) % 12; },
  27: (s, d) => ([0, 3, 6, 9][ELEMENT(s)] + part(d, 27)) % 12,
  30: (s, d) => (ODD(s) ? D30_ODD : D30_EVEN).find(([a, b]) => d >= a && d <= b)[2] % 12,
  40: (s, d) => { const l = part(d, 40); return ODD(s) ? l % 12 : (l + 6) % 12; },
  45: (s, d) => { const l = part(d, 45); return MOVABLE(s) ? l % 12 : FIXED(s) ? (l + 4) % 12 : (l + 8) % 12; },
  60: (s, d) => (s + part(d, 60)) % 12,
};
export const vargaSign = (n, sign, deg) => (n === 1 ? sign : RULES[n](sign, deg));

// The charts shown, with what each is classically read for.
// What each chart is read for: P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, §6.3 (Table 11),
// summarised. The plane (§6.4): D1-D12 physical, D16-D24 mental, D27-D30 sub-conscious, D40 and above karmic.
export const VARGAS = [
  [1, "Rasi", "existence at the physical level: the body and life as a whole"],
  [2, "Hora", "wealth and money"],
  [3, "Drekkana", "everything about brothers and sisters"],
  [4, "Chaturthamsa", "residence, houses owned, property and fortune (also living abroad)"],
  [5, "Panchamsa", "fame, authority and power"],
  [6, "Shashthamsa", "health troubles"],
  [7, "Saptamsa", "everything about children and grandchildren"],
  [8, "Ashtamsa", "sudden and unexpected troubles, litigation"],
  [9, "Navamsa", "marriage and the spouse, dharma, dealings with other people, basic skills and the inner self"],
  [10, "Dasamsa", "career, activities and achievements in society"],
  [11, "Rudramsa", "death and destruction"],
  [12, "Dwadasamsa", "everything about parents, and their blood relatives (uncles, aunts, grandparents)"],
  [16, "Shodasamsa", "vehicles, pleasures, comforts and discomforts"],
  [20, "Vimsamsa", "religious activities and spiritual matters"],
  [24, "Chaturvimsamsa", "learning, knowledge and education"],
  [27, "Nakshatramsa", "strengths and weaknesses, inherent nature"],
  [30, "Trimsamsa", "evils and punishment, the sub-conscious self, some diseases"],
  [40, "Khavedamsa", "auspicious and inauspicious events"],
  [45, "Akshavedamsa", "all matters"],
  [60, "Shashtyamsa", "the karma of past lives, all matters"],
];
export const PLANE = (n) => (n <= 12 ? "physical" : n <= 24 ? "mental" : n <= 36 ? "sub-conscious" : "karmic");
export const PLANE_ABOUT = { physical: "the physical self: body, wealth, home, spouse, children, parents",
  mental: "the mind and intellect: pleasure and unhappiness, religiousness, learning",
  "sub-conscious": "the sub-conscious self: strengths, weaknesses, inherent nature, evils, some psychological imbalances",
  karmic: "a karmic level beyond body, mind and sub-conscious, shaped by past lives, which helps decide the pattern of life" };
