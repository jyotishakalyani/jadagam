// Transit (gochara) analysis after P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 25 "Transits
// and Natal References" and ch. 26 "Transits: Miscellaneous Topics", summarised in our own words:
//   §25.2 the results of each graha's transit in the 12 houses from the Janma rasi (Tables 53-59; Rahu as Shani,
//         Ketu as Mangal), coloured by what the graha rules in the natal chart; the Vimsottari dasa lord's transit
//         matters most;
//   §25.3 houses occupied and aspected from the Lagna, the paaka lagna (rasi of the Lagna's lord), the natal grahas
//         and the arudha padas;
//   §25.4 a graha in a rasi in transit stirs the house and grahas in that rasi in every natal divisional chart;
//   §25.5 ashtakavarga: the graha's own BAV in the transit rasi (5+ good, 3- bad, 6-7 excellent, 0-1 very poor), in
//         the rasi chart and the divisional chart of an area, and the SAV (over 30 good, under 25 bad);
//   §25.5.2 kakshyas (Table 60) and the prastara: is the graha benefic from the lord of its kakshya?
//   §25.6 sodhya pinda timing (Table 61): rekhas x pinda gives a nakshatra and rasi; Shani there hurts the matter,
//         Guru helps (the author says it is open to research);
//   §26.2 murthis (Table 62): Chandra's house from natal Chandra when a graha enters a rasi;
//   §26.3 vedha (Table 63): a good transit obstructed by a graha in the vedha house (not Surya-Shani, Chandra-Budha);
//   §26.4 taras (Table 64) and the special nakshatras counted from the janma nakshatra;
//   §26.5 nakshatra aspects; §26.6 the body parts dwelt in (Tables 65-69); §26.7 latta (kicks);
//   §26.8 Sarvatobhadra chakra and its vedhas on the janma nakshatra, rasis, name sounds, tithi and weekday.
// The book stresses that these are aids: results should agree with the dasas before anything is predicted.
// Scoring the pieces into one tone (the weights below) is this site's own choice.
import { vargaSign } from "./vargas.js?v=55";
import { chartAshtakavarga } from "./ashtakavarga.js?v=55";

export const PVR25 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 25-26";
export const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
export const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
export const NAK = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha",
  "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha",
  "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
const NAKLEN = 40 / 3;
export const nakOf = (lon) => Math.floor((((lon % 360) + 360) % 360) / NAKLEN) % 27;
export const padaOf = (lon) => Math.floor(((((lon % 360) + 360) % 360) % NAKLEN) / (NAKLEN / 4)) + 1;
const rel = (from, to) => ((to - from + 12) % 12) + 1;
const nrel = (from, to) => ((to - from + 27) % 27) + 1;
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th");
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
export const BENEFIC = new Set([1, 3, 4, 5]); // §26.8: Chandra, Budha, Guru, Shukra; the rest malefic
const ASPECTS = { 6: [3, 7, 10], 2: [4, 7, 8], 4: [5, 7, 9] };
const aspectOffsets = (id) => ASPECTS[id] || [7];

// ------------------------------------------------------------------ §25.2 Tables 53-59, retold briefly
// [good?, results] for houses 1..12 from the Janma rasi.
const G = true, B = false;
export const JANMA = {
  0: [[B, "money lost, much travel, unease"], [B, "unhappiness, eye trouble, fear"], [G, "wealth, health and victory"], [B, "discord at home, loss of name"],
    [B, "poor health, fear of enemies"], [G, "success over enemies, good health"], [B, "travel, bodily pain"], [B, "illness, setbacks in marriage"],
    [B, "worries and obstacles"], [G, "success, honours and gains"], [G, "health, prosperity and honours"], [B, "expense and losses"]],
  1: [[G, "comfort and good spirits"], [B, "obstacles and losses"], [G, "gains and happiness"], [B, "a restless mind, mistrust"],
    [B, "failures and disappointment"], [G, "happiness, health and money"], [G, "respect and gains"], [B, "losses, tension and worry"],
    [B, "unease of mind"], [G, "success, gains and authority"], [G, "prosperity, comforts and gains"], [B, "injuries, spending and sadness"]],
  2: [[B, "troubles and bodily ailments"], [B, "accidents, losses, theft and quarrels"], [G, "gains, power and wealth"], [B, "stomach trouble, fevers, poor health"],
    [B, "trouble from enemies and over children"], [G, "success over enemies, wealth and well-being"], [B, "quarrels, marital friction, eye trouble"], [B, "worry, accidents, bad name and losses"],
    [B, "losses, insults and illness"], [B, "a change of place, unexpected money"], [G, "authority, gains and good name"], [B, "expense, quarrels with the spouse, illness"]],
  3: [[B, "quarrels, losses, poor advice, even confinement"], [G, "success, wealth and gains"], [B, "wandering, losses, trouble from authorities"], [G, "prosperity in the family, gains"],
    [B, "quarrels with spouse and children"], [G, "renown, success, ornaments"], [B, "quarrels, unease of mind, bad habits"], [G, "childbirth, happiness, gains and success"],
    [B, "worries and obstacles"], [G, "money, happiness, peace at home and success"], [G, "childbirth, happiness and wealth"], [B, "illness, discord at home, losses"]],
  4: [[B, "loss of money and judgement, wandering"], [G, "happiness, harmony at home, success"], [B, "obstacles, loss of position, travel"], [B, "troubles, defeat and losses"],
    [G, "childbirth, sharp intelligence, prosperity"], [B, "unease, enemies and worry"], [G, "health, happiness, pleasures, well-being"], [B, "illness, grief, even confinement"],
    [G, "success, wealth, childbirth, religious feeling"], [B, "loss of position and money, poor health"], [G, "recovery of health and position, happiness"], [B, "fall from grace, misconduct, grief"]],
  5: [[G, "comforts, pleasures and good spirits"], [G, "money, fortune, pleasures, childbirth"], [G, "respect, wealth and good spirits"], [G, "prosperity and comforts"],
    [G, "fame, power and good name"], [B, "loss of fame, bad name, quarrels"], [B, "humiliation, illness, troubles"], [B, "fears, worry, injuries, trouble through women"],
    [G, "fortune, luxuries, marital happiness"], [B, "unpleasant events and disgrace, though some virtuous acts"], [G, "gains, happiness, prosperity and comforts"], [B, "new friends, money and pleasures"]],
  6: [[B, "fear of confinement, worries, journeys abroad"], [B, "weakness, discomfort, unhappiness"], [G, "wealth, health, happiness, all-round success"], [B, "stomach trouble, separation from family"],
    [B, "separation from children, unease, quarrels"], [G, "freedom from illness and enemies, success"], [B, "wandering, quarrels with the spouse, trouble from authorities"], [B, "suffering, loss of status and balance"],
    [B, "illness, suffering, loss of status"], [B, "money lost, bad name, changes in career, sloth"], [G, "wealth, success and gains"], [B, "grief, losses, ill-health and frustration"]],
};
// What each result touches, in four areas: m material (money, status, work), h health (body and peace of mind),
// r relationships (family, spouse, children, enemies), s spiritual. "+" a gain, "-" a loss. Tagging the book's results
// this way is the site's own step. The 12th house (moksha) is tagged a possible spiritual gain, but grahaTransit keeps
// it only when the gain is visible in the chart (twelfthSpirit); without it the 12th is a loss, and a spiritual loss
// too when the graha is weak there. Guru's 9th and Shukra's virtuous 10th stay spiritual gains.
const DOM = {
  0: ["m-h-", "r-h-", "m+h+", "r-m-", "h-r-", "m+h+", "h-", "h-r-", "m-h-", "m+", "m+h+", "m-s+"],
  1: ["h+", "m-", "m+h+", "h-r-", "m-h-", "m+h+", "m+r+", "m-h-", "h-", "m+", "m+h+", "m-h-s+"],
  2: ["h-", "m-r-", "m+", "h-", "r-", "m+h+", "r-h-", "h-m-", "m-h-", "m+", "m+", "m-r-h-s+"],
  3: ["m-r-", "m+", "m-", "m+r+", "r-", "m+", "r-h-", "m+r+", "m-h-", "m+r+", "m+r+", "h-r-m-s+"],
  4: ["m-h-", "m+r+", "m-", "m-", "m+r+", "h-r-", "h+r+", "h-", "m+r+s+", "m-h-", "m+h+", "m-s+"],
  5: ["h+r+", "m+r+", "m+", "m+", "m+", "r-m-", "h-r-", "h-r-", "m+r+", "m-s+", "m+", "m+r+s+"],
  6: ["h-m-", "h-m-", "m+h+", "h-r-", "r-", "h+m+", "r-m-", "h-m-", "h-m-", "m-", "m+", "m-h-s+"],
};
DOM[7] = DOM[6]; DOM[8] = DOM[2];
export const AREAS4 = { m: "material", h: "health", r: "relationships", s: "spiritual" };
// The domain vector {m,h,r,s} of graha id in house h from the Janma rasi.
export function domainsOf(id, h) {
  const o = { m: 0, h: 0, r: 0, s: 0 }, code = DOM[id][h - 1];
  for (let i = 0; i < code.length; i += 2) o[code[i]] += code[i + 1] === "+" ? 1 : -1;
  return o;
}
export const GAIN_WEIGHT = 1.5; // a gain in any area counts more than a loss (as asked: a gain in one area outweighs)
const domainScore = (d) => Object.values(d).reduce((a, v) => a + (v > 0 ? GAIN_WEIGHT * v : v), 0);
const domainWords = (d) => {
  const g = Object.keys(d).filter((k) => d[k] > 0).map((k) => AREAS4[k]), l = Object.keys(d).filter((k) => d[k] < 0).map((k) => AREAS4[k]);
  return [g.length ? `a gain in ${list(g)}` : "", l.length ? `a loss in ${list(l)}` : ""].filter(Boolean).join(", ");
};
JANMA[7] = JANMA[6]; JANMA[8] = JANMA[2]; // the book: Rahu behaves like Shani, Ketu like Mangal

