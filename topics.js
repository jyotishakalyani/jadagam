// "By topic": regroups the natal readings (Janma rasi, grahas in bhavas, bhava lords) sentence by sentence.
// A sentence goes into every topic whose keywords it contains. A sentence with no keyword goes to the topic
// of the bhava (or the Janma rasi heading) it came from; if that gives none, to "Other".
// Dasa texts stay in their own tab, because they describe periods rather than the birth chart.
// The "If ..." sentences of the Grahas in bhavas and Bhava lords readings are judged against the chart first
// (conditions.js): kept as conclusions with their reasons when the condition holds, left out when it does not.
import { judgeText, dusthanaLine, BHAVA_KARAKA } from "./conditions.js?v=79";

export const TOPICS = [
  // Appearance: the body and looks. Personality: character traits only (fame and reputation go under Career).
  ["Appearance", /\b(appearance|handsome|beautiful|beauty|good[- ]looking|looks|attractive|complexion|complexioned|stature|tall|short-statured|dwarf\w*|physique|physical|body|bodied|well[- ]built|strongly built|medium build|stout|corpulent|fat|plump|thin|lean|slender|slim|muscular|robust|well[- ]proportioned|limbs|face|faced|features|forehead|nose|hair|hairy|curly|broad chest|broad-chested|shoulders|neck|eyes|lips|teeth|voice|gait|well-proportioned figure|fair-skinned|dark-skinned|ugly|deformed|pleasing looks|charming)\b/i],
  ["Personality", /\b(temperament|nature|natured|character|disposition|mind|minded|mental\w*|intelligen\w*|clever|shrewd|wise|wisdom|honest\w*|dishonest\w*|truthful|sincere|frank|straightforward|deceit\w*|proud|pride|courag\w*|bold|brave|fearless|timid|shy|confident|generous|kind|kind-hearted|cruel|selfish|liberal|religious|spiritual|pious|devot\w*|philosoph\w*|moral\w*|virtu\w*|righteous|sinful|charitable|speech|speaker|eloquen\w*|witty|tempered|temper|angry|anger|irritab\w*|aggressive|quarrel\w*|calm|quiet|patient|patience|impatient|gentle|polite|humble|modest|obedient|loyal|faithful|grateful|ungrateful|forgiving|affectionate|loving|passionate|sensual|lustful|romantic|emotional|sentimental|ambitio\w*|self-respect\w*|dignified|arrogan\w*|haughty|jealous|envious|greedy|miserly|thrifty|lazy|idle|sluggish|industrious|hard-?working|diligent|energetic|active|enthusias\w*|restless|anxious|worr\w*|cunning|talkative|sober|cheerful|happy-go-lucky|optimis\w*|pessimis\w*|fickle|stubborn|obstinate|determined|independent|sympath\w*|compassion\w*|helpful|artistic|music|poetry|fine arts|habits?|conduct|behaviour|behavior|outlook|impulsive|rash|hasty|adventurous|skilful|skillful|tactful|resourceful)\b/i],
  ["Education", /\b(educat\w*|learning|learned|scholar\w*|studies|study|studious|degree|school|college|university|knowledge|academic|literature|literary|sciences?|scientific|mathemat\w*|shastras?|vedas?|languages?|research)\b/i],
  ["Health", /\b(health\w*|disease\w*|diseased|illness\w*|ill-health|sick\w*|ailments?|fevers?|pains?|eyes?|eyesight|injur\w*|wounds?|accidents?|surgery|surgical|operation|diabet\w*|asthma|cancer|ulcers?|piles|rheumati\w*|bilious\w*|bile|consumption|tuberculosis|longevity|long-lived|short-lived|long life|short life|constitution|digestion|digestive|stomach|abdomen|heart|blood|skin|teeth|kidneys?|liver|lungs?|nervous|chronic|vitality|poison\w*|fractures?|paralysis|insanity|venereal|uterus|genitals?|generative|excretory|headaches?|death)\b/i],
  ["Wealth", /\b(wealth\w*|rich|riches|money|monetary|financ\w*|fortunes?|prosper\w*|poor|poverty|debts?|loans?|inherit\w*|legac\w*|treasures?|gold|jewel\w*|ornaments?|gains?|income|savings?|earn\w*|luxur\w*|affluen\w*|wealthy|precious stones|pearls|losses|loss of money|expenditure|expenses|extravagan\w*)\b/i],
  ["Career", /\b(careers?|professions?|professional|occupations?|jobs?|employ\w*|service|office|officers?|post|authority|government|rulers?|king|kings|minister|administrat\w*|politic\w*|rank|promotions?|appointments?|lawyer|doctor|physician|engineer|judge|military|army|police|educationist|diplomat|teacher|commander|leader|leadership|work|works|working|status|honours?|title|fame|famous|reputation|renown\w*|popular|popularity|respected|esteem)\b/i],
  ["Parents", /\b(father|fathers|mother|mothers|parents?|paternal|maternal)\b/i],
  ["Siblings", /\b(brothers?|sisters?|siblings?|co-?borns?)\b/i],
  ["Enemies", /\b(enem\w*|foes?|rivals?|opponents?|adversar\w*|competitors?|litigations?|lawsuits?|court|thie\w*|theft|robbers?|secret enemies|open enemies)\b/i],
  ["Business", /\b(business\w*|trade|trades|trading|traders?|merchant\w*|commerc\w*|speculat\w*|shops?|industr\w*|enterprises?|enterprising|agricultur\w*|cultivation|partnership|contracts?)\b/i],
  ["Housing", /\b(home|homes|residence|dwelling|landed|lands|land|propert\w*|buildings?|mansions?|estates?|domestic|own house|new house|house property|houses and lands)\b/i],
  ["Vehicles", /\b(vehicles?|conveyances?|cars?|carriages?|horses?|elephants?|motor|cattle)\b/i],
  ["Travel", /\b(travel\w*|journeys?|voyages?|abroad|foreign|pilgrim\w*|wander\w*|distant|far off|far-off|overseas|tours?|touring|exile)\b/i],
  // Not in the requested list, but these bhavas fill much of the text; kept so nothing is lost.
  ["Marriage", /\b(wife|wives|husbands?|marriage\w*|married|marry|marries|spouse|marital|conjugal|wedding|lovers?|love affairs)\b/i],
  ["Children", /\b(child|children|sons?|daughters?|progeny|offspring|grandsons?|grandchildren)\b/i],
];
export const TOPIC_NAMES = [...TOPICS.map(([n]) => n), "Other"];

