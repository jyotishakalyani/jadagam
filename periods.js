// The Vimsottari periods of the outlook, read by the strength of their lords (the Current Vimsottari Dasa panel).
// PyJHora's text for a mahadasa and bhukti is the same for every chart: a list of good and hard results. Here each
// result is sorted as good, hard or neutral, and the period is weighed for this chart:
//   the mahadasa lord (weight 1) and the bhukti lord (0.8) by Rath's tripod and their Real strength (dasas.js
//   vimsottariReading), their compound relationship (0.4); the transits through the period then move it by a
//   quarter of a point either way.
// A supportive period brings its good results forward and softens the hard ones, a testing period the reverse; how
// fully they come follows the strength of the two lords (the bhukti lord counting a little more). The classical rule is
// that a strong lord gives its good results in full and a weak one gives little; the weights are this site's own.
import { vimsottariReading } from "./dasas.js?v=73";

// Results that remove a trouble: good, although they name one.
const RELIEF = /\b(freedom from|free from|exemption from|disappear\w*|disappearance|destruction of enemies|decadence of enemies|victory|cessation|end the unfortunate|end of dependence|settlement of disputes|success (in|through) (litigations?|obstacles)|acquisition of lost|return from|happiness in the end|ultimate happiness|peace of mind|domestic happiness afterwards|bodily evils)\b/i;
const HARD = /\b(un(pleasant\w*|happi\w*|happy|success\w*|righteous|settled|rest)|anxi\w*|\w*aches?|pains?|painsin|troubles?|sick\w*|fears?|ſear|dread|death|loss|lose|danger\w*|risks?|suffer\w*|sorrows?|wander\w*|quarrels?|disputes?|contests|contentions|strife|discord\w*|thefts?|thieves|wasteful|waste|fail\w*|diseas\w*|dysentery|worries|ill-?health|ill(ness)?|ill-will|scandals?|enem(y|ies)|enmit\w*|foes|ailments?|displace\w*|accidents?|loans|ignoble|distress|depression|weak\w*|bad|ungrateful|disgrace|dishonour|disfavour|displeasure|criticism|affliction|affections? of|faint\w*|exhaustion|misgivings|anguish|ophthalmia|cheated|fatigue|addict\w*|addition to liquor|immoral|profitless|injur\w*|petulence|litigation|headlong|harsh|unfriendly|separation|eruptions?|swellings|boils|prohibited|decept\w*|deceiv\w*|jaundice|dropsy|fevers?|feverish|piles|rheumati\w*|bilious\w*|bile|heat|dislike|annoyance|violence|consumption|fistula|fissures|hurts?|evils?|falls|fretting|slander|poison\w*|odium|blame|opposition|heartache|inflammatory|sinking|misfortunes?|aimless|agony|many obstacles|obstruct\w*|difficult\w*|miscarriage|imprison\w*|bites?|wounds?|prostitutes?|dirty|hatred|liable|stranger to|reversal|downfall|destruction|aversion|adultery|funeral|forsake|calamit\w*|deprivation|collapses|damage|exile|atheistic|negligence|venereal|miserliness|schemes|loss of appetite|distaste|poor|servitude|gambling|betting|impotence|delirious|torments|languishes|colic|derangement|haemorrhage|disorders|cold affections|great need|mortgage|fraud\w*|disturbance|fatal|epidemic|no (ease|comforts|peace|good)|not? comforts|false\w*|suspicion|giddiness|personal hurts|unstability|defeat|malice|dissolute|bewilderment|culpable|estrangement|restraint|detention|peril|ruin|surgical|jealousy|indigestion|disappoint\w*|headaches|lacking|robbers|free-?booters|loses|neuralgic|jealous|pang|severe|widow\w*|divorce|heavy loss|no child\w*|melanchol\w*|commission of signs|showy|lust|mental (sufferings|trouble\w*|agony)|sufferings?|torments?|heavy sleep|leave)\b/i;
const GOOD = /\b(gains?|gained|gifts|benefits?|advantages?|favours?|favourable|success\w*|prosper\w*|wealth\w*|riches|money|plenty|plentiful|abundance|increase\w*|acquisition|accession|attainment|accomplish\w*|birth|marriages?|betrothal|marry|married|marital happiness|happy|happiness|healthy|health|respect|honour\w*|reputation|fame|good|new (clothes|clothing|education|knowledge|earnings)|clothes|clothings?|ornaments?|jewels?|vehicles?|learn\w*|learned|education\w*|knowledge|intellectual|virtuous|charit\w*|beneficence|auspicious|pilgrimages?|sacred|holy|worship\w*|religio\w*|meditation|observance|friends and relatives|relatives and friends|many friends|friendly|friends|employment|appointment|promotion|rank|power|patronage|comforts?|enjoy\w*|pleasures?|lands?|houses?|property|profits?|profitable|income|earnings|savings|trade|livelihood|music|reunion|communion|diligence|ease|contentment|relieved|public life|fortun\w*|crops|enterprises|devoted|charming|society|goodwill|precious|valuables|cattle|hospitality|adventures|successful|credit|power|ascendancy|legal power|private life)\b/i;