// §26.3 Table 63: good house -> vedha house, Surya..Shani (Rahu, Ketu: none given).
export const VEDHA = {
  0: { 3: 9, 6: 12, 10: 4, 11: 5 }, 1: { 1: 5, 3: 9, 6: 12, 7: 2, 10: 4, 11: 8 }, 2: { 3: 12, 6: 9, 11: 5 },
  3: { 2: 5, 4: 3, 6: 9, 8: 1, 10: 8, 11: 12 }, 4: { 2: 12, 5: 4, 7: 3, 9: 10, 11: 8 },
  5: { 1: 8, 2: 7, 3: 1, 4: 10, 5: 9, 8: 5, 9: 11, 11: 6, 12: 3 }, 6: { 3: 12, 6: 9, 11: 5 },
};
const NO_VEDHA = (a, b) => (a === 0 && b === 6) || (a === 6 && b === 0) || (a === 1 && b === 3) || (a === 3 && b === 1);

// How good the house from the Janma rasi is: 1 good, -1 bad, 0 where Table 58 and Table 63 disagree (Shukra 8th, 12th).
export function janmaGood(id, h) {
  const t = JANMA[id][h - 1][0], v = id <= 6 && VEDHA[id][h] !== undefined;
  if (id <= 6 && t !== v) return 0;
  return t ? 1 : -1;
}

// ------------------------------------------------------------------ §25.5.2 kakshyas (Table 60)
export const KAKSHYA_LORDS = [6, 4, 2, 0, 5, 3, 1, 7]; // Shani, Guru, Mangal, Surya, Shukra, Budha, Chandra, Lagna
export const kakshyaOf = (deg) => Math.min(7, Math.floor(deg / 3.75));
export const kakshyaName = (k) => (KAKSHYA_LORDS[k] === 7 ? "Lagna" : NAMES[KAKSHYA_LORDS[k]]);

// ------------------------------------------------------------------ §26.2 murthis (Table 62)
export const MURTHI = { 1: "swarna", 6: "swarna", 11: "swarna", 2: "rajata", 5: "rajata", 9: "rajata", 3: "taamra", 7: "taamra", 10: "taamra", 4: "loha", 8: "loha", 12: "loha" };
export const MURTHI_ABOUT = { swarna: ["golden", "highly favourable", 1], rajata: ["silver", "favourable", 0.5], taamra: ["copper", "unfavourable", -0.5], loha: ["iron", "highly unfavourable", -1] };

// ------------------------------------------------------------------ §26.4 taras and special nakshatras
export const TARAS = [["Janma", "birth", 0], ["Sampat", "wealth", 1], ["Vipat", "danger", -1], ["Kshema", "well-being", 1], ["Pratyak", "obstacles", -1],
  ["Saadhana", "achievement", 1], ["Naidhana", "death, suffering", -1], ["Mitra", "a friend", 1], ["Parama Mitra", "the best friend", 1]];
export const SPECIAL = { 1: ["Janma", "general well-being"], 10: ["Karma", "work and the workplace"], 18: ["Saamudaayika", "group activities"],
  16: ["Sanghaatika", "group and social life"], 4: ["Jaati", "one's community and peers"], 7: ["Naidhana", "death and suffering"],
  12: ["Desa", "one's country"], 13: ["Abhisheka", "power and authority"], 19: ["Aadhaana", "the family's well-being"],
  22: ["Vainaasika", "destruction"], 25: ["Maanasa", "the state of mind"] };
// §26.5 nakshatra aspects (counted inclusively). Rahu and Ketu: none given.
export const NAK_ASPECTS = { 0: [14, 15], 1: [14, 15], 2: [1, 3, 7, 8, 15], 3: [1, 15], 4: [10, 15, 19], 5: [1, 15], 6: [3, 5, 15, 19] };
// §26.7 latta: [count, forward?]. Ketu: none given.
export const LATTA = { 0: [12, true], 2: [3, true], 4: [6, true], 6: [8, true], 1: [22, false], 3: [7, false], 5: [5, false], 7: [9, false] };
export const lattaOn = (id, nak) => { const l = LATTA[id]; if (!l) return null; return l[1] ? (nak + l[0] - 1) % 27 : (((nak - (l[0] - 1)) % 27) + 27) % 27; };

// §26.6 Tables 65-69: [last count, body part, result].
const BODY_SU = [[1, "mouth", "destruction"], [5, "head", "an influx of wealth"], [9, "chest", "victory"], [13, "right hand", "wealth"], [19, "feet", "poverty"], [23, "left hand", "physical ailments"], [25, "eyes", "gains"], [27, "private parts", "death"]];
const BODY_MO = [[2, "face", "great fear"], [6, "head", "well-being"], [8, "back", "victory over enemies"], [10, "eyes", "money"], [15, "heart", "comforts and peace"], [18, "left hand", "quarrels"], [24, "feet", "going abroad"], [27, "right hand", "financial gains"]];
const BODY_MA = [[2, "mouth", "death"], [8, "feet", "separation"], [11, "chest", "victory"], [15, "left hand", "poverty"], [17, "head", "gains"], [21, "face", "great fear"], [25, "right hand", "well-being"], [27, "eyes", "going abroad"]];
const BODY_BGS = [[3, "head", "grief"], [6, "face", "gains"], [12, "hands", "misfortune"], [17, "stomach", "amassing of wealth"], [19, "private parts", "destruction"], [27, "feet", "honour and fame"]];
const BODY_SRK = [[1, "face", "grief"], [5, "right hand", "comforts"], [8, "right leg", "travels"], [11, "left leg", "destruction"], [15, "left hand", "gains"], [20, "stomach", "pleasures"], [23, "head", "comforts"], [25, "eyes", "comforts"], [27, "back", "death"]];
const BODY = { 0: BODY_SU, 1: BODY_MO, 2: BODY_MA, 3: BODY_BGS, 4: BODY_BGS, 5: BODY_BGS, 6: BODY_SRK, 7: BODY_SRK, 8: BODY_SRK };
export const bodyPart = (id, count) => BODY[id].find((r) => count <= r[0]);

