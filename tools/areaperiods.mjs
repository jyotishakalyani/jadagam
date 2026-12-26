// A dasa period judged for each area of life on its own, in place of one tone for the whole period.
//
// The rule (the classical reading of a bhava as a lagna of its own; the weights are the site's own step): each lord of the
// period is read from the bhava of the area.
//   - The bhavas it owns, counted from there: the 1st, 5th and 9th +1, the 4th, 10th and 11th +0.5, the 6th -0.5, the 8th and
//     12th -1; the 2nd and 7th are marakas for a person (-0.5), and support for a matter (+0.5).
//   - Where it sits, counted from there: a kendra, a trikona or the 11th +0.5, the 6th, 8th or 12th -0.75.
//   - A natural benefic in the bhava itself +0.5, a malefic -0.5.
//   - Rahu and Ketu own nothing, and give half of what the lord of their rasi gives by ownership.
// Its Real strength then says how fully it gives that result, good or hard (x0.5 at 0% to x1.5 at 100%): a strong graha is
// not good for everything. The mahadasa lord counts 1, the bhukti lord 0.8.
// Tried and not used by the page: tools/area_tones.mjs found it no better than chance on 27 known lives.

import { natures } from "../dasas.js?v=75";

const OWN = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4]; // the lord of each rasi
const m12 = (x) => ((x % 12) + 12) % 12, rel = (from, s) => m12(s - from) + 1;
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
export const LIFE_AREAS = [
  { key: "career", name: "Career", h: 10 }, { key: "wealth", name: "Money", h: 2 }, { key: "home", name: "Home", h: 4 },
  { key: "marriage", name: "Marriage", h: 7, person: true }, { key: "children", name: "Children", h: 5, person: true },
  { key: "mother", name: "Mother", h: 4, person: true }, { key: "father", name: "Father", h: 9, person: true },
  { key: "siblings", name: "Siblings", h: 3, person: true }, { key: "health", name: "Health", h: 1, person: true }];
// Cuts of the score: about a quarter of the periods of the 60 reference charts on either side (tools/area_tones.mjs prints them).
export const AREA_CUT = [-0.35, 0.75];
export const areaTone = (s) => (s >= AREA_CUT[1] ? "good" : s <= AREA_CUT[0] ? "hard" : "mixed");

const owned = (h, person) => ({ 1: 1, 5: 1, 9: 1, 4: 0.5, 10: 0.5, 11: 0.5, 6: -0.5, 8: -1, 12: -1, 2: person ? -0.5 : 0.5, 7: person ? -0.5 : 0.5 }[h] || 0);
// One graha for one area: { s, up: [reasons for], down: [reasons against] }
export function areaGraha(chart, area, id, nat = natures(chart)) {
  const P = chart.planets, H = m12(chart.lagna.sign + area.h - 1), node = id > 6, by = node ? OWN[P[id].sign] : id;
  const up = [], down = [], note = (v, t) => { if (v) (v > 0 ? up : down).push(t); return v; };
  let s = 0;
  for (let r = 0; r < 12; r++) if (OWN[r] === by) { const h = rel(H, r);
    s += note(owned(h, area.person) * (node ? 0.5 : 1), `${node ? `acts for ${P[by].name}, lord` : "lord"} of the ${ord(h)} from it`); }
  const at = rel(H, P[id].sign);
  s += note([1, 4, 5, 7, 9, 10, 11].includes(at) ? 0.5 : [6, 8, 12].includes(at) ? -0.75 : 0, `sits in the ${ord(at)} from it`);
  if (at === 1) s += note(nat.ben.has(id) ? 0.5 : -0.5, nat.ben.has(id) ? "a natural benefic there" : "a natural malefic there");
  const R = chart.real?.[id];
  return { id, s: s * (R ? 0.5 + R.score / 100 : 1), up, down };
}
// A period with its lords [maha, bhukti]: every area with score, tone and the reasons.
export function areaPeriod(chart, lords) {
  const nat = natures(chart), [m, b] = lords;
  return LIFE_AREAS.map((a) => { const x = areaGraha(chart, a, m, nat), y = areaGraha(chart, a, b, nat), score = (x.s + 0.8 * y.s) / 1.8;
    return { ...a, score, tone: areaTone(score), lords: m === b ? [x] : [x, y] }; });
}
