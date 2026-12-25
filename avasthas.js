// Avasthas (states) of the grahas after P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 15, in our
// own words. The book reads a graha's results through its state, as one factor among many (not to be overrated):
//   §15.4.1 age (Table 35): in an odd rasi 0–6° child (Saisava, a quarter of its results), 6–12° adolescent (Kumaara,
//           half), 12–18° youth (Yuva, full), 18–24° old (Vriddha, some), 24–30° dead (Mrita, none); in an even rasi the
//           other way round;
//   §15.4.2 alertness: awake (Jaagrita, full results) when exalted or in its own rasi; dreaming (Swapna, medium) in a
//           friend's or neutral's rasi; asleep (Sushupta, very little) in an enemy's rasi or debilitated;
//   §15.4.3 mood: by the rasi — Deepta (blazing, exalted), Swastha (at ease, own rasi), Mudita (delighted, a great
//           friend's rasi), Saanta (calm, a friend's), Deena (humbled, a neutral's), Dukhita (distressed, an enemy's);
//           and Vikala (crippled, joined by malefics), Khala (wicked, in a malefic's rasi), Kopita (angry, close to
//           Surya). Six more: Lajjita (ashamed: in H5 with Surya, Mangal, Shani, Rahu or Ketu), Garvita (proud: exalted
//           or in moolatrikona), Kshudhita (starved: in an enemy's rasi, or joined or aspected by enemies, or joined by
//           Shani), Trishita (thirsty: in a watery rasi, aspected by an enemy and by no benefic), Mudita (delighted: in a
//           friend's rasi, joined or aspected by friends and joined by Guru), Kshobhita (agitated: joined by Surya and
//           aspected by malefics or enemies). Starved or agitated grahas harm the bhava they sit in; an ashamed graha in
//           H5 brings sorrow through children; an agitated graha in H7 can mean the loss of the spouse;
//   §15.4.4 activity (Sayanaadi, the most important): index = (C × P × A + M + G + L) mod 12 (0 counts as 12), with C
//           the graha's nakshatra (1–27), P the graha's number (Surya 1 .. Shani 7), A its navamsa within the rasi
//           (1–9), M Chandra's nakshatra, G the ghati running at birth counted from sunrise (24 minutes each) and L the
//           Lagna rasi (1–12). Table 36 names the twelve states. Parasara's special results (special() below) are
//           used. How strongly the activity shows: ((index² + N) mod 12 + K) mod 3, with N the number (1–5, Table 37)
//           of the first sound of the person's name and K 5 for Surya and Guru, 2 for Chandra and Mangal, 3 for Budha,
//           Shukra and Shani; 1 is drishti (medium results), 2 cheshta (full), 0 vicheshta (little). The verdicts scale
//           a special result by it (full, 0.6, 0.25); with no name they take it in full.
// The book gives the numbers P only for Surya..Shani, so Rahu and Ketu have no activity state here; the age, alertness
// and mood are given for Surya..Shani only, as the book's rules speak of rasi dignity and friendship.
// G for a birth before sunrise is counted from the previous sunrise, taken as 24 hours before the day's sunrise.
import { relations } from "./pvr.js?v=53";

export const PVR15 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 15";
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const WATERY = [3, 7, 11];
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

export const AGE = [["Saisava", "a child", 0.25], ["Kumaara", "an adolescent", 0.5], ["Yuva", "a youth", 1], ["Vriddha", "old", 0.5], ["Mrita", "dead", 0]];
export const ALERT = { Jaagrita: "awake: gives its results fully", Swapna: "dreaming: gives medium results", Sushupta: "asleep: gives very little" };
export const MOODS = {
  Deepta: "blazing (exalted)", Swastha: "at ease (own rasi)", Mudita: "delighted", Saanta: "calm (a friend's rasi)",
  Deena: "humbled (a neutral's rasi)", Dukhita: "distressed (an enemy's rasi)", Vikala: "crippled (joined by malefics)",
  Khala: "wicked (in a malefic's rasi)", Kopita: "angry (close to Surya)", Lajjita: "ashamed (in H5 with a malefic)",
  Garvita: "proud (exalted or in moolatrikona)", Kshudhita: "starved", Trishita: "thirsty", Kshobhita: "agitated",
};
// Table 36, the twelve activity states, with the meaning of each name.
export const SAYANAADI = ["Sayana (lying down)", "Upavesana (sitting)", "Netrapaani (hand over the eyes)", "Prakaasana (shining)",
  "Gamana (going)", "Aagamana (coming back)", "Sabhaa (in the assembly)", "Aagama (arriving)", "Bhojana (eating)",
  "Nrityalipsaa (longing to dance)", "Kautuka (eager, curious)", "Nidraa (asleep)"];