// ------------------------------------------------------------------ §25.6 sodhya pinda timing (Table 61)
export const PINDA_MATTERS = [[0, 9, "father"], [1, 4, "mother"], [2, 3, "siblings"], [3, 10, "profession"], [4, 5, "children"], [5, 7, "marriage"], [6, 8, "longevity"]];
// The nakshatra (0..26) and rasi (0..11) for house h from graha g (0..6): rekhas there in g's BAV x g's sodhya pinda.
export function pindaPoint(av, g, h) {
  const r = (av.signs[g] + h - 1) % 12, rekhas = av.bav[g][r], pinda = av.sodhya[g], prod = rekhas * pinda;
  const nak = ((prod % 27) || 27) - 1, rasi = ((prod % 12) || 12) - 1;
  return { g, h, rasi_of_house: r, rekhas, pinda, product: prod, nak, naks: [nak, (nak + 9) % 27, (nak + 18) % 27], rasi };
}

// ------------------------------------------------------------------ §26.8 Sarvatobhadra chakra (Figure 3)
// Keys: "N<index>" nakshatra (27 = Abhijit), "R<index>" rasi, "v:<vowel>", "c:<consonant>", "t:<tithi group>", "w:<0=Sunday>".
// Consonants: capital T, D, N, TH, DH for the retroflex/alveolar ones (ट ड ण ठ ढ), SHH for ष.
const ABHIJIT = 27;
export const SBC = [
  ["v:ee", "N22", "N23", "N24", "N25", "N26", "N0", "N1", "v:a"],
  ["N21", "v:ri", "c:g", "c:s", "c:d", "c:ch", "c:l", "v:u", "N2"],
  ["N27", "c:kh", "v:ai", "R10", "R11", "R0", "v:lu", "c:a", "N3"],
  ["N20", "c:j", "R9", "v:ah", "t:Rikta w:5", "v:o", "R1", "c:v", "N4"],
  ["N19", "c:bh", "R8", "t:Jaya w:4", "t:Poorna w:6", "t:Nanda w:0 w:2", "R2", "c:k", "N5"],
  ["N18", "c:y", "R7", "v:am", "t:Bhadra w:1 w:3", "v:au", "R3", "c:h", "N6"],
  ["N17", "c:n", "v:e", "R6", "R5", "R4", "v:luu", "c:D", "N7"],
  ["N16", "v:rii", "c:t", "c:r", "c:p", "c:T", "c:m", "v:uu", "N8"],
  ["v:i", "N15", "N14", "N13", "N12", "N11", "N10", "N9", "v:aa"],
].map((row) => row.map((c) => c.split(" ").map((k) => (k === "c:a" ? "v:a" : k)))); // the east row's अ is the vowel a
const CELL_OF = {};
SBC.forEach((row, r) => row.forEach((keys, c) => keys.forEach((k) => { if (k[0] === "N") CELL_OF[k] = [r, c]; })));
const SIMILAR = { a: "aa", aa: "a", i: "ee", ee: "i", u: "uu", uu: "u", ri: "rii", rii: "ri", lu: "luu", luu: "lu" };
const EXTRA = { 5: ["g", "chh", "ng"], 12: ["h", "N", "TH"], 19: ["dh", "ph", "DH"], 25: ["th", "jh", "nch"] };
const PAIRS = [["b", "v"], ["s", "sh"], ["kh", "SHH"], ["j", "y"], ["ng", "tr"]];
// The 28-nakshatra index used by the chakra: Abhijit is the last pada of Uttara Ashadha (as the book has it).
export const sbcNak = (lon) => (nakOf(lon) === 20 && padaOf(lon) === 4 ? ABHIJIT : nakOf(lon));
export const sbcNakName = (n) => (n === ABHIJIT ? "Abhijit" : NAK[n]);
// Every key a graha at longitude lon has vedha on.
export function sbcVedha(lon) {
  const n = sbcNak(lon), [r0, c0] = CELL_OF["N" + n], out = new Set();
  const dirs = c0 === 8 ? [[0, -1], [-1, -1], [1, -1]] : r0 === 8 ? [[-1, 0], [-1, -1], [-1, 1]] : c0 === 0 ? [[0, 1], [-1, 1], [1, 1]] : [[1, 0], [1, 1], [1, -1]];
  SBC[r0][c0].forEach((k) => out.add(k));
  for (const [dr, dc] of dirs) for (let r = r0 + dr, c = c0 + dc; r >= 0 && r < 9 && c >= 0 && c < 9; r += dr, c += dc) SBC[r][c].forEach((k) => out.add(k));
  const nk = nakOf(lon), pd = padaOf(lon); // corner vowels: the pada on either side of each corner
  if ((nk === 1 && pd === 4) || (nk === 2 && pd === 1)) out.add("v:a");
  if ((nk === 8 && pd === 4) || (nk === 9 && pd === 1)) out.add("v:aa");
  if ((nk === 15 && pd === 4) || (nk === 16 && pd === 1)) out.add("v:i");
  if ((nk === 21 && pd === 4) || (nk === 22 && pd === 1)) out.add("v:ee");
  (EXTRA[n] || []).forEach((k) => out.add("c:" + k));
  for (const k of [...out]) {
    if (k.startsWith("v:") && SIMILAR[k.slice(2)]) out.add("v:" + SIMILAR[k.slice(2)]);
    if (k.startsWith("c:")) for (const [a, b] of PAIRS) { if (k === "c:" + a) out.add("c:" + b); if (k === "c:" + b) out.add("c:" + a); }
  }
  return out;
}
export const sbcLabel = (k) => {
  const [t, v] = [k[0], k.slice(2)];
  if (k[0] === "N") return sbcNakName(Number(k.slice(1)));
  if (k[0] === "R") return RASI[Number(k.slice(1))];
  if (t === "w") return ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][Number(v)];
  if (t === "t") return v + " tithis";
  if (t === "v") return `the vowel "${v}"`;
  return `the sound "${{ T: "ṭ", D: "ḍ", N: "ṇ", TH: "ṭh", DH: "ḍh", SHH: "ṣ" }[v] || v}"`;
};
// The first consonant and vowel of a name written in Latin letters, as chakra keys. Dental and retroflex letters
// cannot be told apart in Latin script, so both are taken.
export function nameKeys(name) {
  const w = String(name || "").toLowerCase().replace(/[^a-z]/g, " ").trim().split(/\s+/)[0] || "";
  if (!w) return null;
  const CONS = [["nch", ["nch"]], ["chh", ["chh"]], ["ch", ["ch"]], ["kh", ["kh"]], ["gh", ["g"]], ["jh", ["jh"]], ["bh", ["bh"]], ["dh", ["dh", "DH"]],
    ["th", ["th", "TH"]], ["ph", ["ph"]], ["sh", ["sh", "SHH"]], ["ng", ["ng"]], ["tr", ["tr"]], ["k", ["k"]], ["g", ["g"]], ["c", ["ch"]], ["j", ["j"]],
    ["t", ["t", "T"]], ["d", ["d", "D"]], ["n", ["n", "N"]], ["p", ["p"]], ["f", ["ph"]], ["b", ["b"]], ["m", ["m"]], ["y", ["y"]], ["r", ["r"]],
    ["l", ["l"]], ["v", ["v"]], ["w", ["v"]], ["s", ["s"]], ["h", ["h"]], ["z", ["j"]], ["q", ["k"]], ["x", ["k"]]];
  const VOW = [["aa", "aa"], ["ai", "ai"], ["au", "au"], ["ee", "ee"], ["ii", "ee"], ["oo", "uu"], ["uu", "uu"], ["ri", "ri"], ["a", "a"], ["i", "i"], ["u", "u"], ["e", "e"], ["o", "o"]];
  const c = CONS.find(([k]) => w.startsWith(k)), rest = c ? w.slice(c[0].length) : w;
  const v = VOW.find(([k]) => rest.startsWith(k));
  const keys = [...(c ? c[1].map((x) => "c:" + x) : []), ...(v ? ["v:" + v[1]] : [])];
  return { keys, consonant: c ? c[0] : null, vowel: v ? v[1] : null };
}