// The 81 texts are fixed, so what the words alone cannot settle is listed here. Pieces that carry on the result before
// them ("loss of property, fame and honour"), pieces that open the next one, results the words sort wrongly, and
// misprints of the source.
const CARRY_ON = new Set(["friends and well-wishers", "fame and honour", "children", "land", "family", "mother and children", "or enemies", "relatives and elders",
  "relatives and diseases", "robbers and foes", "fires or thieves and by arms", "foes and bad rulers", "belly and eyes", "wind or phlegm", "water products and clothing",
  "between lovers or in regard to marital affairs", "foreigners or people abroad and through warlike clan", "children and relatives", "wife and younger brothers",
  "master or the head of the family", "friends and the like"]);
const OPENS_NEXT = new Set(["if not married", "in the latter 12 months"]);
const KIND = { "no peace of mind": "hard", "mind filled with cares": "hard", "cutaneous effects": "hard", "honour at stake": "hard", "a witness in court": "hard",
  "going to court as witness": "hard", "difference of opinion with relations": "hard", "residence in a remote foreign land": "other", "litigations and dips in sacred rivers": "other",
  "bent on pleasure and passion": "other", "success or failure according to position of the Surya and the Chandra": "other", "heavy sleep": "other", "transfer or leave": "other", "showy": "other" };
const MISPRINTS = [[/\u017fear/g, "fear"], [/painsin/g, "pains in"], [/ralatives|reletives/g, "relatives"], [/piosonous/g, "poisonous"], [/petulence/g, "petulance"], [/\bbis people/g, "his people"],
  [/odium\.of/g, "odium of"], [/apparel money/g, "apparel, money"], [/dangers diseases/g, "dangers, diseases"], [/displacement from home accidents/g, "displacement from home, accidents"], [/of partner misgivings/g, "of partner, misgivings"]];

const CONDITION = /\s*\bif (?:the )?(?:Surya )?(?:is )?afflicted\b/i; // both texts with it speak of Surya, the bhukti lord
// text -> { good: [], hard: [], other: [] }; suryaAfflicted settles the two "if afflicted" results.
export function splitResults(text, suryaAfflicted = false) {
  const all = [], out = { good: [], hard: [], other: [] };
  let open = "";
  MISPRINTS.reduce((t, [a, b]) => t.replace(a, b), String(text || "")).replace(/\betc\.,?/g, "").replace(/\s+/g, " ").split(/[,;:.]\s*/).forEach((raw) => {
    let c = raw.trim().replace(/^(and|but)\s+/i, "");
    if (c.length < 3) return;
    if (CONDITION.test(c)) { if (!suryaAfflicted) return; c = c.replace(CONDITION, ""); }
    if (!/^(Mangal|Surya|Chandra|Guru|Shani|Rahu|Ketu|Budha|Shukra|God|Dharma)\b/.test(c)) c = c.charAt(0).toLowerCase() + c.slice(1);
    if (OPENS_NEXT.has(c)) { open = c + " "; return; }
    if (CARRY_ON.has(c) && all.length) { all[all.length - 1].text += ", " + c; return; }
    all.push({ text: open + c, kind: kindOf(c) }); open = "";
  });
  const seen = new Set();
  all.forEach((x) => { if (!seen.has(x.text)) { seen.add(x.text); out[x.kind].push(x.text); } });
  return out;
}
export function kindOf(c) {
  if (KIND[c]) return KIND[c];
  if (RELIEF.test(c)) return "good";
  return HARD.test(c) ? "hard" : GOOD.test(c) ? "good" : "other";
}

export const strengthWord = (s) => (s >= 70 ? "strong" : s >= 45 ? "middling" : "weak");
// Cuts of the period score. They sit inside those of the single lords (good from 1, hard from -0.5: dasas.js), so a
// period is never called testing while its lords read mixed and supportive and the rest is ordinary; tools/period_check.mjs prints the
// share of each tone on the 60 reference charts.
export const PERIOD_CUT = [0, 0.95];
export const periodTone = (s) => (s >= PERIOD_CUT[1] ? "good" : s <= PERIOD_CUT[0] ? "hard" : "mixed");

// One period b of the outlook ({ lords: [maha, bhukti], start, end, text, tt }) for this chart. rel: the two compound
// relationships added (0-8). transit: "good" | "mixed" | "hard" | null.
export function periodReading(chart, tables, b, { rel = 4, transit = null, lv } = {}) {
  const [m, k] = b.lords, R = chart.real, V = vimsottariReading(chart, tables, chart.dasha, (b.start + b.end) / 2, lv);
  if (!V || !R) return null;
  const S = Math.round(0.4 * R[m].score + 0.6 * R[k].score), word = strengthWord(S);
  const parts = [[V.maha.read.score, 1], [V.bhukti.read.score, 0.8]];
  if (m !== k) parts.push([(rel - 4) / 4, 0.4]);
  const score = parts.reduce((a, [s, w]) => a + s * w, 0) / parts.reduce((a, [, w]) => a + w, 0) + ({ good: 0.25, hard: -0.25 }[transit] || 0), tone = periodTone(score);
  const split = splitResults(b.text, !!chart.judged?.[0]?.afflicted);
  // Which results come forward: the tone decides, a mixed period leans with the strength of its lords, and strong lords
  // in a testing period bring both sides, not the hard one alone.
  const lean = tone === "mixed" ? (S >= 55 ? "good" : S < 45 ? "hard" : "") : tone === "hard" && word === "strong" ? "" : tone;
  return { maha: V.maha.read, bhukti: V.bhukti.read, fromMaha: V.bhukti.fromMaha, S, word, score, tone, lean, split };
}