const sname = (i) => SAYANAADI[i - 1].split(" ")[0];

// Table 37: the number of each first sound of a name, with the sounds in Roman letters.
export const SOUNDS = [null, "a, aa, k, chh, ḍ (retroflex d), dh (dental), bh, v, w", "i, ee, kh, j, z, ḍh (retroflex dh), n, m, sh (palatal, as in Shiva)",
  "u, oo, g, jh, t (dental), p, y, ṣh (retroflex sh)", "e, ai, gh, ṭ (retroflex t), th (dental), ph, f, r, s (dental)",
  "o, au, ch, ṭh (retroflex th), d (dental), b, l, h"];
// A guess at the Table 37 number from a name in Roman letters: { num, sound, sure }. Indian names in Roman letters
// mostly write t, d, th, dh and sh for the dental (or palatal) sounds, so those are taken; sure is false for them.
const ROMAN = [["chh", 1], ["aa", 1], ["ee", 2], ["oo", 3], ["ai", 4], ["au", 5], ["kh", 2], ["gh", 4], ["ch", 5], ["jh", 3],
  ["th", 4, 0], ["dh", 1, 0], ["bh", 1], ["ph", 4], ["sh", 2, 0], ["a", 1], ["i", 2], ["u", 3], ["e", 4], ["o", 5], ["k", 1], ["q", 1],
  ["c", 1], ["x", 1], ["v", 1], ["w", 1], ["j", 2], ["z", 2], ["n", 2], ["m", 2], ["g", 3], ["t", 3, 0], ["p", 3], ["y", 3], ["r", 4],
  ["s", 4], ["f", 4], ["d", 5, 0], ["b", 5], ["l", 5], ["h", 5]];
export function nameSound(name) {
  const w = String(name || "").toLowerCase().replace(/[^a-z]/g, " ").trim().split(/\s+/)[0] || "";
  const hit = ROMAN.find(([k]) => w.startsWith(k));
  return hit ? { num: hit[1], sound: hit[0], sure: hit[2] !== 0 } : null;
}
// How strongly the activity state shows: "Drishti" | "Cheshta" | "Vicheshta".
const K = [5, 2, 2, 3, 5, 3, 3];
export const CHESHTA = { Cheshta: ["in full", 1], Drishti: ["in a medium way", 0.6], Vicheshta: ["only a little", 0.25] };
export const cheshta = (index, num, id) => ["Vicheshta", "Drishti", "Cheshta"][(((index * index + num) % 12) + K[id]) % 3];

// The age state (Table 35) of a graha at deg in rasi sign: index 0..4 into AGE.
export function ageState(sign, deg) {
  const k = Math.min(4, Math.floor(deg / 6));
  return sign % 2 === 0 ? k : 4 - k; // Mesha (index 0) is an odd rasi
}

// The ghati running at birth (1 = the first 24 minutes after sunrise).
export const ghatiAtBirth = (mins) => Math.floor((mins < 0 ? mins + 1440 : mins) / 24) + 1;

// The Sayanaadi index (1..12) of graha id (0..6).
export function sayanaadiIndex(chart, id) {
  const p = chart.planets[id], nak = (lon) => Math.floor(lon / (360 / 27)) + 1;
  const C = nak(p.lon), P = id + 1, A = Math.floor(p.deg / (30 / 9)) + 1, M = nak(chart.planets[1].lon);
  const G = ghatiAtBirth(chart.sunrise_mins), L = chart.lagna.sign + 1;
  return (C * P * A + M + G + L) % 12 || 12;
}

// The Table 37 number of the chart: chart.input.sound (1..5) when chosen, else a guess from chart.input.name, else null.
export const chartSound = (chart) => Number(chart.input?.sound) || nameSound(chart.input?.name)?.num || null;