// Tithi 1..30 from the Moon-Sun angle, times the house number for a "house tithi" (§26.8: karma tithi = x10).
export const tithiOf = (moon, sun, times = 1) => Math.floor(((((moon - sun) * times) % 360) + 360) % 360 / 12) + 1;
export const TITHI_GROUPS = ["Nanda", "Bhadra", "Jaya", "Rikta", "Poorna"];
export const tithiGroup = (t) => TITHI_GROUPS[(t - 1) % 5];
const tithiName = (t) => `${t <= 15 ? "Sukla" : "Krishna"} ${["Pratipada", "Dwitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami", "Ashtami", "Navami", "Dashami", "Ekadashi", "Dwadashi", "Trayodashi", "Chaturdashi", t <= 15 ? "Purnima" : "Amavasya"][(t - 1) % 15]}`;

// The natal points of the chakra: janma nakshatra and the special ones, the Lagna's rasi and some house rasis, the
// name's sounds, the janma, karma and "power" (5th) tithi groups and the weekday of birth (from sunrise).
export function sbcNatalPoints(chart, extra = {}) {
  const P = chart.planets, jn = nakOf(P[1].lon), pts = [];
  const add = (key, label, area) => pts.push({ key, label, area });
  add("N" + sbcNak(P[1].lon), `janma nakshatra ${sbcNakName(sbcNak(P[1].lon))}`, "well-being");
  for (const [k, [nm, about]] of Object.entries(SPECIAL)) if (k !== "1") add("N" + ((jn + Number(k) - 1) % 27), `${nm} nakshatra ${NAK[(jn + Number(k) - 1) % 27]}`, about);
  const L = chart.lagna.sign;
  add("R" + L, `the Lagna's rasi ${RASI[L]}`, "the self and vitality");
  add("R" + ((L + 9) % 12), `H10 ${RASI[(L + 9) % 12]}`, "career");
  add("R" + ((L + 4) % 12), `H5 ${RASI[(L + 4) % 12]}`, "power, children, mantra");
  add("R" + ((L + 6) % 12), `H7 ${RASI[(L + 6) % 12]}`, "marriage and partners");
  if (extra.al !== undefined) add("R" + ((extra.al + 2) % 12), `H3 from AL, ${RASI[(extra.al + 2) % 12]}`, "accidents and the nature of death");
  if (chart.gl) add("R" + chart.gl.sign, `the Ghatika Lagna's rasi ${RASI[chart.gl.sign]}`, "power and authority");
  const nk = nameKeys(chart.input.name);
  if (nk) nk.keys.forEach((k) => add(k, `the name's ${k[0] === "v" ? "vowel" : "first sound"} (${sbcLabel(k).replace(/^the (vowel|sound) /, "")})`, "the person"));
  const t = tithiOf(P[1].lon, P[0].lon), t10 = tithiOf(P[1].lon, P[0].lon, 10), t5 = tithiOf(P[1].lon, P[0].lon, 5);
  add("t:" + tithiGroup(t), `janma tithi ${tithiName(t)} (${tithiGroup(t)})`, "well-being");
  add("t:" + tithiGroup(t10), `karma tithi ${t10} (${tithiGroup(t10)})`, "career");
  add("t:" + tithiGroup(t5), `5th-house tithi ${tithiName(t5)} (${tithiGroup(t5)})`, "power");
  const [y, m, d] = String(chart.input.date).split("-").map(Number);
  let wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (chart.sunrise_mins !== undefined && chart.sunrise_mins < 0) wd = (wd + 6) % 7; // before sunrise: still the day before
  add("w:" + wd, `the weekday of birth, ${sbcLabel("w:" + wd)}`, "well-being");
  return { points: pts, tithi: t, karmaTithi: t10, powerTithi: t5, weekday: wd };
}

// Vedhas of the grahas at longitudes lons (9) on the natal points.
export function sbcHits(points, lons) {
  const vs = lons.map((l) => sbcVedha(l));
  return points.map((p) => {
    const by = []; vs.forEach((s, id) => { if (s.has(p.key)) by.push(id); });
    const ben = by.filter((i) => BENEFIC.has(i)), mal = by.filter((i) => !BENEFIC.has(i));
    return { ...p, by, ben, mal, net: ben.length - mal.length };
  });
}

// ------------------------------------------------------------------ the sky at a moment
export function skyAt(engine, jdUt, ayanamsa) {
  return { jdUt, lon: Array.from({ length: 9 }, (_, id) => engine.siderealLon(id, jdUt, ayanamsa)) };
}
// The moment (UT Julian day) graha id last entered the rasi it is in at jdUt, to about a minute.
export function ingressJd(engine, id, jdUt, ayanamsa, maxDays = 1200) {
  const sign = (j) => Math.floor(engine.siderealLon(id, j, ayanamsa) / 30), s0 = sign(jdUt);
  const step = id === 1 ? 0.1 : 1;
  let a = jdUt;
  for (let i = 0; i < maxDays / step; i++) { const b = a - step; if (sign(b) !== s0) { let lo = b, hi = a; while (hi - lo > 1 / 1440) { const m = (lo + hi) / 2; if (sign(m) === s0) hi = m; else lo = m; } return hi; } a = b; }
  return null;
}
// The murthi of graha id for this chart while it stays in its rasi (§26.2).
export function murthiOf(chart, engine, id, jdUt) {
  const j = ingressJd(engine, id, jdUt, chart.input.ayanamsa);
  if (j === null) return null;
  const moon = engine.siderealLon(1, j, chart.input.ayanamsa), h = rel(chart.planets[1].sign, Math.floor(moon / 30));
  return { id, ingressJd: j, moonSign: Math.floor(moon / 30), moonLon: moon, house: h, murthi: MURTHI[h] };
}

// ------------------------------------------------------------------ one graha's transit, read from every angle
// ctx: from transitContext(chart, tables).
export function transitContext(chart, tables, extra = {}) {
  const owners = tables.house_owners, L = chart.lagna.sign;
  const lordOf = (s) => owners[s];
  const owns = (id) => Array.from({ length: 12 }, (_, h) => h + 1).filter((h) => lordOf((L + h - 1) % 12) === id);
  return { chart, L, moon: chart.planets[1].sign, paaka: chart.planets[lordOf(L)].sign, janmaNak: nakOf(chart.planets[1].lon), lagnaNak: nakOf(chart.lagna.lon),
    av: chart.av || chartAshtakavarga(chart), owns, arudhas: extra.arudhas || null };
}

