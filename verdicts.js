// A weighed verdict, and remedies, for each topic of "Predictions by topic".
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
//    the 3rd, 6th and 11th), averaged over the bhavas.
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
// The prayers are the traditional Navagraha stotra (one shloka per graha). Functional nature, as used here:
// a lord of a trikona (1, 5, 9) is a functional benefic; a graha owning the 3rd, 6th, 8th, 11th or 12th and no
// trikona is a functional malefic; a kendra lord alone is neutral; Rahu and Ketu are treated as functional malefics.
import { vargaSign } from "./vargas.js?v=30";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const DUSTHANA = [6, 8, 12];
const list = (a, w = "and") => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${w} ` + a[a.length - 1]);
const fmt = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(Math.round(x * 100) / 100);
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

export const BANDS = [[2.5, "strong", "favourable"], [0.75, "good", "favourable, with minor setbacks"], [-0.75, "mixed", "mixed"],
  [-2.5, "weak", "difficult"], [-Infinity, "challenging", "very difficult"]];
const band = (t) => BANDS.find(([min]) => t > min || (min === -Infinity));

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

// Functional nature of a graha in the rasi chart.
function nature(id, lordOf) {
  if (id >= 7) return "malefic";
  const owns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lordOf(h) === id);
  if (owns.some((h) => [1, 5, 9].includes(h))) return "benefic";
  if (owns.some((h) => [3, 6, 8, 11, 12].includes(h))) return "malefic";
  return "neutral";
}

// The running mahadasa lord (Vimsottari), from the chart's dasa list.
function runningMaha(chart, today = new Date()) {
  const d = today.toISOString().slice(0, 10);
  return chart.dasha?.mahas?.find((m) => m.start_date <= d && d < m.end_date) || null;
}

// Verdicts for every topic. chart: with judged (conditions.js) and areas (vargaread.js).
// Returns Map topic -> { band, label, total, text, plus, minus, remedies: [lines], precautions: [lines], source }.
export function topicVerdicts(chart, tables) {
  const J = chart.judged, L = chart.lagna.sign, out = new Map();
  if (!J) return out;
  const lordOf = (h) => tables.house_owners[(L + h - 1) % 12];
  const benefics = new Set((chart.found?.benefics || [4, 5]).filter((p) => typeof p === "number"));
  const maha = runningMaha(chart), marakas = [lordOf(2), lordOf(7)];
  const marakaDasa = maha && marakas.includes(maha.lord);
  const topics = [...new Set([...Object.keys(TOPIC_AREA), ...Object.keys(TOPIC_HOUSES)])];
  for (const topic of topics) {
    let total, plus = [], minus = [], grahas = [], varga = 1, source, area = null, houses;
    if (TOPIC_AREA[topic]) {
      area = chart.areas?.find((a) => a.key === TOPIC_AREA[topic]);
      if (!area) continue;
      total = area.total; houses = area.houses;
      const fs = area.factors.filter((f) => f.score);
      plus = fs.filter((f) => f.score > 0).sort((a, b) => b.score - a.score).map((f) => f.text);
      minus = fs.filter((f) => f.score < 0).sort((a, b) => a.score - b.score).map((f) => f.text);
      const kar = (typeof area.karakas === "function" ? area.karakas(chart.input?.sex || "") : area.karakas || []).map((k) => (Array.isArray(k) ? k[0] : k));
      grahas = [...new Set([...houses.map(lordOf), ...kar])];
      varga = area.vargas[0]?.n || 1;
      source = `${area.name}: D1 + ${area.vargas.map((v) => "D" + v.n).join(" + ")}`;
    } else {
      houses = TOPIC_HOUSES[topic];
      const per = houses.map((h) => {
        const lord = lordOf(h), g = J[lord];
        const flip = DUSTHANA.includes(h) && !g.owns.includes(1), s = flip ? -g.score : g.score;
        const line = `the ${ord(h)} lord ${NAMES[lord]} is ${g.verdict === "moderate" ? "of moderate strength" : g.verdict} (score ${fmt(g.score)})${flip && g.verdict !== "moderate" ? `, which for a dusthana lord is ${g.verdict === "weak" ? "good" : "trouble"}` : DUSTHANA.includes(h) ? (g.verdict === "weak" ? ", and as it also rules the Lagna its weakness hurts" : ", and as it also rules the Lagna its strength helps") : ""}`;
        (s >= 0 ? plus : minus).push(`D1: ${line}.`);
        let v = s;
        chart.planets.filter((p) => p.house === h).forEach((p) => {
          const good = benefics.has(p.id) || [3, 6, 11].includes(h);
          v += good ? 0.5 : -0.5;
          (good ? plus : minus).push(`D1: ${p.name} sits in H${h}${benefics.has(p.id) ? " (a benefic)" : good ? " (a malefic, helpful here)" : " (a malefic)"}.`);
        });
        grahas.push(lord);
        return v;
      });
      total = per.reduce((a, b) => a + b, 0) / per.length;
      source = `Rasi chart: ${houses.map((h) => "H" + h).join(", ")}`;
    }
    const [, key, label0] = band(total);
    const lean = key === "mixed" ? (total >= 0.25 ? 1 : total <= -0.25 ? -1 : 0) : key === "strong" || key === "good" ? 1 : -1;
    const label = key === "mixed" && lean ? `mixed, leaning ${lean > 0 ? "favourable" : "difficult"}` : label0;
    const top = (a, n) => a.slice(0, n).map((t) => t.replace(/\.$/, "")).join("; ");
    let text = `Verdict: ${label} (score ${fmt(total)}).`;
    if (plus.length) text += ` For it: ${top(plus, 3)}.`;
    if (minus.length) text += ` Against it: ${top(minus, 3)}.`;
    text += key === "strong" || key === "good" ? " The favourable factors win: where the readings below speak of trouble, it is outweighed and comes only in a small measure."
      : key === "weak" || key === "challenging" ? " The unfavourable factors win: where the readings below promise good results, they are outweighed and come only in a small measure."
      : lean > 0 ? " The favourable side is a little stronger: the good readings below come true, and the troubles they mention come only in part, in the periods of the grahas behind them."
      : lean < 0 ? " The unfavourable side is a little stronger: the troubles below come true, and the good results they mention come only in part, in the periods of the grahas behind them."
      : " The two sides balance: the good and the bad readings below both come true in part, and the dasa periods decide which shows when.";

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
        const g = J[id], r = REMEDY[id], nat = nature(id, lordOf);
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
      // Worship of the Lagna lord of the area's divisional chart.
      const lag = vargaSign(varga, L, chart.lagna.lon % 30), wl = tables.house_owners[lag];
      remedies.push(`Worship ${NAMES[wl]}, the lord of the ${varga === 1 ? "rasi chart's" : "D" + varga} Lagna (${RASI[lag]}): recite its Navagraha shloka on ${REMEDY[wl].day}s — “${REMEDY[wl].shloka}” — and read its 108 names.`);
      // Commonsense precautions in the coming periods whose lords hold the topic back.
      const periods = (area?.dasa || []).filter((b) => (b.status === "now" || b.status === "coming") && b.active)
        .filter((b) => [b.maha, b.bhukti].some((n) => trouble.includes(NAMES.indexOf(n)))).slice(0, 2);
      periods.forEach((b) => precautions.push(`In the ${b.maha}–${b.bhukti} period (${b.status === "now" ? "running now" : "from " + b.start_date}): ${PRECAUTION[topic]}.`));
      if (!periods.length && key !== "good") precautions.push(`Generally: ${PRECAUTION[topic]}.`);
    }
    out.set(topic, { band: key, lean, label, total, text, plus, minus, remedies, precautions, source, trouble });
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