// Every avastha of Surya..Shani. Returns [{ id, name, age, ageWord, share, alert, moods: [keys], sayana, strength, … }].
export function avasthas(chart, tables) {
  const sound = chartSound(chart);
  const S = tables.house_strengths_of_planets, codes = tables.strength_codes, nat = tables.planet_relations, owners = tables.house_owners;
  const P = chart.planets, comp = relations(P.map((p) => p.sign), nat).comp;
  const mal = new Set((chart.found?.malefics || [0, 2, 6, 7, 8]).filter((x) => typeof x === "number"));
  const ben = new Set((chart.found?.benefics || [4, 5]).filter((x) => typeof x === "number"));
  const aspectedBy = (id) => P.filter((o) => o.id !== id && o.sign !== P[id].sign && o.aspects.some((a) => a.sign === P[id].sign)).map((o) => o.id);
  const withIt = (id) => P.filter((o) => o.id !== id && o.sign === P[id].sign).map((o) => o.id);
  const combust = (id) => !!chart.combustRetro?.some((c) => c.id === id && c.combust);
  return P.slice(0, 7).map((p) => {
    const id = p.id, d = S[id][p.sign], lord = owners[p.sign], w = withIt(id), a = aspectedBy(id);
    const isEnemy = (o) => nat[id][o] === 1, isFriend = (o) => nat[id][o] === 3;
    const age = ageState(p.sign, p.deg);
    const alert = d === codes.exalted || d === codes.owner ? "Jaagrita" : d === codes.debilitated || d === codes.enemy ? "Sushupta" : "Swapna";
    const m = [];
    // The mood from the rasi: by the compound relationship (natural and temporary) with the rasi lord.
    if (d === codes.exalted) m.push("Deepta");
    else if (d === codes.owner || lord === id) m.push("Swastha");
    else if (d === codes.debilitated) m.push("Dukhita");
    else { const c = comp[id][lord]; m.push(c === 4 ? "Mudita" : c === 3 ? "Saanta" : c === 2 ? "Deena" : "Dukhita"); }
    if (w.some((o) => mal.has(o))) m.push("Vikala");
    if (lord !== id && mal.has(lord)) m.push("Khala");
    if (id !== 0 && combust(id)) m.push("Kopita");
    if (p.house === 5 && w.some((o) => [0, 2, 6, 7, 8].includes(o))) m.push("Lajjita");
    if (d === codes.exalted || p.moolatrikona_sign) m.push("Garvita");
    if (d === codes.enemy || w.some(isEnemy) || a.some(isEnemy) || (id !== 6 && w.includes(6))) m.push("Kshudhita");
    if (WATERY.includes(p.sign) && a.some(isEnemy) && !a.some((o) => ben.has(o))) m.push("Trishita");
    if (d === codes.friend && (w.some(isFriend) || a.some(isFriend)) && id !== 4 && w.includes(4) && !m.includes("Mudita")) m.push("Mudita");
    if (id !== 0 && w.includes(0) && a.some((o) => mal.has(o) || isEnemy(o))) m.push("Kshobhita");
    const sayana = chart.sunrise_mins == null ? null : sayanaadiIndex(chart, id);
    const strength = sayana && sound ? cheshta(sayana, sound, id) : null;
    return { id, name: NAMES[id], house: p.house, sign: p.sign, age, ageWord: AGE[age][0], share: AGE[age][2], alert, moods: m, sayana, strength,
      benefic: ben.has(id), malefic: mal.has(id), withIt: w, aspectedBy: a, dignity: d };
  });
}

// Parasara's special results of the activity states (§15.4.4), for one graha: [{ topic, score, text }].
// topic: the area the result speaks of; the verdicts weigh it when that area's main bhava is the graha's bhava.
function special(x, chart, codes, mal) {
  const out = [], s = x.sayana, h = x.house, nm = x.name, st = s && sname(s);
  if (!s) return out;
  // The strength of the activity (cheshta, drishti, vicheshta) scales the result, when the name's sound is known.
  const put = (f) => { if (x.strength) { const [w, k] = CHESHTA[x.strength]; f.score = Math.round(f.score * k * 100) / 100; f.text += ` (${x.strength}: it shows ${w})`; } out.push(f); };
  const own = x.dignity === codes.exalted || x.dignity === codes.owner;
  if (x.benefic && s === 1) put({ house: h, score: 0.25, text: `${nm}, a benefic, is in Sayana avastha in H${h}: the matters of H${h} benefit` });
  if (x.malefic && s === 12 && h === 7 && !chart.planets.some((o) => o.id !== x.id && mal.has(o.id) && (o.house === 7 || o.aspects.some((a) => a.house === 7))))
    put({ house: 7, score: 0.25, text: `${nm}, a malefic, is in Nidraa avastha in H7 with no other malefic joining or aspecting H7: auspicious for marriage` });
  if (x.malefic && s === 9) put({ house: h, score: -0.4, text: `${nm}, a malefic, is in Bhojana avastha in H${h}: the matters of H${h} are destroyed` });
  if (x.malefic && h === 5 && (s === 1 || s === 12)) put({ house: 5, score: 0.25, text: `${nm}, a malefic, is in ${st} avastha in H5: auspicious` });
  if (x.malefic && h === 8 && (s === 1 || s === 12)) put({ house: 8, health: true, score: -0.3, text: `${nm}, a malefic, is in ${st} avastha in H8: danger of death through the wrath of rulers or the state` });
  if (x.malefic && h === 10 && (s === 9 || s === 1)) put({ house: 10, score: -0.3, text: `${nm}, a malefic, is in ${st} avastha in H10: miseries in work and standing` });
  if ((x.benefic || own) && [1, 5, 7, 10].includes(h) && [4, 10, 11].includes(s))
    put({ house: 10, raja: true, score: 0.3, text: `${nm}, ${x.benefic ? "a benefic" : "in its own or exaltation rasi"}, is in ${st} avastha in H${h}: a Raja yoga${x.id === 1 && h === 10 && (s === 4 || s === 11) ? " (the book names Chandra in H10 in this state specially)" : ""}` });
  return out;
}