const W = [1, 0.3, 1, 0.7, 3, 0.7, 3, 2, 2]; // the weight of each graha in the overall tone (site's choice)
export function grahaTransit(ctx, sky, id) {
  const lon = sky.lon[id], sign = Math.floor(lon / 30), deg = lon - sign * 30, nak = nakOf(lon);
  const hMoon = rel(ctx.moon, sign), good = janmaGood(id, hMoon);
  // vedha on a good transit
  let vedha = [];
  if (id <= 6 && VEDHA[id][hMoon] !== undefined) {
    const vs = (ctx.moon + VEDHA[id][hMoon] - 1) % 12;
    vedha = sky.lon.map((l, j) => j).filter((j) => j !== id && Math.floor(sky.lon[j] / 30) === vs && !NO_VEDHA(id, j));
  }
  const aspSigns = aspectOffsets(id).map((o) => (sign + o - 1) % 12);
  const touched = [sign, ...aspSigns];
  const natal = ctx.chart.planets.filter((p) => touched.includes(p.sign)).map((p) => ({ id: p.id, how: p.sign === sign ? "over" : "aspecting" }));
  const arudhas = ctx.arudhas ? ctx.arudhas.map((s, i) => ({ n: i + 1, s })).filter((a) => touched.includes(a.s)).map((a) => ({ n: a.n, how: a.s === sign ? "in" : "aspecting" })) : [];
  const bav = id < 7 ? ctx.av.bav[id][sign] : null, sav = ctx.av.sav[sign];
  const k = kakshyaOf(deg), kl = KAKSHYA_LORDS[k], rekha = id < 7 ? ctx.av.prastara[id][kl][sign] === 1 : null;
  const count = nrel(ctx.janmaNak, nak), tara = TARAS[(count - 1) % 9], special = SPECIAL[count] || null;
  const lt = lattaOn(id, nak);
  const latta = lt === null ? [] : [lt === ctx.janmaNak && "janma", lt === ctx.lagnaNak && "lagna"].filter(Boolean);
  const nakAsp = (NAK_ASPECTS[id] || []).map((c) => (nak + c - 1) % 27).map((n) => nrel(ctx.janmaNak, n)).filter((c) => SPECIAL[c]).map((c) => SPECIAL[c][0]);
  const body = bodyPart(id, count);
  // the tone: Janma rasi result by area (gains count 1.5, losses 1; a good transit obstructed by vedha loses its
  // gains), BAV, SAV, tara, kakshya, latta
  const dom = domainsOf(id, hMoon);
  let spirit12 = null;
  if (hMoon === 12) { // the 12th: a spiritual gain only when it is visible
    spirit12 = twelfthSpirit(ctx, sky, id, sign, bav, sav);
    dom.s = spirit12.visible ? 1 : spirit12.weak ? -1 : 0;
  }
  if (good > 0 && vedha.length) for (const k in dom) if (dom[k] > 0) dom[k] = 0;
  const parts = {
    janma: Math.max(-1.5, Math.min(1.5, domainScore(dom) / 2)),
    bav: bav === null ? 0 : bav >= 6 ? 1.5 : bav >= 5 ? 1 : bav <= 1 ? -1.5 : bav <= 3 ? -1 : 0,
    sav: sav >= 35 ? 1 : sav >= 30 ? 0.5 : sav <= 20 ? -1 : sav < 25 ? -0.5 : 0,
    tara: tara[2] * 0.5,
    kakshya: rekha === null ? 0 : rekha ? 0.25 : -0.25,
    latta: -(latta.includes("janma") ? 1 : 0) - (latta.includes("lagna") ? 0.5 : 0),
  };
  const score = Object.values(parts).reduce((a, b) => a + b, 0);
  return { id, name: NAMES[id], lon, sign, deg, nak, pada: padaOf(lon), hMoon, hLagna: rel(ctx.L, sign), hPaaka: rel(ctx.paaka, sign), good, table: JANMA[id][hMoon - 1][1],
    vedha, aspSigns, aspHouses: aspSigns.map((s) => rel(ctx.L, s)), natal, arudhas, bav, sav, kakshya: k, kakshyaLord: kl, rekha, count, tara, special, latta, lattaOn: lt,
    nakAsp, body, owns: id < 7 ? ctx.owns(id) : [], parts, score, dom, spirit12 };
}

// Is a spiritual gain visible when graha id moves through the 12th from the Janma rasi (rasi `sign`)? Any of: the
// graha is Guru or Ketu (the karakas of wisdom and moksha); it has 5 or more rekhas there in its BAV; transit Guru
// joins or aspects that rasi; the rasi holds natal Guru or Ketu, or is the natal 12th or 9th house. Without any of
// these the 12th is read as a loss; when the graha is also weak there (3 rekhas or fewer, or for Rahu a rasi under
// 25 in the SAV) as a spiritual loss as well. (The site's own reading of the 12th as the house of moksha.)
export function twelfthSpirit(ctx, sky, id, sign, bav, sav) {
  const why = [], P = ctx.chart.planets, gs = Math.floor(sky.lon[4] / 30);
  if (id === 4 || id === 8) why.push(`${NAMES[id]} is a karaka of ${id === 4 ? "wisdom" : "moksha"}`);
  if (bav !== null && bav >= 5) why.push(`${bav} rekhas in its own BAV`);
  if (id !== 4 && (gs === sign || aspectOffsets(4).some((o) => (gs + o - 1) % 12 === sign))) why.push("transit Guru joins or aspects the rasi");
  [4, 8].forEach((n) => { if (P[n].sign === sign) why.push(`natal ${NAMES[n]} is in the rasi`); });
  if (sign === (ctx.L + 11) % 12) why.push("it is the natal 12th house"); if (sign === (ctx.L + 8) % 12) why.push("it is the natal 9th house");
  const weak = bav !== null ? bav <= 3 : sav < 25;
  return { visible: why.length > 0, why, weak };
}

// All nine grahas at one moment, with the dasa lords weighted up (the book: the dasa lord's transit matters most).
export function skyReading(ctx, sky, dasaLords = []) {
  const g = sky.lon.map((_, id) => grahaTransit(ctx, sky, id));
  let tot = 0, wt = 0;
  const dom = { m: 0, h: 0, r: 0, s: 0 };
  g.forEach((t) => { const w = W[t.id] * (dasaLords[0] === t.id ? 2 : dasaLords[1] === t.id ? 1.5 : 1); tot += w * t.score; wt += w;
    const q = 1 + t.parts.bav / 3 + t.parts.sav / 3; // ashtakavarga strengthens or softens what the transit brings
    for (const k in dom) dom[k] += w * t.dom[k] * (t.dom[k] > 0 ? GAIN_WEIGHT * Math.max(0.3, q) : Math.max(0.3, 2 - q)); });
  for (const k in dom) dom[k] /= wt;
  const inRekha = g.filter((t) => t.rekha === true).map((t) => t.id), noRekha = g.filter((t) => t.rekha === false).map((t) => t.id);
  return { grahas: g, score: tot / wt, inRekha, noRekha, dom };
}
// Tone cuts: the 25th and 75th percentiles of the overall score (and of each area) over the lives of the 60 reference
// charts, so that "supportive" and "testing" each describe about a quarter of all days (tools/transit_calibrate.mjs).
// CUTS-BEGIN
export const TONE_CUT = {score: [-0.515, 0.4], m: [-0.382, 0.189], h: [-0.516, -0.077], r: [-0.295, -0.003], s: [-0.05, 0.164]};
// CUTS-END
export const toneOf = (s, k = "score") => (s >= TONE_CUT[k][1] ? "good" : s <= TONE_CUT[k][0] ? "hard" : "mixed");

// ------------------------------------------------------------------ §25.4/25.5 natal divisional charts x transit rasi
export const AREA_VARGAS = [[9, "marriage and dharma", [7, 1]], [10, "career", [10, 1]], [7, "children", [5, 1]], [4, "home and property", [4, 1]],
  [24, "learning", [4, 5, 9]], [12, "parents", [9, 4]], [2, "wealth", [2, 11]]];
