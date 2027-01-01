// A weighed verdict, and remedies, for each topic of "Life areas".
// The classical texts give each factor's result as if it stood alone ("Ketu in H7: an unhappy marriage",
// "the 7th lord in H5: a devoted wife"), so the gathered sentences contradict each other. Each topic therefore
// opens with one verdict, and every sentence whose tone goes against it is marked as outweighed.
//
// The verdict:
//  - topics with an area reading (vargaread.js) take its synthesis: the rasi chart plus the divisional chart,
//    lords, karakas, occupants and aspects (Marriage D9, Career and Business D10, Wealth D2, Children D7,
//    Education D24, Housing D4, Vehicles D16, Parents D12, Siblings D3, Other = spiritual life D20, Health D6/D30);
//  - Personality and Appearance (H1), Enemies (H6) and Travel (H3, H9, H12) are scored here from the rasi chart:
//    each bhava's lord (its strength score from conditions.js; for a dusthana the sign is turned round, as a weak
//    lord of the 6th, 8th or 12th is good) and the grahas in the bhava (benefic +0.5, malefic -0.5, but +0.5 in
//    the 3rd, 6th and 11th) and, at half that, the grahas aspecting it, averaged over the bhavas.
// Every topic also weighs the functional analysis of P.V.R. Narasimha Rao, ch. 13 (functional.js): the yogakaraka, the
// functional nature of the grahas in the main bhava, the yogadas and the baadhaka of the main bhava (details below).
// And the avasthas (states) of the grahas of ch. 15 (avasthas.js).
// The same five bands as the area readings: favourable (2.5 and up), favourable with minor setbacks (0.75),
// mixed, difficult (-0.75 and below), very difficult (-2.5 and below).
//
// Remedies follow P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 34, in our own words:
//  - commonsense precautions in the periods when trouble is due;
//  - gemstones (Table 77, with the metal) only for functional benefics, never for functional malefics, and never
//    the gem of a maraka (lord of the 2nd or 7th) while a maraka's dasa runs; first worn on the graha's weekday;
//  - good deeds in the graha's field, and its grain given away on its weekday;
//  - fasting on the graha's weekday;
//  - worship of the lord of the Lagna of the divisional chart for that area of life.
// The prayers are the traditional Navagraha stotra (one shloka per graha). Functional nature is PVR's Table 30
// (ch. 13, functional.js), with Chandra by paksha where the table leaves her out; Rahu and Ketu, not in the table,
// are treated as functional malefics here.
import { vargaSign } from "./vargas.js?v=80";
import { KARAKAS } from "./karakas.js?v=80";
import { BHAVA_KARAKA } from "./conditions.js?v=80";
import { arudhaReadings, bhavaArudhas } from "./arudhas.js?v=80";
import { argalaReadings } from "./argala.js?v=80";
import { signOwner } from "./yogas.js?v=80";
import { yogaEffects } from "./readings.js?v=80";
import { advancedRajaYogas } from "./rajayogas.js?v=80";
import { functionalNature, functionalAnalysis, baadhaka } from "./functional.js?v=80";
import { avasthaReadings } from "./avasthas.js?v=80";
import { groupLeader } from "./shadbala.js?v=80";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const DUSTHANA = [6, 8, 12];
const list = (a, w = "and") => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${w} ` + a[a.length - 1]);
const fmt = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(Math.round(x * 100) / 100);
const ASPECTS = { 2: [4, 7, 8], 4: [5, 7, 9], 6: [3, 7, 10] };
const placeScore = (h) => ([1, 4, 7, 10, 5, 9].includes(h) ? 1 : [2, 11].includes(h) ? 0.5 : DUSTHANA.includes(h) ? -1 : 0);
const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");

export const PVR34 = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 34";

// Per graha: weekday, gemstone and metal (PVR Table 77), good deed and grain (PVR §34.3, our words), and the
// Navagraha stotra shloka. Ketu's grain and the weekdays of Rahu and Ketu are common practice (not in the book).
export const REMEDY = [
  { day: "Sunday", gem: "ruby", metal: "gold", deed: "visit a temple, give to a temple or help to run one", grain: "wheat",
    shloka: "Japakusuma sankasham kashyapeyam mahadyutim, tamorim sarvapapaghnam pranatosmi divakaram" },
  { day: "Monday", gem: "white pearl", metal: "gold", deed: "give to a school of music, or help a woman in need", grain: "rice",
    shloka: "Dadhi shankha tusharabham kshirodarnava sambhavam, namami shashinam somam shambhor mukuta bhushanam" },
  { day: "Tuesday", gem: "red coral", metal: "copper", deed: "take regular physical exercise, or give to a school gym", grain: "toor dal",
    shloka: "Dharani garbha sambhutam vidyut kanti samaprabham, kumaram shakti hastam cha mangalam pranamamyaham" },
  { day: "Wednesday", gem: "emerald", metal: "silver or platinum", deed: "give to a society of scholars, or seek a scholar's blessing", grain: "moong dal",
    shloka: "Priyangu kalika shyamam rupenapratimam budham, saumyam saumya gunopetam tam budham pranamamyaham" },
  { day: "Thursday", gem: "yellow sapphire", metal: "gold", deed: "honour and give to a learned priest or teacher", grain: "chickpeas (chana)",
    shloka: "Devanam cha rishinam cha gurum kanchana sannibham, buddhi bhutam trilokesham tam namami brihaspatim" },
  { day: "Friday", gem: "diamond", metal: "silver or platinum", deed: "read poetry, or help a poet or an artist", grain: "a white grain",
    shloka: "Hima kunda mrinalabham daityanam paramam gurum, sarva shastra pravaktaram bhargavam pranamamyaham" },
  { day: "Saturday", gem: "blue sapphire", metal: "iron (or silver)", deed: "do some physical labour, or help people who live by manual work", grain: "sesame seeds",
    shloka: "Nilanjana samabhasam raviputram yamagrajam, chhaya martanda sambhutam tam namami shanaishcharam" },
  { day: "Saturday", gem: "hessonite (gomedh)", metal: "silver", deed: "give to a research body, or go on a pilgrimage", grain: "black gram (urad dal)",
    shloka: "Ardhakayam mahaviryam chandraditya vimardanam, simhika garbha sambhutam tam rahum pranamamyaham" },
  { day: "Tuesday", gem: "cat's eye", metal: "silver", deed: "meditate regularly", grain: "horse gram",
    shloka: "Palasha pushpa sankasham taraka graha mastakam, raudram raudratmakam ghoram tam ketum pranamamyaham" },
];

// Commonsense precautions per topic, for the periods when trouble is due (PVR §34.1.1, applied per area).
const PRECAUTION = {
  Appearance: "look after the body: regular exercise, sensible food, and care with injuries",
  Personality: "keep the temper in check and think twice before acting on impulse",
  Education: "study steadily, and avoid changing course on impulse",
  Health: "have regular check-ups, avoid risky activities, and drive carefully",
  Wealth: "avoid speculation, large loans and risky investments, and keep savings aside",
  Career: "be restrained with superiors and authorities, and avoid quitting a job in haste",
  Parents: "look after the parents' health and keep in close touch",
  Siblings: "avoid quarrels and money dealings with brothers and sisters",
  Enemies: "avoid litigation and open confrontation, and keep documents in order",
  Business: "avoid new partnerships, big expansion and credit you cannot cover",
  Housing: "postpone property deals, and check papers and repairs carefully",
  Vehicles: "drive very carefully, service vehicles on time, and avoid needless travel",
  Travel: "avoid needless journeys, and keep travel plans and papers in order",
  Marriage: "settle disagreements calmly, and avoid hasty separations or commitments",
  Children: "watch over the children's health and studies",
  Other: "keep up a steady daily spiritual practice",
};

// Topic -> area key (vargaread.js AREAS), or the bhavas read here.
const TOPIC_AREA = { Education: "education", Health: "health", Wealth: "wealth", Career: "career", Business: "career", Parents: "parents",
  Siblings: "siblings", Housing: "property", Vehicles: "vehicles", Marriage: "marriage", Children: "children", Other: "spiritual" };
const TOPIC_HOUSES = { Personality: [1], Appearance: [1], Enemies: [6], Travel: [3, 9, 12] };

// The bands are set on a graded score: the raw total, less the median of that topic over the 60 reference charts
// (tools/varga_reference.json), divided by its spread (standard deviation) there. So about one chart in ten comes
// out favourable, two in ten favourable with minor setbacks, a third mixed, two in ten difficult and one in ten very
// difficult, in every topic alike: neither too rosy nor too grim. Half of the chart's own average (over its topics)
// is then taken off, and the result rescaled (CAL._k) to the same spread. CAL is written by tools/verdict_calibrate.mjs.
export const BANDS = [[1.3, "strong", "favourable"], [0.45, "good", "favourable, with minor setbacks"], [-0.45, "mixed", "mixed"],
  [-1.3, "weak", "difficult"], [-Infinity, "challenging", "very difficult"]];
export const CAL = {"Education":[1.67,1.98], "Health":[3.04,2.98], "Wealth":[4.11,2.85], "Career":[4.84,4.04], "Business":[3.27,3.96], "Parents":[2.3,2.8], "Siblings":[4.38,2.59], "Housing":[2.91,4.47], "Vehicles":[4.6,5.31], "Marriage":[1.93,3.63], "Children":[2.8,3.36], "Other":[1.46,2.18], "Personality":[2.37,1.91], "Appearance":[1.61,1.83], "Enemies":[-0.49,1.86], "Travel":[1.05,1.08], "_k":0.81}; // topic -> [median, sd]

// What a serious affliction means for each topic, said plainly.
const SERIOUS = { Marriage: "serious trouble in marriage — discord, separation, or the spouse's ill health",
  Health: "serious illness, and danger to the body in the periods of the grahas involved",
  Children: "delay or denial of children, or grave worry over a child's health",
  Career: "serious setbacks in work — loss of position or long spells without work",
  Wealth: "heavy financial losses and debt", Education: "breaks in or failure of education",
  Housing: "loss of home or property, or disputes over it", Vehicles: "accidents and losses through vehicles",
  Parents: "a parent's serious illness or early loss", Siblings: "serious discord with, or the loss of, a brother or sister",
  Enemies: "powerful enemies, litigation and open hostility", Business: "heavy losses in business, or betrayal by a partner",
  Travel: "mishaps and losses on journeys, or an unwanted life away from home", Personality: "poor vitality, and setbacks brought on by one's own conduct",
  Appearance: "injury or illness that marks the body", Other: "serious obstacles on the spiritual path" };
const band = (t) => BANDS.find(([min]) => t >= min || (min === -Infinity));

// The verdict said in words that fit each topic (a nature is not "very difficult"; a person's health is "delicate"):
// [strong, good, mixed, weak, challenging, leaning up, leaning down]. The generic BANDS words stay for any other topic.
const WORDS = {
  Personality: ["a strong, well-balanced nature", "a good nature, with a few rough edges", "a mixed nature, with strengths and faults side by side", "a nature with faults that need watching", "a nature that needs much self-discipline", "the strengths", "the faults"],
  Appearance: ["a fine, attractive appearance", "a pleasing appearance, with small flaws", "an ordinary appearance", "a plain appearance, or marks on the body", "a frail build, or marks of injury or illness", "the attractive side", "the plain side"],
  Health: ["robust health", "good health, with minor complaints", "average health", "delicate health; care is needed", "poor health; much care is needed", "good health", "delicate health"],
  Education: ["an excellent education", "a good education, with some hurdles", "an average education", "an education with obstacles", "an education with serious obstacles", "success", "obstacles"],
  Wealth: ["abundant wealth", "comfortable wealth, with occasional losses", "moderate wealth", "limited wealth; money needs care", "financial strain; money needs great care", "comfort", "strain"],
  Career: ["a distinguished career", "a good career, with minor setbacks", "an ordinary career", "a career with obstacles", "a career with serious setbacks", "success", "struggle"],
  Business: ["great success in business", "success in business, with minor losses", "moderate success in business", "struggle in business", "heavy risk in business", "success", "struggle"],
  Parents: ["blessed in the parents", "good support from the parents, with minor worries", "mixed fortune with the parents", "worries about the parents", "serious worries about the parents", "support", "worry"],
  Siblings: ["close, helpful brothers and sisters", "good ties with brothers and sisters, with minor friction", "mixed ties with brothers and sisters", "strained ties with brothers and sisters", "serious trouble with, or for, brothers and sisters", "good ties", "strain"],
  Housing: ["a fine home and property", "a good home and property, with minor troubles", "a modest home and property", "troubles over home and property", "serious troubles over home and property", "comfort", "trouble"],
  Vehicles: ["good vehicles and comforts", "good vehicles, with minor troubles", "ordinary vehicles and comforts", "troubles through vehicles", "serious risk through vehicles; drive with care", "comfort", "trouble"],
  Marriage: ["a happy marriage", "a good marriage, with minor friction", "a mixed married life", "a strained married life", "serious trouble in marriage", "harmony", "strain"],
  Children: ["blessed with children", "good fortune with children, with minor worries", "mixed fortune with children", "worries or delays over children", "serious worry or long delay over children", "joy", "worry"],
  Enemies: ["victory over enemies; few open foes", "enemies are overcome, with some trouble", "some enemies, held in check", "troublesome enemies", "strong enemies; disputes need great care", "victory", "trouble from enemies"],
  Travel: ["fortunate journeys", "good journeys, with minor troubles", "mixed results from travel", "troubles on journeys", "serious troubles on journeys", "good journeys", "trouble"],
  Other: ["strong spiritual progress", "good spiritual progress, with some obstacles", "steady but slow spiritual progress", "obstacles on the spiritual path", "serious obstacles on the spiritual path", "progress", "obstacles"],
};
const KEYS = ["strong", "good", "mixed", "weak", "challenging"];

// Tone of a sentence: +1 favourable, -1 unfavourable, 0 neutral or unclear. Simple word lists.
const POS = /\b(happy|happiness|fortunate|fortune|devoted|charming|beautiful|rich|wealthy|affluent|prosper\w*|gains?|success\w*|famous|fame|respected|honour\w*|advantage\w*|comforts?|comfortable|blessed|favours?|favourable|legacy|aristocratic|long-lived|long life|harmon\w*|helpful|benefit\w*|good health|well-to-do|lucky|durable|smooth|excellent|learned|distinction|influential|esteem|love|loving|affection\w*|good|peace\w*|joy\w*|cordial)\b/gi;
const NEG = /\b(unhappy|unhappiness|sickly|sick|sickness|disease\w*|ill-health|quarrel\w*|faithless|shrewish|loss|losses|lose|loses|bad|death|die|dies|separat\w*|divorce|poverty|poor|misery|miserable|enmity|troubles?|humiliation|obstacles?|delays?|accidents?|debts?|disgrace|adulter\w*|impoten\w*|barren|childless|short-lived|cruel|wicked|evil|suffer\w*|danger\w*|hot soup|never marry|celibate|not liking|worr\w*|difficult\w*|struggle|failure|fails?|disappointment|problems|misfortunes?|grief|sorrow|enemies|litigation|wretched|loathsome|unfavourable|tyrant|deceitful|cunning)\b/gi;
export function tone(text) {
  const t = String(text).replace(/\([^)]*\)/g, " "); // reasons in brackets do not count
  const p = (t.match(POS) || []).length, n = (t.match(NEG) || []).length;
  const notGood = (t.match(/\b(not|no|never|without)\s+(\w+\s+)?(happy|fortunate|good|lucky|rich)\b/gi) || []).length;
  const score = p - 2 * notGood - n;
  return score > 0 ? 1 : score < 0 ? -1 : 0;
}

// Functional nature of a graha in the rasi chart (PVR Table 30; Rahu and Ketu as malefics).
function nature(id, chart) {
  return functionalNature(chart.lagna.sign, id, (chart.found?.benefics || []).includes(1)) || "malefic";
}

// The running mahadasa lord (Vimsottari), from the chart's dasa list.
function runningMaha(chart, today = new Date()) {
  const d = today.toISOString().slice(0, 10);
  return chart.dasha?.mahas?.find((m) => m.start_date <= d && d < m.end_date) || null;
}

// Yoga factors for the verdicts: [{ topic, score, text }].
const NAABHASA = ["rajju", "musala", "nala", "maalaa", "sarpa", "gadaa", "sakata", "vihanga", "sringaataka", "hala", "vajra", "yava",
  "kamala", "vaapi", "yoopa", "sara", "sakti", "danda", "naukaa", "koota", "chatra", "chaapa", "ardha_chandra", "chakra", "samudra"].map((k) => k + "_yoga");
const SANKHYA = ["veenaa", "daama", "paasa", "kedaara", "soola", "yuga", "gola"].map((k) => k + "_yoga");
const CHANDRA_YOGAS = ["sunaphaa_yoga", "anaphaa_yoga", "duradhara_yoga", "chandra_mangala_yoga", "adhi_yoga"];
const yogaName = (k) => k.replace(/_\d+$/, "").replace(/_yoga$/, "").split("_").map((w, i) => (i === 0 || w !== "raja" ? w[0].toUpperCase() + w.slice(1) : w)).join(" ") + " yoga";
function yogaFactors(found) {
  if (!found) return [];
  let keys = found.yogas.filter((k) => !/^dharidhra_yoga_\d/.test(k));
  if (keys.some((k) => /^dhana_yoga/.test(k))) keys = [...keys.filter((k) => !/^dhana_yoga/.test(k)), "dhana_yoga"];
  if (keys.some((k) => NAABHASA.includes(k))) keys = keys.filter((k) => !SANKHYA.includes(k));
  const kema = keys.includes("kemadruma_yoga");
  const out = [];
  for (const k of [...keys, ...Object.keys(found.raja || {})]) {
    for (const [topic, sign] of yogaEffects(k)) {
      if (kema && sign > 0 && CHANDRA_YOGAS.includes(k)) continue;
      out.push({ topic, score: 0.4 * sign, text: `Yoga: ${yogaName(k)} (${sign > 0 ? "good" : "bad"} for this topic).` });
    }
  }
  return out;
}

// Verdicts for every topic. chart: with judged (conditions.js) and areas (vargaread.js).
// Returns Map topic -> { band, label, total, text, plus, minus, remedies: [lines], precautions: [lines], source }.
// opts.raw: return only the raw totals (for the calibration tool).
export function topicVerdicts(chart, tables, opts = {}) {
  const J = chart.judged, L = chart.lagna.sign, out = new Map();
  if (!J) return out;
  const lordOf = (h) => tables.house_owners[(L + h - 1) % 12];
  const benefics = new Set((chart.found?.benefics || [4, 5]).filter((p) => typeof p === "number"));
  const maha = runningMaha(chart), marakas = [lordOf(2), lordOf(7)];
  const marakaDasa = maha && marakas.includes(maha.lord);
  const topics = [...new Set([...Object.keys(TOPIC_AREA), ...Object.keys(TOPIC_HOUSES)])];
  const AR = chart.arudhas || (chart.arudhas = arudhaReadings(chart, tables));
  const AG = chart.argalas || (chart.argalas = argalaReadings(chart, tables));
  // The chart's own average: topics share lords and karakas, so they rise and fall together; half of the chart-wide
  // tone is taken out, so that every chart shows its stronger and weaker areas (see CAL above).
  const zOf = (t, r) => (r - (CAL[t] || [0, 1])[0]) / (CAL[t] || [0, 1])[1];
  let meanZ = 0;
  if (!opts.raw) { const R = topicVerdicts(chart, tables, { raw: true }); meanZ = [...R].reduce((a, [t, r]) => a + zOf(t, r), 0) / (R.size || 1); }
  for (const topic of topics) {
    let total, plus = [], minus = [], grahas = [], varga = 1, source, area = null, houses, kar = [];
    if (TOPIC_AREA[topic]) {
      area = chart.areas?.find((a) => a.key === TOPIC_AREA[topic]);
      if (!area) continue;
      total = area.total; houses = area.houses;
      const fs = area.factors.filter((f) => f.score);
      plus = fs.filter((f) => f.score > 0).sort((a, b) => b.score - a.score).map((f) => f.text);
      minus = fs.filter((f) => f.score < 0).sort((a, b) => a.score - b.score).map((f) => f.text);
      kar = (typeof area.karakas === "function" ? area.karakas(chart.input?.sex || "") : area.karakas || []).map((k) => (Array.isArray(k) ? k[0] : k));
      kar = [...kar, ...(area.chara || []).map((k) => chart.chara?.[KARAKAS.findIndex((x) => x.key === k)]).filter((x) => x != null)];
      kar = [...new Set(kar)];
      grahas = [...new Set([...houses.map(lordOf), ...kar])];
      varga = area.vargas[0]?.n || 1;
      source = `${area.name}: D1 + ${area.vargas.map((v) => "D" + v.n).join(" + ")}`;
    } else {
      houses = TOPIC_HOUSES[topic];
      const per = houses.map((h) => {
        const lord = lordOf(h), g = J[lord];
        const flip = DUSTHANA.includes(h) && !g.owns.includes(1), s = Math.max(-2.5, Math.min(2.5, flip ? -g.score : g.score));
        const line = `the ${ord(h)} lord ${NAMES[lord]} is ${g.verdict === "moderate" ? "of moderate strength" : g.verdict} (${g.real !== undefined ? `Real strength ${g.real}%` : `score ${fmt(g.score)}`})${flip && g.verdict !== "moderate" ? `, which for a dusthana lord is ${g.verdict === "weak" ? "good" : "trouble"}` : DUSTHANA.includes(h) ? (g.verdict === "weak" ? ", and as it also rules the Lagna its weakness hurts" : ", and as it also rules the Lagna its strength helps") : ""}`;
        (s >= 0 ? plus : minus).push(`D1: ${line}.`);
        let v = s;
        // Group leader (PVR ch. 15.2): of two or more grahas in the bhava, the strongest by shadbala gives the results
        // (it counts 1.5 times, the others of Surya..Shani 0.75 times).
        const occ = chart.planets.filter((p) => p.house === h), lead = groupLeader(chart, occ.map((p) => p.id));
        occ.forEach((p) => {
          const good = benefics.has(p.id) || [3, 6, 11].includes(h), k = lead === null || p.id > 6 ? 1 : p.id === lead ? 1.5 : 0.75;
          v += k * (good ? 0.5 : -0.5);
          (good ? plus : minus).push(`D1: ${p.name} sits in H${h}${benefics.has(p.id) ? " (a benefic)" : good ? " (a malefic, helpful here)" : " (a malefic)"}${p.id === lead ? ", the strongest of its grahas by shadbala, so it leads the results" : ""}.`);
        });
        // The grahas aspecting the bhava count half as much as those in it (benefic +0.25, malefic -0.25, but +0.25
        // in the 3rd, 6th and 11th); Rahu and Ketu together count once.
        const sg = (chart.lagna.sign + h - 1) % 12, near = new Set(occ.map((p) => p.id));
        chart.planets.filter((p) => p.house !== h && p.aspects.some((a) => a.sign === sg)).forEach((p) => {
          if (p.id > 6 && near.has(p.id === 7 ? 8 : 7)) return; near.add(p.id);
          const good = benefics.has(p.id) || [3, 6, 11].includes(h);
          v += good ? 0.25 : -0.25;
          (good ? plus : minus).push(`D1: ${p.name} aspects H${h}${benefics.has(p.id) ? " (a benefic)" : good ? " (a malefic, helpful here)" : " (a malefic)"}.`);
        });
        grahas.push(lord);
        return v;
      });
      total = per.reduce((a, b) => a + b, 0) / per.length;
      source = `Rasi chart: ${houses.map((h) => "H" + h).join(", ")}`;
      kar = [...new Set(houses.map((h) => BHAVA_KARAKA[h]))];
    }
    // Influences on the key grahas — the karakas and the bhava lords — which the area readings count only by
    // dignity: who joins or aspects each (benefic or malefic, friend, neutral or enemy of it), the lord of its
    // nakshatra (friend or enemy, and how strong), and for a karaka the bhava it sits in (details in the loop).
    // Together they count at most ±1.25 a topic, so one crowded rasi cannot sink every topic.
    const lords = houses.map(lordOf);
    let extra = 0;
    for (const id of [...new Set([...lords, ...kar])]) {
      const g = J[id], isKar = kar.includes(id), role = [lords.includes(id) && `lord of ${houses.filter((h) => lordOf(h) === id).map((h) => "H" + h).join(" and ")}`, isKar && "karaka"].filter(Boolean).join(", ");
      let sc = 0; const bits = [];
      const R = (a, b) => tables.planet_relations[a][b], relWord = (r) => (r === 3 ? "a friend" : r === 1 ? "an enemy" : r === 2 ? "a neutral" : "");
      const full = g.real === undefined && (area || isKar); // the Real strength already holds them and the nakshatra lord; in the house topics a lord's strength score already holds the benefic/malefic influences
      // 1. The grahas joining or aspecting it: a benefic +0.25, a malefic −0.25 (only where not already counted), and
      //    how each stands towards it (natural relationship): a friend +0.125, a neutral 0, an enemy −0.125.
      //    Rahu and Ketu together count once. At most ±0.5 for one graha.
      const all = [...g.withIt, ...g.aspectedBy], infl = all.filter((o) => !(o === 8 && all.includes(7)));
      let isc = 0;
      const words = infl.map((o) => {
        const ben = g.good.includes(o), r = R(o, id);
        if (full) isc += ben ? 0.25 : -0.25;
        isc += r === 3 ? 0.125 : r === 1 ? -0.125 : 0;
        return `${NAMES[o]} ${g.withIt.includes(o) ? "joining" : "aspecting"} it (${[full && (ben ? "a benefic" : "a malefic"), relWord(r)].filter(Boolean).join(" and ")})`;
      });
      sc += Math.max(-0.5, Math.min(0.5, isc));
      if (words.length) bits.push(`influenced by ${list(words)}`);
      // 2. The lord of its nakshatra: a friend of the graha +0.25, an enemy −0.25, and (where not already counted) a
      //    sixth of that lord's own strength score, at most ±0.25. (How it stands with the lord of the rasi it sits in
      //    is its dignity — "in a friend's / an enemy's rasi" — which the area reading and the strength score count.)
      const nl = g.starLord;
      if (nl !== id) {
        const r = R(id, nl), rs = r === 3 ? 0.25 : r === 1 ? -0.25 : 0;
        const ns = full ? Math.max(-0.25, Math.min(0.25, J[nl].score / 6)) : 0;
        sc += rs + ns;
        if (rs || Math.abs(ns) >= 0.2) bits.push(`in the nakshatra of ${NAMES[nl]} (${[relWord(r), Math.abs(ns) >= 0.2 && `${J[nl].verdict === "moderate" ? "of moderate strength" : J[nl].verdict} in H${J[nl].house}`].filter(Boolean).join(", ")})`);
      }
      // 3. For a karaka, the bhava it sits in: half the placement score.
      if (isKar && (g.real === undefined || !(area || lords.includes(id)))) { // else its Real strength, counted already, holds the bhava
        const ps = placeScore(g.house) / 2; sc += ps;
        if (ps) bits.push(`placed in H${g.house}${ps > 0 ? "" : ", a dusthana"}`);
      }
      if (!sc || !bits.length) continue;
      extra += sc;
      (sc > 0 ? plus : minus).push(`D1: ${NAMES[id]} (${role}) is ${list(bits)}.`);
    }
    total += Math.max(-1.25, Math.min(1.25, extra)); // the influences together count at most ±1.25
    // The arudha padas (arudhas.js, PVR ch. 9): how the world sees the matter — the UL for marriage, the 3rd, 6th,
    // 11th and 12th from AL, A10 and A5 in the D10, the arudhas of the D24 and D16, the darapada. At most ±1.
    const af = AR.factors[topic] || [];
    total += Math.max(-1, Math.min(1, af.reduce((a, f) => a + f.score, 0)));
    af.filter((f) => f.score).forEach((f) => (f.score > 0 ? plus : minus).push(f.text + "."));
    // Argala on the main bhava (argala.js, PVR ch. 10): unobstructed benefic or malefic intervention, at most ±0.75.
    (AG.factors[topic] || []).forEach((f) => { total += f.score; (f.score > 0 ? plus : minus).push(f.text + "."); });
    // Functional nature, yogakaraka, yogada and baadhakas (functional.js, PVR ch. 13), at most ±0.75 a topic:
    //  - the yogakaraka linked to the topic (lord of one of its bhavas, or in or aspecting its main bhava): +0.3,
    //    half when it is weak;
    //  - each graha in the main bhava by its functional nature: in a kendra or trikona a functional benefic +0.2 and a
    //    functional malefic −0.2 (nothing when it is strong); in the 3rd, 6th, 8th or 12th a functional malefic +0.2,
    //    as it spoils the bad side of that bhava;
    //  - a yogada for money (Lagna and Hora Lagna) +0.4 for Wealth; for power (Lagna and Ghatika Lagna) +0.4 for Career
    //    and +0.25 for Business;
    //  - a baadhaka of the main bhava (Table 31) sitting in it or joining its lord: −0.25 (Rahu and Ketu together once).
    {
      const FA = chart.fa || (chart.fa = functionalAnalysis(chart, tables)), main = houses[0], ms = (L + main - 1) % 12;
      const inMain = chart.planets.filter((p) => p.house === main).map((p) => p.id);
      const aspMain = chart.planets.filter((p) => p.house !== main && (ASPECTS[p.id] || [7]).some((k) => ((p.house + k - 2) % 12) + 1 === main)).map((p) => p.id);
      const ff = [];
      for (const f of FA.filter((x) => x.yogakaraka)) {
        const how = houses.filter((h) => lordOf(h) === f.id).map((h) => `rules H${h}`);
        if (inMain.includes(f.id)) how.push(`sits in H${main}`); else if (aspMain.includes(f.id)) how.push(`aspects H${main}`);
        if (!how.length) continue;
        const weak = J[f.id].verdict === "weak";
        ff.push({ score: weak ? 0.15 : 0.3, text: `D1: ${f.name}, the yogakaraka for ${RASI[L]} Lagna, ${list(how)}${weak ? ", though weak" : ""} (PVR ch. 13).` });
      }
      const kt = [1, 4, 7, 10, 5, 9].includes(main);
      for (const id of inMain) {
        const f = FA[id];
        if (!f.nature || f.yogakaraka) continue;
        if (kt && f.nature === "benefic") ff.push({ score: 0.2, text: `D1: ${f.name}, a functional benefic for ${RASI[L]} Lagna, sits in H${main}, a ${[5, 9].includes(main) ? "trikona" : "kendra"} (PVR ch. 13).` });
        else if (kt && f.nature === "malefic" && J[id].verdict !== "strong") ff.push({ score: -0.2, text: `D1: ${f.name}, a functional malefic for ${RASI[L]} Lagna, sits in H${main}, a ${[5, 9].includes(main) ? "trikona" : "kendra"} (PVR ch. 13).` });
        else if (!kt && [3, 6, 8, 12].includes(main) && f.nature === "malefic") ff.push({ score: 0.2, text: `D1: ${f.name}, a functional malefic, sits in H${main} and spoils the bad side of that bhava (PVR ch. 13).` });
      }
      if (topic === "Wealth") { const y = FA.filter((f) => f.yogadaMoney); if (y.length) ff.push({ score: 0.4, text: `D1: ${list(y.map((f) => f.name))} ${y.length > 1 ? "are yogadas" : "is a yogada"} for money, linked to both the Lagna and the Hora Lagna (PVR ch. 13).` }); }
      if (topic === "Career" || topic === "Business") { const y = FA.filter((f) => f.yogadaPower); if (y.length) ff.push({ score: topic === "Career" ? 0.4 : 0.25, text: `D1: ${list(y.map((f) => f.name))} ${y.length > 1 ? "are yogadas" : "is a yogada"} for power and status, linked to both the Lagna and the Ghatika Lagna (PVR ch. 13).` }); }
      const b = baadhaka(ms), ml = lordOf(main);
      const bad = b.lords.filter((id) => id !== ml && (inMain.includes(id) || J[ml].withIt.includes(id)));
      if (bad.length) ff.push({ score: -0.25, text: `D1: ${list(bad.map((id) => NAMES[id]))}, the baadhaka${bad.length > 1 ? "s" : ""} of H${main} (${RASI[ms]}, ${["movable", "fixed", "dual"][ms % 3]}), ${bad.every((id) => inMain.includes(id)) ? `${bad.length > 1 ? "sit" : "sits"} in it` : `${bad.length > 1 ? "join" : "joins"} its lord ${NAMES[ml]}`}: obstructions in its periods (PVR ch. 13).` });
      total += Math.max(-0.75, Math.min(0.75, ff.reduce((a, f) => a + f.score, 0)));
      ff.forEach((f) => (f.score > 0 ? plus : minus).push(f.text));
    }
    // The avasthas (avasthas.js, PVR ch. 15), at most ±0.5 a topic: Parasara's special results of the activity
    // (Sayanaadi) states for the main bhava (a benefic in Sayana +0.25; a malefic in Bhojana −0.4; a Raja yoga +0.3 for
    // Career and Business; and the book's other cases), starved or agitated grahas in the main bhava −0.15 each, an
    // ashamed graha in H5 for Children and an agitated one in H7 for Marriage −0.3, and the main lord's age (youth
    // +0.1, dead −0.1; the book warns not to overrate age).
    {
      const AV = chart.avasthas || (chart.avasthas = avasthaReadings(chart, tables));
      const vf = AV.factors(topic, houses[0], lordOf(houses[0]));
      total += Math.max(-0.5, Math.min(0.5, vf.reduce((a, f) => a + f.score, 0)));
      vf.forEach((f) => (f.score > 0 ? plus : minus).push(f.text));
    }
    // The yogas found (yogas.js, PVR ch. 11): each adds +0.4 or -0.4 to the topics its result speaks of
    // (readings.js YOGA_EFFECT), at most ±1 a topic. Following the book, the Sankhya yogas count only when no other
    // Naabhasa yoga is present, and Kemadruma takes away the good of the other Chandra yogas.
    // The Raja and Raja sambandha yogas of §11.7–11.8 (rajayogas.js) join them, weighted by the strength of their grahas.
    const RY = chart.rajaAdv || (chart.rajaAdv = advancedRajaYogas(chart, tables));
    const ry = RY.items.flatMap((y) => y.topics.map((t) => ({ topic: t, score: y.weight,
      text: `Yoga: ${y.name}${y.partial ? " (in part)" : ""}, its grahas ${y.strength} (good for this topic).` })));
    const yf = [...yogaFactors(chart.found), ...ry].filter((f) => f.topic === topic);
    total += Math.max(-1, Math.min(1, yf.reduce((a, f) => a + f.score, 0)));
    yf.forEach((f) => (f.score > 0 ? plus : minus).push(f.text));
    if (opts.raw) { out.set(topic, total); continue; }
    const raw = total;
    total = (zOf(topic, raw) - 0.5 * meanZ) / (CAL._k || 1);
    // Serious afflictions, flagged whatever the total: they show the worst the topic holds.
    const serious = [];
    const aspectsTo = (h) => chart.planets.filter((p) => p.house !== h && (ASPECTS[p.id] || [7]).some((k) => ((p.house + k - 2) % 12) + 1 === h)).map((p) => p.id);
    for (const h of houses) {
      const lord = lordOf(h), g = J[lord];
      // The lord of a good bhava fallen into a dusthana, and afflicted or debilitated there.
      if (!DUSTHANA.includes(h) && DUSTHANA.includes(g.house) && g.verdict === "weak" && (g.afflicted || g.code === 0) && !g.owns.includes(g.house))
        serious.push(`The lord of H${h}, ${NAMES[lord]}, has fallen into H${g.house} and is ${[g.code === 0 && "debilitated", g.afflicted && `afflicted (${g.infWords})`].filter(Boolean).join(" and ")}`);
      // The bhava itself: two or more malefics in it with no benefic in or aspecting it, or hemmed in by malefics.
      if ([3, 6, 11].includes(h) || h !== houses[0]) continue; // the bhava itself: only the main bhava of the topic
      const inH = chart.planets.filter((p) => p.house === h), mal = inH.filter((p) => !benefics.has(p.id));
      const benHelp = inH.some((p) => benefics.has(p.id)) || aspectsTo(h).some((id) => benefics.has(id));
      if (mal.length >= 2 && !benHelp) serious.push(`H${h} holds ${list(mal.map((p) => p.name))}, malefics, with no benefic in it or aspecting it`);
      const side = (k) => chart.planets.filter((p) => p.house === ((h + k + 11) % 12) + 1);
      const hem = (k) => side(k).length && side(k).every((p) => !benefics.has(p.id));
      if (!benHelp && hem(-1) && hem(1)) serious.push(`H${h} is hemmed in by malefics on both sides (papakartari: ${list(side(-1).map((p) => p.name))} in H${((h + 10) % 12) + 1}, ${list(side(1).map((p) => p.name))} in H${(h % 12) + 1})`);
    }
    for (const id of kar) {
      const g = J[id];
      // Only a karaka that is weak as well as badly afflicted; Budha's combustion (it is nearly always near Surya)
      // and the nodes (which always aspect each other) are not counted.
      if (id >= 7 || g.verdict !== "weak") continue;
      const fallen = g.code === 0 || (g.combust && id !== 3) || DUSTHANA.includes(g.house);
      if ((g.severe && fallen) || (g.afflicted && g.code === 0))
        serious.push(`The karaka ${NAMES[id]} is ${g.severe ? "severely afflicted" : "afflicted"}${g.code === 0 ? " and debilitated" : ""}${g.combust && id !== 3 ? " and combust" : ""}${DUSTHANA.includes(g.house) ? ` in H${g.house}` : ""} (${g.infWords})`);
    }
    if (topic === "Health") {
      const g = J[lordOf(1)];
      if ((g.house === 8 && g.afflicted) || (g.severe && g.verdict === "weak")) serious.push(`The Lagna lord ${NAMES[lordOf(1)]}, which holds the body, is ${g.house === 8 ? "in H8" : ""}${g.house === 8 && g.severe ? " and " : ""}${g.severe ? "severely afflicted" : ""}`);
    }
    if (topic === "Enemies") {
      const g = J[lordOf(6)];
      if (g.verdict === "strong" && [1, 4, 7, 10].includes(g.house) && !g.owns.includes(1)) serious.push(`The 6th lord ${NAMES[lordOf(6)]} is strong in H${g.house}, a kendra: enemies are powerful`);
    }
    (AR.serious[topic] || []).forEach((t) => serious.push(t));
    // A serious affliction keeps the verdict from the top band, and the bottom band always counts as serious.
    if (serious.length && total >= BANDS[0][0]) total = BANDS[0][0] - 0.01;
    const [, key, label0] = band(total);
    const lean = key === "mixed" ? (total >= 0.15 ? 1 : total <= -0.15 ? -1 : 0) : key === "strong" || key === "good" ? 1 : -1;
    const W = WORDS[topic];
    const label = W ? (key === "mixed" && lean ? `${W[2]}, leaning towards ${lean > 0 ? W[5] : W[6]}` : W[KEYS.indexOf(key)])
      : key === "mixed" && lean ? `mixed, leaning ${lean > 0 ? "favourable" : "difficult"}` : label0;
    const top = (a, n) => a.slice(0, n).map((t) => t.replace(/\.$/, "")).join("; ");
    const head = `(graded score ${fmt(total)}; 0 is an ordinary chart).`;
    let analysis = "";
    if (plus.length) analysis += ` For it: ${top(plus, 3)}.`;
    if (minus.length) analysis += ` Against it: ${top(minus, 3)}.`;
    analysis = analysis.trim();
    const conclusion = key === "strong" || key === "good" ? " The favourable factors win: where the readings below speak of trouble, it is outweighed and comes only in a small measure."
      : key === "weak" || key === "challenging" ? " The unfavourable factors win: where the readings below promise good results, they are outweighed and come only in a small measure."
      : lean > 0 ? " The favourable side is a little stronger: the good readings below come true, and the troubles they mention come only in part, in the periods of the grahas behind them."
      : lean < 0 ? " The unfavourable side is a little stronger: the troubles below come true, and the good results they mention come only in part, in the periods of the grahas behind them."
      : " The two sides balance: the good and the bad readings below both come true in part, and the dasa periods decide which shows when.";
    const text = `Verdict: ${label} ${head}${analysis ? " " + analysis : ""}${conclusion}`;

    // Remedies (PVR ch. 34) for the grahas that hold this topic back.
    const remedies = [], precautions = [];
    const occupants = chart.planets.filter((p) => houses.includes(p.house) && ![3, 6, 11].includes(p.house) && !benefics.has(p.id)).map((p) => p.id);
    const trouble = [...new Set([...grahas, ...occupants])].filter((id) => {
      if (occupants.includes(id) && !grahas.includes(id)) return true;
      const g = J[id], h = houses.find((x) => lordOf(x) === id);
      if (h && DUSTHANA.includes(h) && !g.owns.includes(1)) return g.verdict === "strong" || g.afflicted; // a strong dusthana lord is the trouble
      return g.verdict === "weak" || g.afflicted;
    });
    if (key !== "strong") {
      for (const id of trouble) {
        const g = J[id], r = REMEDY[id], nat = nature(id, chart);
        const occ = occupants.includes(id) ? `a malefic in H${chart.planets[id].house}` : "";
        const why = [occ, ...(grahas.includes(id) ? [`${NAMES[id]} is ${[g.verdict === "moderate" ? "of moderate strength" : g.verdict, g.afflicted ? "afflicted" : ""].filter(Boolean).join(" and ")}`] : [])].filter(Boolean).join("; ");
        const parts = [`give ${r.grain} on a ${r.day} morning`, `${r.deed}`, `fast on ${r.day}s`,
          `recite the Navagraha shloka of ${NAMES[id]} on ${r.day}s: “${r.shloka}”`];
        let gem;
        if (nat === "benefic" && !(marakaDasa && marakas.includes(id))) gem = `wear a ${r.gem} set in ${r.metal}, put on first on a ${r.day} when ${NAMES[id]} is strong`;
        else if (nat === "benefic") gem = `do not wear its gem (${r.gem}) while the ${maha.name} dasa runs: ${NAMES[id]} is a maraka for this chart`;
        else gem = `do not wear its gem (${r.gem}): ${NAMES[id]} is a functional ${nat === "malefic" ? "malefic" : "neutral"} for this chart`;
        remedies.push(`${NAMES[id]} (${why}, a functional ${nat}): ${list([...parts, gem])}.`);
      }
      // Fasting on the weekday of the upapada lord (marriage) or of the rajyapada (A10) lord (career), PVR §34.3.
      if (topic === "Marriage" || topic === "Career" || topic === "Business") {
        const D1 = bhavaArudhas(chart, tables, 1), pad = topic === "Marriage" ? D1.A[11] : D1.A[9];
        const pl = signOwner(tables, [L, chart.lagna.lon % 30], chart.planets.map((p) => [p.sign, p.lon % 30]), pad);
        remedies.push(`Fast on ${REMEDY[pl].day}s, the day of ${NAMES[pl]}, lord of the ${topic === "Marriage" ? "upapada (UL)" : "rajyapada (A10)"} in ${RASI[pad]}: the book's fast for troubles in ${topic === "Marriage" ? "marriage" : "career"}.`);
      }
      // Worship of the Lagna lord of the area's divisional chart.
      const lag = vargaSign(varga, L, chart.lagna.lon % 30), wl = tables.house_owners[lag];
      remedies.push(`Worship ${NAMES[wl]}, the lord of the ${varga === 1 ? "rasi chart's" : "D" + varga} Lagna (${RASI[lag]}): recite its Navagraha shloka on ${REMEDY[wl].day}s — “${REMEDY[wl].shloka}” — and read its 108 names.`);
      // Commonsense precautions in the coming periods whose lords hold the topic back.
      const periods = (area?.dasa || []).filter((b) => (b.status === "now" || b.status === "coming") && b.active)
        .filter((b) => [b.maha, b.bhukti].some((n) => trouble.includes(NAMES.indexOf(n)))).slice(0, 2);
      periods.forEach((b) => precautions.push(`In the ${b.maha}–${b.bhukti} period (${b.status === "now" ? "running now" : "from " + b.start_date}): ${PRECAUTION[topic]}.`));
      if (!periods.length && key !== "good") precautions.push(`Generally: ${PRECAUTION[topic]}.`);
    }
    // Two or more such signs, or one in a topic that is not on the favourable side, are serious; a single sign in an
    // otherwise favourable topic is a caution: the trouble comes, but in a smaller measure and is overcome.
    const level = !serious.length ? "" : serious.length >= 2 || total < 0.15 ? "serious" : "caution";
    const seriousText = level === "serious" ? `Serious: ${serious.slice(0, 3).join(" — ")}. This shows as ${SERIOUS[topic]}.`
      : level === "caution" ? `Caution: ${serious[0]}. The rest of the chart holds this up, but expect a spell of ${SERIOUS[topic].replace(/^serious |^heavy /, "")}, in a smaller measure, in the periods of the grahas involved.` : "";
    out.set(topic, { band: key, lean, label, total, raw, serious, level, seriousText, text, head, analysis, conclusion, plus, minus, remedies, precautions, source, trouble });
  }
  return out;
}

// How a sentence stands against its topic's verdict: "agrees", "outweighed", "partly" or "" (neutral tone, or a
// verdict with no leaning).
// "partly": against a mixed verdict's leaning.
export function standing(text, verdict) {
  if (!verdict || !verdict.lean) return "";
  const t = tone(text);
  if (!t) return "";
  if (t === verdict.lean) return "agrees";
  return verdict.band === "mixed" ? "partly" : "outweighed";
}