// All readings and verdict factors from the avasthas.
// Returns { list (the avasthas), items (for Predictions by topic), factors: (topic, mainHouse, lordId) => [{ score, text }] }.
const HOUSE_TOPIC = { 1: "Personality", 2: "Wealth", 3: "Siblings", 4: "Housing", 5: "Children", 6: "Enemies", 7: "Marriage", 8: "Health",
  9: "Other", 10: "Career", 11: "Wealth", 12: "Travel" };
export function avasthaReadings(chart, tables) {
  const A = avasthas(chart, tables), codes = tables.strength_codes, items = [], spec = [];
  const mal = new Set((chart.found?.malefics || [0, 2, 6, 7, 8]).filter((x) => typeof x === "number"));
  const src = `Avasthas (${PVR15.replace("Vedic Astrology: An Integrated Approach, ", "")})`;
  const add = (topic, text) => items.push({ text: text.endsWith(".") ? text : text + ".", source: src, topic, fallback: topic });
  for (const x of A) {
    const bits = [`${AGE[x.age][0]} (${AGE[x.age][1]}, ${x.share === 1 ? "full results" : x.share ? (x.share === 0.25 ? "a quarter of its results" : x.age === 3 ? "some of its results" : "half its results") : "no results"} by age)`,
      `${x.alert} (${ALERT[x.alert].split(":")[0]})`, ...x.moods.map((k) => `${k} (${MOODS[k].split(" (")[0]})`)];
    const harm = ["Kshudhita", "Kshobhita"].filter((k) => x.moods.includes(k));
    add(HOUSE_TOPIC[x.house], `${x.name} in H${x.house} is ${list(bits)}${x.sayana ? `; its activity is ${SAYANAADI[x.sayana - 1]}${x.strength ? `, shown ${CHESHTA[x.strength][0]} (${x.strength})` : ""}` : ""}${harm.length ? `. Being ${list(harm.map((k) => MOODS[k]))}, it harms the matters of H${x.house}` : ""}`);
    if (x.moods.includes("Lajjita")) add("Children", `${x.name} is Lajjita (ashamed) in H5: sorrow or losses through children`);
    if (x.moods.includes("Kshobhita") && x.house === 7) add("Marriage", `${x.name} is Kshobhita (agitated) in H7: this can mean the loss of the spouse`);
    for (const f of special(x, chart, codes, mal)) { spec.push(f); add(f.raja ? "Career" : f.health ? "Health" : HOUSE_TOPIC[f.house], f.text); }
  }
  // Verdict factors for a topic whose main bhava is `main` and whose lord is `lord`.
  const factors = (topic, main, lord) => {
    const out = [];
    for (const f of spec) {
      if (f.raja ? ["Career", "Business"].includes(topic) : f.health ? topic === "Health" : f.house === main) out.push({ score: f.score, text: `D1: ${f.text} (PVR ch. 15).` });
    }
    for (const x of A.filter((y) => y.house === main)) {
      const bad = ["Kshudhita", "Kshobhita"].filter((k) => x.moods.includes(k));
      if (bad.length) out.push({ score: -0.15, text: `D1: ${x.name} in H${main} is ${list(bad.map((k) => k + " (" + MOODS[k] + ")"))}, which harms this bhava (PVR ch. 15).` });
    }
    if (topic === "Children") A.filter((x) => x.moods.includes("Lajjita")).forEach((x) => out.push({ score: -0.3, text: `D1: ${x.name} is Lajjita (ashamed) in H5: sorrow through children (PVR ch. 15).` }));
    if (topic === "Marriage") A.filter((x) => x.house === 7 && x.moods.includes("Kshobhita")).forEach((x) => out.push({ score: -0.3, text: `D1: ${x.name} is Kshobhita (agitated) in H7: danger to the spouse (PVR ch. 15).` }));
    const l = A[lord];
    if (l && (l.age === 2 || l.age === 4)) out.push({ score: l.age === 2 ? 0.1 : -0.1, text: `D1: the lord ${l.name} is ${l.age === 2 ? "Yuva (a youth) and gives its results fully" : "Mrita (dead by age) and gives little"} (PVR ch. 15).` });
    return out;
  };
  return { list: A, items, factors };
}