export function vargaTransits(chart, sky, ids = [4, 6, 7, 8]) {
  return AREA_VARGAS.map(([n, what, houses]) => {
    const av = chartAshtakavarga(chart, n), L = av.lagna;
    const items = ids.map((id) => {
      const s = Math.floor(sky.lon[id] / 30), h = rel(L, s), asp = aspectOffsets(id).map((o) => (s + o - 1) % 12);
      const natal = av.signs.slice(0, 9).map((ps, pid) => [pid, ps]).filter(([, ps]) => ps === s).map(([pid]) => pid);
      const hitHouses = houses.filter((x) => (L + x - 1) % 12 === s || asp.includes((L + x - 1) % 12));
      return { id, sign: s, house: h, natal, hitHouses, bav: id < 7 ? av.bav[id][s] : null, sav: av.sav[s] };
    });
    // tone of the area now: the seven grahas' D-n BAV and SAV in their transit rasis (as Example 108 reads the D-10)
    let pts = 0;
    for (let id = 0; id < 7; id++) {
      const s = Math.floor(sky.lon[id] / 30), b = av.bav[id][s], v = av.sav[s];
      pts += (b >= 6 ? 1.5 : b >= 5 ? 1 : b <= 1 ? -1.5 : b <= 3 ? -1 : 0) * (id === 4 || id === 6 ? 2 : 1) + (v >= 30 ? 0.5 : v < 25 ? -0.5 : 0);
    }
    return { n, what, houses, lagna: L, items, score: pts / 9 };
  });
}

// ------------------------------------------------------------------ text for one graha's transit
const HOUSE_WORD = { 1: "the self and body", 2: "wealth, family and speech", 3: "courage, siblings and efforts", 4: "home, mother, comforts and vehicles", 5: "children, intelligence and mantra",
  6: "enemies, illness and litigation", 7: "marriage and partners", 8: "obstacles, sudden events and longevity", 9: "fortune, father and dharma", 10: "career and standing",
  11: "gains and friends", 12: "expenses, losses and foreign lands" };
const A_WORD = { 1: "the image in the world", 2: "money as seen by others", 3: "initiative and courage", 4: "home and property", 5: "following and authority", 6: "enemies and health", 7: "partnerships", 8: "hardship",
  9: "fortune and teachers", 10: "career", 11: "gains", 12: "spending and the spouse (upapada)" };
export function transitText(t, ctx) {
  const out = [];
  const g = t.good > 0 ? "a good transit" : t.good < 0 ? "a hard transit" : "a mixed one (the book's tables disagree here)";
  out.push(`${ord(t.hMoon)} from the Janma rasi, ${g}: ${t.table} (${domainWords(t.dom) || "no clear gain or loss"}).`);
  if (t.spirit12) out.push(t.spirit12.visible ? `The 12th is the house of moksha, and a spiritual gain is visible here (${list(t.spirit12.why)}), so it is read as a spiritual gain besides any material cost.`
    : `The 12th is the house of moksha, but no spiritual gain is visible here, so it is read as a loss${t.spirit12.weak ? ", in spiritual life too, as the graha is weak in this rasi" : ""}.`);
  if (t.good > 0 && t.vedha.length) out.push(`But ${list(t.vedha.map((j) => NAMES[j]))} in the vedha house ${t.vedha.length > 1 ? "obstruct" : "obstructs"} it, so its good results are held back.`);
  if (t.owns.length) out.push(`In this chart it rules ${list(t.owns.map((h) => "H" + h))}, so the results touch ${list(t.owns.map((h) => HOUSE_WORD[h]))}.`);
  const asp = t.aspHouses.length ? `, aspecting ${list(t.aspHouses.map((h) => "H" + h))}` : "";
  out.push(`From the Lagna it is in H${t.hLagna} (${HOUSE_WORD[t.hLagna]})${asp}.`);
  const mal = !BENEFIC.has(t.id);
  if (mal && t.hMoon === 1) out.push("A malefic over the Janma rasi brings worries.");
  if (mal && t.hLagna === 1) out.push("A malefic over the Lagna saps vitality and puts obstacles in the way of efforts.");
  if (mal && t.hPaaka === 1) out.push("A malefic over the paaka lagna (the Lagna lord's rasi) can bring bodily complaints.");
  if (t.natal.length) out.push(`It is ${list(t.natal.map((n) => `${n.how} natal ${NAMES[n.id]}`))}, stirring what ${t.natal.length > 1 ? "they stand" : "it stands"} for.`);
  const ar = t.arudhas.filter((a) => [1, 5, 7, 9, 10, 11, 12].includes(a.n));
  if (ar.length) out.push(`It is ${list(ar.map((a) => `${a.how} A${a.n === 1 ? "L" : a.n} (${A_WORD[a.n]})`))}: ${mal ? "a malefic here hurts those matters" : "a benefic here helps those matters"}.`);
  if (t.bav !== null) out.push(`It has ${t.bav} of 8 rekhas here in its own BAV (${t.bav >= 6 ? "excellent" : t.bav >= 5 ? "good" : t.bav <= 1 ? "very poor" : t.bav <= 3 ? "poor" : "neutral"}), in a rasi with ${t.sav} in the SAV${t.sav >= 30 ? " (strong)" : t.sav < 25 ? " (weak)" : ""}.`);
  else out.push(`Its rasi has ${t.sav} in the SAV${t.sav >= 30 ? " (strong)" : t.sav < 25 ? " (weak)" : ""}.`);
  if (t.rekha !== null) out.push(`At ${t.deg.toFixed(1)}° it is in the kakshya of ${kakshyaName(t.kakshya)}, which ${t.rekha ? "gives" : "does not give"} it a rekha.`);
  out.push(`In ${NAK[t.nak]}, the ${ord(t.count)} nakshatra from the janma nakshatra: ${t.tara[0]} tara (${t.tara[1]})${t.special && t.count !== 1 ? `, and the ${t.special[0]} nakshatra (${t.special[1]}), where ${mal ? "a malefic hurts" : "a benefic helps"}` : ""}. It dwells in the ${t.body[1]} (${t.body[2]}).`);
  if (t.latta.length) out.push(`It kicks (latta) the ${list(t.latta.map((x) => x + " nakshatra"))}: some loss in what it rules in the chart.`);
  if (t.nakAsp.length) out.push(`By nakshatra aspect it reaches the ${list(t.nakAsp.map((x) => x + " nakshatra"))}.`);
  return out.join(" ");
}

// ------------------------------------------------------------------ the whole analysis for "now" and the periods
// Dasa lords (Vimsottari maha, bhukti) running at local Julian day jd.
export function dasaLordsAt(chart, jd) {
  const m = chart.dasha.mahas.find((x) => x.start <= jd && jd < x.end); if (!m) return [];
  const b = m.bhuktis.find((x) => x.start <= jd && jd < x.end);
  return [m.lord, b ? b.lord : null];
}

// The transit view for one moment: all nine grahas, murthis of the slow ones, vedhas in the Sarvatobhadra chakra,
// the areas by divisional chart, and the sodhya pinda points.
export function transitNow(chart, tables, engine, nowMs = Date.now(), extra = {}) {
  const tz = chart.input.tz, jdLocal = nowMs / 86400000 + 2440587.5 + tz / 24, jdUt = jdLocal - tz / 24;
  const ctx = transitContext(chart, tables, extra), sky = skyAt(engine, jdUt, chart.input.ayanamsa), lords = dasaLordsAt(chart, jdLocal);
  const R = skyReading(ctx, sky, lords);
  const murthis = [0, 2, 3, 4, 5, 6, 7, 8].map((id) => murthiOf(chart, engine, id, jdUt)).filter(Boolean)
    .map((m) => ({ ...m, since: engine.dateOf(m.ingressJd + tz / 24) }));
  for (const m of murthis) { const g = R.grahas[m.id]; g.murthi = m; g.score += MURTHI_ABOUT[m.murthi][2]; }
  const sbcPts = sbcNatalPoints(chart, { al: extra.arudhas ? extra.arudhas[0] : undefined });
  const sbc = sbcHits(sbcPts.points, sky.lon);
  const pinda = PINDA_MATTERS.map(([g, h, what]) => {
    const p = pindaPoint(ctx.av, g, h), sa = R.grahas[6], gu = R.grahas[4];
    return { ...p, what, shani: p.naks.includes(sa.nak) || sa.sign === p.rasi, guru: p.naks.includes(gu.nak) || gu.sign === p.rasi };
  });
  const due = dueEvents(ctx, sky, R.grahas, extra.dasas || [], sbc);
  return { date: engine.dateOf(jdLocal), lords, sky, reading: R, murthis, sbc, sbcPts, vargas: vargaTransits(chart, sky), pinda, due, ctx };
}