// Topic of each bhava, used when a sentence has no keyword.
const BHAVA_TOPIC = { 1: "Personality", 2: "Wealth", 3: "Siblings", 4: "Housing", 5: "Children", 6: "Enemies",
  7: "Marriage", 8: "Health", 9: "Other", 10: "Career", 11: "Wealth", 12: "Travel" };
// Topic of each Janma rasi heading.
const HEADING_TOPIC = { "Mental Tendencies": "Personality", "Physical Tendencies": "Appearance", "General Tendencies": "Personality",
  "Specific Characteristics": "Personality", "Mental Qualities": "Personality", "Physical Attributes": "Appearance",
  "General State of Health": "Health", "Education and Profession": "Career", "Wealth and Inheritance": "Wealth",
  "Marriage and Married Life": "Marriage", "Travel and Journeys": "Travel", "Lucky Stone": "Other" };

const sentences = (t) => String(t || "").replace(/\s+/g, " ").trim().split(/(?<=[.;!?])\s+(?=[A-Z(])/).map((s) => s.trim()).filter((s) => s.length > 3);

// items: [{ text, source, fallback }] where fallback is a topic name. adjust(text) applies the Sex option.
// Returns Map topic -> [{ text, sources[] }], in TOPIC_NAMES order, duplicates merged.
export function byTopic(items, adjust = (t) => t) {
  const out = new Map(TOPIC_NAMES.map((n) => [n, new Map()]));
  for (const it of items) {
    for (const s of sentences(adjust(it.text))) {
      let hits = it.topic ? [it.topic] : TOPICS.filter(([, re]) => re.test(s)).map(([n]) => n); // it.topic: fixed topic
      if (!hits.length) hits = [it.fallback || "Other"];
      for (const h of hits) {
        const m = out.get(h), key = s.toLowerCase();
        if (m.has(key)) { const e = m.get(key); if (!e.sources.includes(it.source)) e.sources.push(it.source); }
        else m.set(key, { text: s, sources: [it.source], ...(it.neutral ? { neutral: true } : {}) });
      }
    }
  }
  return new Map([...out].map(([k, m]) => [k, [...m.values()]]));
}

// The natal readings of a chart as items for byTopic. With chart.judged (judgeGrahas) and the tables, the
// conditional sentences are resolved; the subject is the planet (Grahas in bhavas) or the lord of the bhava
// (Bhava lords). chart.dropped counts what was left out, for the note on the page.
const sfx = (h) => h + (h === 1 ? "st" : h === 2 ? "nd" : h === 3 ? "rd" : "th");
export function natalItems(chart, tables) {
  const pr = chart.predictions, items = [], J = chart.judged;
  const judge = (text, ctx) => {
    if (!J || !tables) return text;
    const r = judgeText(text, { chart, tables, J, ...ctx });
    chart.dropped = (chart.dropped || 0) + r.dropped.length;
    return r.text;
  };
  chart.dropped = 0;
  const lordOf = (h) => tables?.house_owners[(chart.lagna.sign + h - 1) % 12];
  pr.janma.forEach((j, n) => j.sections.forEach((s) =>
    items.push({ text: s.text, source: `Janma rasi${n ? " (2)" : ""}: ${s.heading}${HEADING_TOPIC[s.heading] === "Appearance" ? " (Chandra's rasi: for the body the Lagna leads)" : ""}`, fallback: HEADING_TOPIC[s.heading] || "Personality" })));
  chart.planets.forEach((p, i) => {
    const t = pr.planetsInHouses[i];
    if (t) items.push({ text: judge(t.text, { subject: p.id, subjectWho: p.name, karaka: BHAVA_KARAKA[p.house], house: p.house }),
      source: `${p.name} in H${p.house}`, fallback: BHAVA_TOPIC[p.house] });
  });
  pr.lords.forEach((l, h) => {
    const m = /\((\w+)\) in house (\d+)/.exec(l.heading);
    const source = m ? `Lord of H${h + 1} (${m[1]}) in H${m[2]}` : l.heading;
    const lord = lordOf(h + 1), w = lord != null ? chart.planets[lord].house : null;
    const text = lord == null ? l.text : judge(l.text, { subject: lord, subjectWho: `the ${sfx(h + 1)} lord ${chart.planets[lord].name}`,
      other: lordOf(w), karaka: BHAVA_KARAKA[h + 1], h: h + 1 });
    items.push({ text, source, fallback: BHAVA_TOPIC[h + 1] });
    const d = J && lord != null ? dusthanaLine(h + 1, J, lord) : "";
    if (d) items.push({ text: d, source, fallback: BHAVA_TOPIC[h + 1] });
  });
  return items;
}