// Transit tone across a stretch of time (local JDs a..b), sampled every `step` days: the overall tone and that of the
// given dasa lords, with how much of the time each lord spends in good houses from the Janma rasi.
export function stretchTone(ctx, engine, a, b, lords, step = 5) {
  const tz = ctx.chart.input.tz, n = Math.max(1, Math.round((b - a) / step)), samples = [];
  for (let i = 0; i <= n; i++) {
    const jd = a + ((b - a) * i) / n, sky = skyAt(engine, jd - tz / 24, ctx.chart.input.ayanamsa);
    samples.push(skyReading(ctx, sky, lords));
  }
  const mean = (f) => samples.reduce((s, x) => s + f(x), 0) / samples.length;
  const lordInfo = lords.filter((l) => l !== null && l !== undefined).map((id) => {
    const gs = samples.map((s) => s.grahas[id]);
    const signs = [...new Set(gs.map((g) => g.sign))];
    return { id, score: mean((s) => s.grahas[id].score), goodShare: gs.filter((g) => g.good > 0 && !g.vedha.length).length / gs.length,
      vedhaShare: gs.filter((g) => g.good > 0 && g.vedha.length).length / gs.length, badTara: gs.filter((g) => g.tara[2] < 0).length / gs.length,
      signs, houses: signs.map((s) => rel(ctx.moon, s)), bav: gs.map((g) => g.bav), latta: gs.some((g) => g.latta.includes("janma")) };
  });
  const dom = Object.fromEntries(["m", "h", "r", "s"].map((k) => [k, mean((s) => s.dom[k])]));
  return { score: mean((s) => s.score), dom, lordInfo, samples: samples.length };
}

// The changes that may be due across a stretch (local JDs a..b), sampled every `step` days; dasasAt(jd) gives the
// dasa set (rasidasas.js dasaSetAt). Each event once, with the dates it holds and its best level.
export function stretchDues(ctx, engine, a, b, dasasAt, step = 15) {
  const tz = ctx.chart.input.tz, n = Math.max(1, Math.round((b - a) / step)), seen = new Map(), rank = { "transit only": 0, possible: 1, likely: 2 };
  for (let i = 0; i <= n; i++) {
    const jd = a + ((b - a) * i) / n, sky = skyAt(engine, jd - tz / 24, ctx.chart.input.ayanamsa), ds = dasasAt(jd);
    const lords = ds.filter((d) => /^Vimsottari/.test(d.sys)).map((d) => d.id);
    const R = skyReading(ctx, sky, lords);
    for (const e of dueEvents(ctx, sky, R.grahas, ds)) {
      const k = e.key + "|" + e.what, x = seen.get(k);
      if (!x) seen.set(k, { ...e, from: jd, to: jd });
      else { x.to = jd; if (rank[e.level] > rank[x.level]) { x.level = e.level; x.support = e.support; x.hits = e.hits; x.n = e.n; } }
    }
  }
  return [...seen.values()].map((e) => ({ ...e, from_date: engine.dateOf(e.from), to_date: engine.dateOf(e.to) }));
}

// A short paragraph on the transits during a bhukti.
export function stretchText(st) {
  const parts = st.lordInfo.map((l, i) => {
    const role = i === 0 ? "The dasa lord" : "The bhukti lord", nm = NAMES[l.id];
    const where = list(l.houses.map((h) => ord(h)));
    const share = l.goodShare >= 0.7 ? "mostly in houses good for it" : l.goodShare <= 0.2 ? (l.vedhaShare > 0.3 ? "in good houses but obstructed by vedha" : "mostly in houses hard for it") : "partly in good houses";
    const bavs = l.bav.filter((x) => x !== null), bavAvg = bavs.length ? bavs.reduce((a, b) => a + b, 0) / bavs.length : null;
    const bw = bavAvg === null ? "" : bavAvg >= 5 ? ", with good ashtakavarga support" : bavAvg <= 3 ? ", with weak ashtakavarga support" : "";
    return `${role} ${nm} moves through the ${where} from the Janma rasi, ${share}${bw}${l.badTara >= 0.5 ? ", much of the time in bad taras" : ""}${l.latta ? ", and kicks (latta) the janma nakshatra for a while" : ""}.`;
  });
  return parts.join(" ");
}

// ------------------------------------------------------------------ changes that may be due
// The book (§25.3, §26.4-26.7): a graha occupying or aspecting a rasi in transit stirs the houses and grahas held there
// in the birth chart; benefics bring the good side, malefics the hard side; special nakshatras and latta point to the
// kind of event. A change is offered only as "possible", and as "likely" when the dasas also bring up those houses:
// every dasa calculation of the site is checked (dasas: from rasidasas.js dasaSetAt). The rules below and the counts
// that make an event "due" are the site's own reading of those principles.
const MAL = (id) => !BENEFIC.has(id);
export function dueEvents(ctx, sky, grahas, dasas = [], sbc = null) {
  const C = ctx.chart, L = ctx.L, P = C.planets, owners = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
  const hs = (h) => (L + h - 1) % 12, lord = (h) => owners[hs(h)], lordSign = (h) => P[lord(h)].sign;
  const sgn = (id) => Math.floor(sky.lon[id] / 30);
  const on = (id, r) => sgn(id) === r || aspectOffsets(id).some((o) => (sgn(id) + o - 1) % 12 === r);
  const AR = ctx.arudhas || [];
  const g = grahas, jn = ctx.janmaNak;
  const nakCount = (id) => nrel(jn, nakOf(sky.lon[id]));
  const out = [], age = (sky.jdUt - (C.jd - C.input.tz / 24)) / 365.25, adult = age >= 16;
  const CH = C.chara || [];
  // Karakas of each matter: natural ones and the chara karaka (index into C.chara: 1 AmK, 5 PK, 7 DK).
  const KAR = { marriage: [5, CH[7]], child: [4, CH[5]], "career+": [0, 3, CH[1]], "career-": [0, 3, CH[1]], home: [1, 2], away: [7],
    health: [0, owners[L]], father: [0], spirit: [8, 4], money: [4], enemies: [2, 6] };
  const add = (key, what, area, kind, houses, hits) => {
    if (!hits.length) return;
    // A dasa supports the change when it brings up its houses: a graha dasa whose lord rules or sits in them or is a
    // karaka of the matter; a rasi dasa of that house, or of the rasi holding the house's lord or a karaka.
    const kar = (KAR[key] || []).filter((x) => x !== undefined && x !== null);
    const keyRasis = new Set([...houses.map(hs), ...houses.map(lordSign), ...kar.map((id) => P[id].sign)]);
    const sup = dasas.filter((d) => d.houses.some((h) => houses.includes(h)) || (d.id !== undefined && kar.includes(d.id)) || (d.rasi !== undefined && !d.health && keyRasis.has(d.rasi)));
    const health = dasas.filter((d) => d.health);
    const n = new Set(sup.map((d) => d.sys.replace(/ (antar)?dasa$| antardasa$/, ""))).size, vim = sup.some((d) => /^Vimsottari/.test(d.sys));
    // "likely" needs the Vimsottari dasa or antardasa lord among them and three systems in all; "possible" two systems
    // or Vimsottari alone; otherwise the transit alone points to it.
    const level = vim && n >= 3 ? "likely" : n >= 2 || vim ? "possible" : "transit only";
    out.push({ key, what, area, kind, houses, hits, support: sup.map((d) => d.what), level, n, health: health.map((d) => d.what) });
  };
  // marriage or a partnership: Guru and Shani both on the 7th house or its lord (the "double transit"), or Guru on
  // them while the 7th lord or Shukra itself stands in H7, the Lagna or the 7th lord's natal rasi (Example 104).
  { const h = []; const sk = P[5].sign, ul = AR[11], seven = [hs(7), lordSign(7)];
    if (on(4, hs(7))) h.push("Guru on natal H7"); if (on(4, lordSign(7))) h.push(`Guru on the 7th lord ${NAMES[lord(7)]}`);
    if (on(4, sk)) h.push("Guru on natal Shukra"); if (ul !== undefined && on(4, ul)) h.push("Guru on the upapada");
    const guru = h.length > 0;
    const shani = seven.some((r) => on(6, r)) ? "Shani also on H7 or its lord (double transit)" : null;
    const l7 = lord(7) !== 4 && lord(7) !== 6 && [hs(7), L, lordSign(7)].includes(sgn(lord(7))) ? `the 7th lord ${NAMES[lord(7)]} in H7, the Lagna or its natal rasi` : null;
    const sh = sgn(5) === hs(7) || sgn(5) === lordSign(7) ? "Shukra in H7 or with the 7th lord's natal rasi" : null;
    [shani, l7, sh].filter(Boolean).forEach((x) => h.push(x));
    if (adult && age < 50 && guru && (shani || l7 || sh)) add("marriage", "marriage, a partnership or a new relationship", "r", "gain", [7], h); }
  // a child
  { const h = [];
    if (on(4, hs(5))) h.push("Guru on natal H5"); if (on(4, lordSign(5))) h.push(`Guru on the 5th lord ${NAMES[lord(5)]}`);
    if (lord(5) !== 4 && (on(lord(5), hs(5)) || sgn(lord(5)) === L)) h.push(`the 5th lord ${NAMES[lord(5)]} on H5 or the Lagna`);
    if (on(4, P[4].sign)) h.push("Guru on its own natal place");
    if (adult && h.some((x) => x.startsWith("Guru")) && h.some((x) => x.startsWith("the 5th lord"))) add("child", "the birth of a child, or joy through children", "r", "gain", [5], h); }
  // rise at work
  { const h = []; const a10 = AR[9];
    if (on(4, hs(10))) h.push("Guru on natal H10"); if (on(4, lordSign(10))) h.push(`Guru on the 10th lord ${NAMES[lord(10)]}`);
    if (a10 !== undefined && on(4, a10)) h.push("Guru on A10");
    if (g[4].special && g[4].special[0] === "Karma") h.push("Guru in the karma nakshatra");
    if (lord(10) !== 4 && (on(lord(10), hs(10)) || sgn(lord(10)) === L)) h.push(`the 10th lord ${NAMES[lord(10)]} on H10 or the Lagna`);
    if ((g[4].bav ?? 0) >= 5) h.push(`Guru with ${g[4].bav} rekhas where it moves`);
    if (adult && h.length >= 3) add("career+", "a rise, recognition or a good opening at work", "m", "gain", [10], h); }
  // change or strain at work
  { const h = []; const a10 = AR[9];
    for (const id of [6, 7]) { if (on(id, hs(10)) && sgn(id) === hs(10)) h.push(`${NAMES[id]} over natal H10`); if (a10 !== undefined && sgn(id) === a10) h.push(`${NAMES[id]} over A10`);
      if (g[id].special && g[id].special[0] === "Karma") h.push(`${NAMES[id]} in the karma nakshatra`); }
    if (adult) add("career-", "a change of work, or pressure and setbacks at work", "m", "change", [10], h); }
  // home
  { const h = [];
    if (g[6].hMoon === 4) h.push("Shani 4th from the Janma rasi (kantaka)");
    for (const id of [6, 7, 8]) if (sgn(id) === hs(4)) h.push(`${NAMES[id]} over natal H4`);
    add("home", "a change of residence, or strain at home", "r", "change", [4], h); }
  // living away
  { const h = [];
    for (const id of [2, 6, 7, 8]) if (g[id].special && g[id].special[0] === "Desa") h.push(`${NAMES[id]} in the desa nakshatra`);
    for (const id of [6, 7, 8]) if (g[id].hLagna === 12 || g[id].hMoon === 12) h.push(`${NAMES[id]} in the 12th from the ${g[id].hLagna === 12 ? "Lagna" : "Janma rasi"}`);
    if (h.length >= 2 || h.some((x) => /desa/.test(x))) add("away", "a move away: abroad, to another region, or out of one's usual world", "m", "change", [12, 9], h); }
  // health and danger
  { const h = [];
    if (g[6].hMoon === 8) h.push("Shani 8th from the Janma rasi (ashtama Shani)");
    if (g[6].hMoon === 1) h.push("Shani over the Janma rasi (the peak of Sade Sati)");
    for (const t of g) if (t.latta.length && (MAL(t.id) || t.owns.some((x) => [6, 8].includes(x)))) h.push(`${t.name} kicks the ${t.latta.join(" and ")} nakshatra`);
    for (const id of [0, 2, 6, 7, 8]) { const c = nakCount(id); if (c === 7 || c === 22) h.push(`${NAMES[id]} in the ${c === 7 ? "naidhana" : "vainaasika"} nakshatra`); }
    if (sbc) for (const p of sbc) if (/janma nakshatra|Naidhana|Vainaasika/.test(p.label) && p.mal.length >= 2) h.push(`${p.label.split(" (")[0]} under the vedha of ${p.mal.length} malefics in the Sarvatobhadra chakra`);
    const ayur = dasas.some((d) => d.health);
    if (h.length >= 2) add("health", h.length >= 4 && ayur ? "a serious strain on health, even a danger to life: the longevity dasas also mark this time for care"
      : h.length >= 4 ? "a strain on health and vitality (the transits are severe, but no longevity dasa marks this time)" : "a strain on health and vitality; worries", "h", "loss", [1, 8], h); }
  // father and parents
  { const h = [];
    if (on(6, P[0].sign) && sgn(6) === P[0].sign) h.push("Shani over natal Surya");
    if (sgn(6) === hs(9) || sgn(6) === lordSign(9)) h.push("Shani over H9 or its lord");
    if (sgn(7) === hs(9) || sgn(8) === hs(9)) h.push("a node over H9");
    if (h.length >= 2) add("father", "a hard time for the father or a parent", "r", "loss", [9], h); }
  // inner life
  { const h = [];
    for (const id of [4, 6, 8]) if (g[id].hMoon === 12 || g[id].hLagna === 12) h.push(`${NAMES[id]} in the 12th from the ${g[id].hMoon === 12 ? "Janma rasi" : "Lagna"}`);
    if (sgn(4) === hs(9) || sgn(4) === hs(12) || sgn(4) === hs(5)) h.push("Guru over H5, H9 or H12");
    if (sgn(8) === L || g[8].hMoon === 1) h.push("Ketu over the Lagna or Janma rasi");
    if (h.length >= 2) add("spirit", "a turn inwards: retreat, study, spiritual practice or a teacher", "s", "gain", [12, 9], h); }
  // money
  { const h = [];
    if ([2, 11].includes(g[4].hMoon) && (g[4].bav ?? 0) >= 5) h.push(`Guru ${ord(g[4].hMoon)} from the Janma rasi with ${g[4].bav} rekhas`);
    if (on(4, hs(11)) || on(4, hs(2))) h.push("Guru on natal H2 or H11");
    if (g[6].hMoon === 11 || g[6].hMoon === 3) h.push(`Shani ${ord(g[6].hMoon)} from the Janma rasi`);
    if (h.length >= 2) add("money", "gains and better finances", "m", "gain", [2, 11], h); }
  // litigation and enemies: the 6th lord kicking the janma or lagna nakshatra (§26.7)
  { const l6 = lord(6), h = g[l6].latta.length ? [`the 6th lord ${NAMES[l6]} kicks the ${g[l6].latta.join(" and ")} nakshatra`] : [];
    add("enemies", "trouble from enemies, litigation or illness", "r", "loss", [6], h); }
  return out;
}
