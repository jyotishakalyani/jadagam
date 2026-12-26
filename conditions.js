// Conditional readings judged against the chart. Many classical sentences in the Bhava lords and Grahas in
// bhavas readings say "If the 7th lord is weak, ...", "If afflicted, ..." or "... if Guru aspects the Chandra".
// Instead of listing every possibility, each such sentence is checked here: the graha (or bhava) it speaks of
// is judged, and the sentence is kept as a conclusion with its reasons when the condition holds, or left out
// when it does not. Sentences whose condition cannot be judged from the birth chart (a dasa running, being
// married, other combinations, Gulika, shashtyamsa ...) stay as they are. This is the site's own synthesis of
// standard Parashari rules, not a PyJHora feature.
//
// Strength score of a graha (the same weights as vargaread.js, plus a positional-strength term):
//  - dignity in the rasi chart: exalted +2, own +1.5, friend +0.5, neutral 0, enemy -0.5, debilitated -2;
//  - its bhava from the Lagna: kendra (1, 4, 7, 10) or trikona (5, 9) +1, 2nd or 11th +0.5, 6th, 8th, 12th -1;
//  - its nakshatra: half the dignity of the nakshatra lord, and -0.5 if that lord is in a dusthana;
//  - its navamsa (D9): half its dignity there; +0.75 if vargottama;
//  - combust -1;
//  - grahas with it (same rasi) or aspecting it: each natural benefic +0.5, each malefic -0.5;
//  - shadbala (Surya..Shani): pass { shadbala } to judgeGrahas, an array by graha id of { rupas, ratio, cheshta }
//    (shadbala.js grahas: ratio = rupas over the required rupas). The term is (ratio - 1) x 1.5, between -1 and +1.
//    The site passes it (app.js). Without it (or where the Sun does not rise or set that day) a provisional
//    sthana bala is used instead: uchcha bala (60 virupas at deep exaltation, 0 at deep debilitation), kendradi
//    bala (kendra 60, panapara 30, apoklima 15) and ojayugma bala (15 each in the rasi and navamsa: Chandra and
//    Shukra in even rasis, the others in odd ones). 15..150 virupas, mapped to -0.75..+0.75 around 82.5.
// On the site the Real strength then takes the place of this score (strength.js applyRealStrength).
// Strong at 1.5 or more, weak at -0.5 or less, moderate between. Afflicted: at least one malefic influence and
// more malefic than benefic ones (or debilitated or combust with any malefic). Severely afflicted: two or more
// malefics outnumbering the benefics, or Rahu or Ketu with it plus another malefic. Well disposed: strong, or
// not weak with benefic influence and none malefic. Moderate (for "if moderate", "if ordinary"): neither
// afflicted nor well disposed.
//
// The rule of PVR Narasimha Rao (Vedic Astrology: An Integrated Approach, ch. 7): a weak lord of a dusthana
// (6, 8, 12) is good, as the obstacles of that bhava are overcome easily, and a strong one brings trouble.
// The Bhava lords reading of H6, H8 and H12 gets a line saying so (dusthanaLine), and a "weak" or "strong"
// in its conditions says so too.
import { NAKSHATRAS, navamsaOf } from "./engine.js?v=74";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const STAR_LORD = [8, 5, 0, 1, 2, 7, 4, 6, 3]; // Vimsottari order from Ashwini
const ASPECTS = { 2: [4, 7, 8], 4: [5, 7, 9], 6: [3, 7, 10] };
const DIGNITY = { 4: ["exalted", 2], 5: ["in its own rasi", 1.5], 3: ["in a friend's rasi", 0.5], 2: ["in a neutral rasi", 0],
  1: ["in an enemy's rasi", -0.5], 0: ["debilitated", -2] };
const DIG9 = { 4: "exalted", 5: "in its own rasi", 3: "in a friend's rasi", 2: "in a neutral rasi", 1: "in an enemy's rasi", 0: "debilitated" };
const DEEP_EX = [10, 33, 298, 165, 95, 357, 200]; // PyJHora const.planet_deep_exaltation_longitudes
const NATURAL_MALEFIC = new Set([0, 2, 6, 7, 8]);
const KENDRA = [1, 4, 7, 10], TRIKONA = [1, 5, 9], DUSTHANA = [6, 8, 12];
const ORD = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh", "twelfth"];
const ord = (n) => n + (n === 1 ? "st" : n === 2 ? "nd" : n === 3 ? "rd" : "th");
const list = (a, w = "and") => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + ` ${w} ` + a[a.length - 1]);
const fmt = (x) => (x > 0 ? "+" : x < 0 ? "−" : "") + Math.abs(Math.round(x * 4) / 4);
const placeScore = (h) => (KENDRA.includes(h) || TRIKONA.includes(h) ? 1 : [2, 11].includes(h) ? 0.5 : DUSTHANA.includes(h) ? -1 : 0);
const placeWord = (h) => (h === 1 ? "in the Lagna (a kendra and a trikona)" : KENDRA.includes(h) ? `in H${h}, a kendra`
  : TRIKONA.includes(h) ? `in H${h}, a trikona` : DUSTHANA.includes(h) ? `in H${h}, a dusthana` : `in H${h}`);
const arc = (a, b) => { const d = (((a - b) % 360) + 360) % 360; return d > 180 ? 360 - d : d; };
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

// Provisional sthana bala in virupas (Surya..Shani), from dignity and placement only.
export function sthanaProxy(p) {
  if (p.id > 6) return null;
  const uchcha = (180 - arc(p.lon, DEEP_EX[p.id])) / 3;
  const kendradi = KENDRA.includes(p.house) ? 60 : [2, 5, 8, 11].includes(p.house) ? 30 : 15;
  const even = p.id === 1 || p.id === 5, oj = (s) => ((s % 2 === 1) === even ? 15 : 0);
  const ojayugma = oj(p.sign) + oj(navamsaOf(p.lon));
  return { uchcha, kendradi, ojayugma, total: uchcha + kendradi + ojayugma };
}

// Judge every graha of a chart. chart.found (yogas.js) gives the benefics; tables: data/tables.json.
// opts.shadbala: the hook for the full shadbala (see the top of this file).
export function judgeGrahas(chart, tables, opts = {}) {
  const S = tables.house_strengths_of_planets, owners = tables.house_owners;
  const benefics = new Set((chart.found?.benefics || [4, 5]).filter((p) => typeof p === "number"));
  const P = chart.planets, L = chart.lagna.sign;
  const lordOf = (h) => owners[(L + h - 1) % 12];
  const lagna9 = navamsaOf(chart.lagna.lon);
  return P.map((p) => {
    const parts = [], reasons = [], part = {}; // part: the same terms by name, for strength.js realStrength
    const code = S[p.id][p.sign], [dw, ds] = DIGNITY[code];
    parts.push(ds); reasons.push(`${dw} in ${RASI[p.sign]}`); part.dignity = ds; part.retro = !!p.retro;
    parts.push(placeScore(p.house)); reasons.push(placeWord(p.house)); part.place = placeScore(p.house);
    const nl = STAR_LORD[NAKSHATRAS.indexOf(p.nakshatra) % 9], q = P[nl];
    if (nl !== p.id) {
      const [nw, ns] = DIGNITY[S[nl][q.sign]], nd = DUSTHANA.includes(q.house);
      parts.push(ns / 2 - (nd ? 0.5 : 0)); part.star = ns / 2 - (nd ? 0.5 : 0);
      reasons.push(`in ${p.nakshatra}, the nakshatra of ${NAMES[nl]}, which is ${nw}${nd ? ` in H${q.house}` : ""}`);
    } else reasons.push(`in its own nakshatra ${p.nakshatra}`);
    const n9 = navamsaOf(p.lon), code9 = S[p.id][n9];
    parts.push(DIGNITY[code9][1] / 2); reasons.push(`${DIG9[code9]} in the navamsa`); part.navamsa = DIGNITY[code9][1] / 2;
    if (n9 === p.sign) { parts.push(0.75); reasons.push("vargottama"); part.vargottama = 0.75; }
    const combust = !!chart.combustRetro?.some((c) => c.id === p.id && c.combust);
    if (combust) { parts.push(-1); reasons.push("combust"); part.combust = -1; }
    const sb = opts.shadbala?.[p.id], sp = sthanaProxy(p);
    if (sb && Number.isFinite(sb.ratio)) {
      parts.push(clamp((sb.ratio - 1) * 1.5, -1, 1)); part.bala = clamp((sb.ratio - 1) * 1.5, -1, 1); part.shadbala = sb;
      reasons.push(`shadbala ${sb.rupas?.toFixed?.(2) ?? ""} rupas, ${sb.ratio.toFixed(2)} of the required`);
    } else if (sp) {
      parts.push(clamp(((sp.total - 82.5) / 67.5) * 0.75, -0.75, 0.75)); part.bala = clamp(((sp.total - 82.5) / 67.5) * 0.75, -0.75, 0.75);
      reasons.push(`sthana bala ${Math.round(sp.total)} virupas (uchcha ${Math.round(sp.uchcha)}, kendradi ${sp.kendradi}, ojayugma ${sp.ojayugma})`);
    }
    const withIt = P.filter((o) => o.id !== p.id && o.sign === p.sign).map((o) => o.id);
    const aspectedBy = P.filter((o) => o.id !== p.id && o.sign !== p.sign
      && (ASPECTS[o.id] || [7]).some((k) => (o.sign + k - 1) % 12 === p.sign)).map((o) => o.id);
    const inf = [...withIt.map((id) => [id, "with it"]), ...aspectedBy.map((id) => [id, "aspecting it"])];
    const good = inf.filter(([id]) => benefics.has(id)), bad = inf.filter(([id]) => !benefics.has(id));
    inf.forEach(([id]) => parts.push(benefics.has(id) ? 0.5 : -0.5));
    if (bad.some(([id]) => id === 7) && bad.some(([id]) => id === 8)) parts.push(0.5); // the node pair counts once
    part.influence = inf.reduce((a, [id]) => a + (benefics.has(id) ? 0.5 : -0.5), 0) + (bad.some(([id]) => id === 7) && bad.some(([id]) => id === 8) ? 0.5 : 0);
    part.good = good.map(([id, how]) => `${NAMES[id]} ${how}`); part.bad = bad.map(([id, how]) => `${NAMES[id]} ${how}`);
    const infWords = [good.length ? `helped by ${list(good.map(([id, how]) => `${NAMES[id]} ${how}`))}` : "",
      bad.length ? `afflicted by ${list(bad.map(([id, how]) => `${NAMES[id]} ${how}`))}` : ""].filter(Boolean);
    reasons.push(...infWords);
    const score = parts.reduce((a, b) => a + b, 0);
    // The short form used inside sentences: rasi dignity, bhava, the striking navamsa facts, combustion,
    // sthana (or shad) bala and the influences.
    const brief = [reasons[0], reasons[1]];
    if (n9 === p.sign) brief.push("vargottama"); else if ([0, 4, 5].includes(code9)) brief.push(`${DIG9[code9]} in the navamsa`);
    if (combust) brief.push("combust");
    const bala = reasons.find((r) => /^(sthana bala|shadbala)/.test(r)); if (bala) brief.push(bala.replace(/ \(uchcha.*\)$/, ""));
    brief.push(...infWords);
    // Rahu and Ketu are always opposite: one with a graha means the other aspects it. They count once here.
    const nodeWith = withIt.some((id) => id === 7 || id === 8);
    const nBad = bad.length - (bad.some(([id]) => id === 7) && bad.some(([id]) => id === 8) ? 1 : 0), nGood = good.length;
    const malWith = bad.some(([, how]) => how === "with it");
    // Afflicted: malefics outnumber benefics, and a malefic joins it, or two malefics act on it, or it is
    // also debilitated or combust. A single malefic aspect alone is not counted as affliction.
    const afflicted = nBad > nGood && (malWith || nBad >= 2 || code === 0 || combust);
    const severe = afflicted && ((nBad >= 2 && nBad - nGood >= 2) || (nodeWith && nBad >= 2) || (code === 0 && nBad >= 2));
    const verdict = score >= 1.5 ? "strong" : score <= -0.5 ? "weak" : "moderate";
    const wellDisposed = !afflicted && (verdict === "strong" || (verdict !== "weak" && good.length > 0 && !bad.length));
    const owns = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((h) => lordOf(h) === p.id);
    return { id: p.id, sign: p.sign, house: p.house, lon: p.lon, n9, h9: ((n9 - lagna9 + 12) % 12) + 1, code, code9,
      combust, score, verdict, afflicted, severe, wellDisposed, starLord: nl, part, nak: p.nakshatra,
      withIt, aspectedBy, good: good.map(([id]) => id), bad: bad.map(([id]) => id), owns,
      infWords: infWords.join(" and ") || "with no graha joining or aspecting it",
      reasons: `${reasons.join(", ")}, score ${fmt(score)}`, brief: `${brief.join(", ")}, score ${fmt(score)}` };
  });
}

// ------------------------------------------------------------------ reading the condition of a sentence
// Conditions that the birth chart alone cannot settle: the sentence is kept as written.
const NOT_JUDGED = /\b(dasa|dasha|bhukti|period|unmarried|married|female|male|woman|man|maraka|longevity|in service|yogas?|asubhayogas|shashtyamsa|gulika|hermaphrodite|feminine|masculine|favourable combinations|favourable configurations|alleviating|anything to do|related to one another|flank|janma nakshatra|positions are adverse|dispositions are adverse|navamsa sign held|saturnine|rasi and navamsa|the sign is|sign is common|this combination|transit|age|exchange of)\b/i;

const RASI_RE = RASI.map((r) => r.toLowerCase()).join("|");

// Rewrite a condition into tokens: @g<id>[:<house it lords>], @gsand[..]/@gsor[..], @h<n>, @hsor[..], @r<n>,
// @rsor[..], @ben, @mal, @nl (the navamsa Lagna).
function tokenize(cond, ctx) {
  let c = " " + cond.toLowerCase().replace(/\([^)]*\)/g, " ").replace(/[‘’`]/g, "'").replace(/[—–-]/g, " ").replace(/\s+/g, " ") + " ";
  const R = (re, f) => { c = c.replace(re, f).replace(/\s+/g, " "); };
  R(/\b(?:if|either)\b/g, " "); R(/\s+/g, " ");
  // "In the Navamsa, the 6th lord is debilitated and ... exalted": the states are read in the navamsa.
  if (/^ in (?:the )?navamsa,? /.test(c)) { c = c.replace(/^ in (?:the )?navamsa,? /, " ").replace(/\b(debilitated|exalted)\b/g, "$1 in navamsa"); }
  R(/\bfavourably combined and associated\b/g, "well disposed");
  R(/\bthere (?:is|are) (?:both )?afflictions? and benefic influences on\b/g, "mixed on");
  R(/\bthere (?:is|are) afflictions? to\b/g, "afflicted on");
  R(/\b(however|further|also|otherwise|rendered|thus|then|generally|both|in such a case|as above|such a|well-|anything)\b/g, (w) => (w === "well-" ? "well " : " "));
  R(/\bhappens? to be\b/g, "is"); R(/\b(are|be|was|were)\b/g, "is");
  R(/\b(\d{1,2})\s?(?:st|nd|rd|th)\b/g, "#$1");
  R(new RegExp(`\\b(${ORD.join("|")})\\b`, "g"), (w) => "#" + (ORD.indexOf(w) + 1));
  R(/\bnavamsa lagna\b/g, "@nl"); R(/\bfrom navamsa\b/g, "from @nl");
  R(/\bin (?:his|its|her) own navamsa\b/g, "in ownnav");
  R(/\bmalefic constellation\b/g, "malcon"); R(/\b(?:unfriendly|inimical|enemy's) constellation\b/g, "unfcon");
  R(/\b(?:unfriendly|inimical|enemy'?s?) sign\b/g, "enemysign");
  R(/\bbeneficially aspected or associated\b/g, "influenced by @ben");
  R(/\bassociates with or is aspected by\b/g, "influenced by");
  R(/\bby aspect or association\b/g, " ");
  R(/\bthe affliction is (?:severe|heavy)\b/g, "@subj is severely afflicted");
  R(/\b(?:severely|badly|heavily) afflicted by the nodes and (?:other )?malefics\b/g, "severely afflicted by @gsor[7_8]");
  R(/\bthe nodes\b/g, "@gsor[7_8]");
  R(/\bthe lagna and (#\d+) lords?\b/g, "the lords of lagna and $1");
  if (ctx.house) R(/\b(?:the|this) house\b/g, `the #${ctx.house} house`);
  R(/\bis a benefic\b/g, "is natben");
  const L = (h) => (h === "lagna" || h === "ascendant" ? 1 : Number(h.slice(1)));
  const G = (h) => `@g${ctx.lordOf(h)}:${h}`;
  R(/\blords of (lagna|#\d+) and (lagna|#\d+)/g, (m, a, b) => `${G(L(a))} and ${G(L(b))}`);
  R(/(?<![\w@])(?:the )?#(\d+) (and|or) (?:the )?#(\d+) lords?\b/g, (m, a, w, b) => `${G(+a)} ${w} ${G(+b)}`);
  R(/\b(?:the )?lord of (?:the )?(lagna|ascendant|#\d+)(?: house| bhava)?/g, (m, h) => G(L(h)));
  R(/(?<![\w@])(?:the )?#(\d+) lord\b/g, (m, h) => G(+h));
  R(/\b(lagnadhipathi|lagnadhipati|lagna lord|ascendant lord)\b/g, () => G(1));
  if (ctx.other != null) R(/\beither of the lords\b/g, `@gsor[${ctx.subject}_${ctx.other}]`);
  R(/\b(?:the )?karaka(?: shukra)?\b/g, ctx.karaka != null ? `@g${ctx.karaka}` : "karaka");
  R(/\b(?:the )?(surya|chandra|mangal|budha|guru|shukra|shani|rahu|ketu)\b(?:, the natural significator of \w+,?)?/g,
    (m, n) => "@g" + NAMES.findIndex((x) => x.toLowerCase() === n));
  R(/\b(?:the lord|lord|the planet|him|he|it)\b/g, "@subj");
  R(/\b(?:a |the )?benefic planets?\b|\b(?:the )?benefics\b|\ba benefic\b/g, "@ben");
  R(/\b(?:a |the )?malefic planets?\b|\b(?:the )?(?:afflicted |other )?malefics\b|\ba malefic\b/g, "@mal");
  R(/\b(?:a |an )?(?:kendra or trikona|trine or quadrant|quadrant or trine|kendra or a trikona)\b/g, "@hsor[1_4_5_7_9_10]");
  R(/\b(?:a |an )?(?:kendra|quadrant)\b/g, "@hsor[1_4_7_10]"); R(/\b(?:a |an )?(?:trikona|trine)\b/g, "@hsor[1_5_9]");
  R(/\b(?:chara rasi|movable sign|movable)\b/g, "movable"); R(/\b(?:fixed sign|fixed)\b/g, "fixed");
  R(/\b(?:common sign|dual sign|common|dual)\b/g, "dual");
  R(/(?<![\w@])(?:the )?(#\d+|lagna|ascendant)(?: house| bhava)?\b/g, (m, h) => "@h" + L(h));
  R(new RegExp(`\\b(${RASI_RE})\\b`, "g"), (m, r) => "@r" + RASI.findIndex((x) => x.toLowerCase() === r));
  R(/\bthe (?=@)/g, "");
  R(/\bthere is (?:a )?(?=@g)/g, "");
  R(/ from @h1\b/g, "");
  R(/ who (?:joins|is in|occupies) (@h\S+) with (@g\S+) is /g, " is in $1 and with $2 and is ");
  R(/\b(mixed|afflicted) on (@g\S+)/g, "$2 is $1");
  // Lists of grahas, bhavas and rasis become one token.
  const lists = (kind) => {
    const t = `@${kind}\\d+(?::\\d+)?`;
    R(new RegExp(`(${t})((?:,? ${t})*),? (and|or) (${t})`, "g"), (m, a, mid, w, b) => {
      const ids = [a, ...(mid.match(new RegExp(t, "g")) || []), b].map((x) => x.slice(1 + kind.length));
      return `@${kind}s${w}[${ids.join("_")}]`;
    });
  };
  lists("g"); lists("h"); lists("r");
  // "X joins Y in H", "fortified in H", "occupies H in exaltation": a second clause.
  R(/\b((?:joins|with|conjoins?|combines? with|conjoined with|in conjunction with)\s+@\S+)\s+in\s+(@h\S+)/g, "$1 and in $2");
  R(/(@g\S+) in (@h\S+)(?: house)? is /g, "$1 is in $2 and is ");
  R(/\b(well fortified|fortified|strong|strongly disposed|weak|well disposed|ill disposed|favourably disposed|beneficially disposed|favourably placed|well placed|severely afflicted|afflicted|exalted|debilitated|unfcon|malcon)\s+in\s+(@h\S+)/g, "$1 and in $2");
  R(/(@g\S+) in (@h\S+)(?: house)?/g, "$1 and in $2");
  R(/(@h\S+(?: house)?)\s+in (exaltation|strength)\b/g, (m, h, w) => `${h} and ${w === "exaltation" ? "exalted" : "strong"}`);
  R(/(@h\S+(?: house)?)\s+((?:with|in conjunction with|joined by|conjoined with) \S+)/g, "$1 and $2");
  R(/(@h\d+)(?: house)?\s+(beneficially|favourably)\b(?! (?:disposed|placed|combined|aspected))/g, "$1 and well disposed");
  R(/\b((?:with|joins?|in conjunction with)) (weak|strong|afflicted|exalted|debilitated) (@g\S+)/g, "$1 $3 and $3 is $2");
  R(/@gsand\[(\d+(?::\d+)?)_(\d+(?::\d+)?)\] (?:conjoin|combine|join)(?: in (@h\S+))?(?!\s*@g)/g, (m, a, b, h) => `@g${a} with @g${b}${h ? " and in " + h : ""}`);
  R(/(?<![\w@])#3 other planets conjoin (@g\S+)/g, "$1 has3conj");
  return c.replace(/\s+/g, " ").trim();
}

// State words for a graha.
const STATES = [
  ["severe", /^(?:severely|badly|heavily) afflicted$/],
  ["afflicted", /^(?:afflicted|under affliction|comes under affliction|affected|afflicted by @mal|ill afflicted)$/],
  ["weakAffl", /^weak and afflicted$/],
  ["weak", /^(?:very )?(?:weak|weakened|powerless)$/],
  ["strong", /^(?:very )?(?:strong|strongly disposed|powerful|fortified|well fortified|in strength|in good strength)$/],
  ["debil9", /^(?:debilitated|depressed) in (?:the )?navamsa$/],
  ["debil", /^(?:debilitated|depressed|neecha)(?: in rasi)?$/],
  ["exalt9", /^exalted in (?:the )?navamsa$/],
  ["exalt", /^(?:exalted|in exaltation)$/],
  ["combust", /^(?:combust|eclipsed)$/],
  ["enemysign", /^in an? enemysign$/],
  ["dignity", /^in dignity$/],
  ["ownnav", /^in ownnav$/],
  ["natben", /^natben$/],
  ["good", /^(?:well|favourably|favorably|beneficially) (?:disposed|placed|associated|aspected|combined(?: and associated)?)$|^(?:beneficially|favourably|favorably)$|^benefic$|^well placed$|^favourably combined and associated$/],
  ["bad", /^(?:unfavourably|unfavorably|ill|badly|evilly|adversely) (?:disposed|placed)$|^ill disposed$|^malefic$/],
  ["moderate", /^(?:moderate|moderately good|moderately placed|ordinary|moderately disposed)$/],
  ["waxing", /^waxing$/], ["waning", /^waning$/],
  ["malcon", /^in (?:a )?malcon$|^occupies (?:a )?malcon$/], ["unfcon", /^in (?:an? )?unfcon$/],
  ["has3conj", /^has3conj$/], ["mixed", /^mixed$/],
];
const HOUSE_STATES = [
  ["afflicted", /^(?:afflicted|under affliction|comes under affliction|affected)$/],
  ["good", /^(?:well|favourably|favorably|beneficially) disposed$|^beneficially$/],
  ["movable", /^(?:a )?movable$/], ["fixed", /^(?:a )?fixed$/], ["dual", /^(?:a )?dual$/],
];
const CONJ = /^(?:with|joins?|joined (?:with|by)|conjoins?(?: with)?|conjoined with|in conjunction with|combines? with|associated with|associates with|in association with)\s+(@\S+)$/;
const PLACE = /^(?:in|occupies|placed in|joins|posited in|situated in|in strength in)\s+(@hs\w*\[[\d_]+\]|@h\d+)(?: house| houses)?(?: navamsa)?(\s+in (?:the )?navamsa)?(?:\s+from (@nl|@g\S+))?(\s+in (?:the )?navamsa)?$/;

const ids = (tok) => { // the graha ids in a token, and whether all or any of them must meet it
  let m = /^@gs(and|or)\[([\d:_]+)\]$/.exec(tok);
  if (m) return { all: m[1] === "and", ids: m[2].split("_").map((x) => x.split(":")) };
  m = /^@g(\d+)(?::(\d+))?$/.exec(tok);
  return m ? { all: true, ids: [[m[1], m[2]]] } : null;
};
const houses = (tok) => {
  let m = /^@hs(?:and|or)?\[([\d_]+)\]$/.exec(tok);
  if (m) return m[1].split("_").map(Number);
  m = /^@h(\d+)$/.exec(tok); return m ? [Number(m[1])] : null;
};
const rasis = (tok) => {
  let m = /^@rs(?:and|or)\[([\d_]+)\]$/.exec(tok);
  if (m) return m[1].split("_").map(Number);
  m = /^@r(\d+)$/.exec(tok); return m ? [Number(m[1])] : null;
};

// Parse one segment ("@g3:7 is weak", "aspected by @g4", "@mal afflict @g6:10", "@h7 is movable").
// Returns { subj, kind, obj, neg, ... } or null.
function parseSeg(seg) {
  let s = seg.trim(), neg = false;
  const sm = /^(@gs(?:and|or)\[[\d:_]+\]|@g\d+(?::\d+)?|@hs(?:and|or)?\[[\d_]+\]|@h\d+|@ben|@mal|@subj)(?:\s+|$)/.exec(s);
  let subj = sm ? sm[1] : null;
  if (sm) s = s.slice(sm[0].length);
  s = s.replace(/^(?:is |has been )/, "").replace(/^(?:is )/, "");
  if (/^not /.test(s)) { neg = true; s = s.slice(4); }
  if (/^does not /.test(s)) { neg = true; s = s.slice(9); }
  if (!s) return { subj, kind: "lone", neg };
  for (const [k, re] of STATES) if (re.test(s)) return { subj, kind: "state", state: k, neg };
  for (const [k, re] of HOUSE_STATES) if (re.test(s)) return { subj, kind: "hstate", state: k, neg };
  let m = /^(@r\S+)$/.exec(s); if (m) return { subj, kind: "rasi", obj: m[1], neg };
  m = PLACE.exec(s);
  if (m) return { subj, kind: "place", obj: m[1], nav: !!(m[2] || m[4]) || m[3] === "@nl" || /navamsa/.test(s), from: m[3] && m[3] !== "@nl" ? m[3] : null, neg };
  m = CONJ.exec(s);
  if (m && /^@(ben|mal)$/.test(subj || "") && !/^@h/.test(m[1])) return { subj: m[1], kind: "conj", obj: subj, neg, agent: true };
  if (m) return { subj, kind: /^@h/.test(m[1]) ? "place" : "conj", obj: m[1], neg };
  m = /^aspected by (@\S+)$/.exec(s); if (m) return { subj, kind: "asp", obj: m[1], neg };
  m = /^(?:influenced by|under the influence of) (@\S+)$/.exec(s); if (m) return { subj, kind: "infl", obj: m[1], neg };
  m = /^(severely |badly |heavily )?afflicted by (@\S+)$/.exec(s); if (m) return { subj, kind: "afflBy", obj: m[2], severe: !!m[1], neg };
  m = /^weaker than (@\S+)$/.exec(s); if (m) return { subj, kind: "weaker", obj: m[1], neg };
  m = /^the afflicting planet$/.exec(s); if (m) return { subj, kind: "afflicter", neg };
  m = /^exchange signs$/.exec(s); if (m) return { subj, kind: "exchange", neg };
  m = /^(@g\d+)$/.exec(s); if (m && subj && /^@g\d+:\d+$/.test(subj)) return { subj, kind: "identity", obj: m[1], neg };
  // Agent forms: the subject acts on the object ("@g6 aspects @g6:10", "@mal afflict @h10", "@ben join @g7:8").
  m = /^(aspects?|afflicts?|joins?|conjoins?|influences?|combines? with|associates? with|is with|with)(?:\s+(@\S+))?$/.exec(s);
  if (m && subj) {
    const verb = m[1].replace(/s$/, "").replace(/ with$/, "");
    const obj = m[2] || "@subj";
    if (/^@h/.test(obj) && /^(join|is|conjoin)$/.test(verb)) return { subj, kind: "place", obj, neg };
    const kind = verb === "aspect" ? "asp" : verb === "afflict" ? "afflBy" : verb === "influence" ? "infl" : "conj";
    return { subj: obj, kind, obj: subj, neg, agent: true };
  }
  return null;
}

// Split a condition into segments joined by "and"/"or" (commas count as the list's word).
function segments(tok) {
  const commaWord = / or /.test(tok) && !/ and /.test(tok) ? "or" : "and";
  const out = [];
  let word = "and";
  for (const piece of tok.split(/\s*(,|\bbut\b|\band\b|\bor\b)\s*/)) {
    if (!piece) continue;
    if (piece === ",") { word = commaWord; continue; }
    if (piece === "and" || piece === "but") { word = "and"; continue; }
    if (piece === "or") { word = "or"; continue; }
    out.push({ word, text: piece }); word = "and";
  }
  return out;
}

// Name of a graha in a reason.
function nameOf(ref, ctx) {
  const [id, h] = Array.isArray(ref) ? ref : [ref];
  const n = NAMES[Number(id)];
  if (h != null) return Number(h) === 1 ? `the Lagna lord ${n}` : `the ${ord(Number(h))} lord ${n}`;
  if (Number(id) === ctx.subject && ctx.subjectWho) return ctx.subjectWho;
  return n;
}
const verdictWord = (g) => (g.verdict === "strong" ? "strong" : g.verdict === "weak" ? "weak" : "of moderate strength");
const dusNote = (g, ctx, ref) => {
  const named = ref?.[1] != null ? Number(ref[1]) : g.id === ctx.subject ? ctx.h : null;
  if (!DUSTHANA.includes(named)) return "";
  const dus = g.owns.filter((h) => DUSTHANA.includes(h));
  if (!dus.length || g.owns.includes(1) || g.verdict === "moderate") return "";
  return g.verdict === "weak" ? `, which for a lord of ${list(dus.map((h) => "H" + h))} is good by Narasimha Rao's rule: the obstacles are overcome easily`
    : `, which for a lord of ${list(dus.map((h) => "H" + h))} brings trouble by Narasimha Rao's rule`;
};

// Evaluate one parsed atom on one graha (or bhava). Returns { ok, why } or null.
function atom(a, ref, ctx) {
  const J = ctx.J, P = ctx.chart.planets;
  if (a.kind === "hstate" || a.kind === "rasi" || (/^@h/.test(a.subj || "") && ["state", "asp", "afflBy", "infl", "conj"].includes(a.kind))) {
    const hs = houses(a.subj || ""); if (!hs) return null;
    const res = hs.map((h) => houseAtom(a, h, ctx)); if (res.some((r) => !r)) return null;
    return { ok: res.every((r) => r.ok), why: res.map((r) => r.why).join(" — ") };
  }
  const g = J[Number(ref[0])], who = nameOf(ref, ctx);
  if (!g) return null;
  const inflOf = (o) => [...g.withIt, ...g.aspectedBy].includes(o);
  const pl = (h) => ({ "is with": "are with", aspects: "aspect", influences: "influence", afflicts: "afflict" }[h] || h);
  const sg = (h) => ({ "is with": "joins", aspects: "aspects", influences: "influences", afflicts: "afflicts" }[h] || h);
  const objIds = (tok, test, how) => {
    if (tok === "@ben" || tok === "@mal") {
      const ben = tok === "@ben", word = ben ? "benefic" : "malefic";
      const b = [...new Set([...g.withIt, ...g.aspectedBy])].filter((o) => ctx.benefics.has(o) === ben && test(o));
      return { ok: b.length > 0, why: b.length ? `the ${word}${b.length > 1 ? "s" : ""} ${list(b.map((o) => NAMES[o]))} ${b.length > 1 ? pl(how) : how} ${who}` : `no ${word} ${sg(how)} ${who}` };
    }
    const t = tok === "@subj" ? { all: true, ids: [[ctx.subject]] } : ids(tok);
    if (!t) return null;
    const r = t.ids.map(([o]) => Number(o)).filter((o) => o !== g.id).map((o) => ({ o, ok: test(o) }));
    if (!r.length) return null;
    const ok = t.all ? r.every((x) => x.ok) : r.some((x) => x.ok);
    const yes = r.filter((x) => x.ok).map((x) => NAMES[x.o]), no = r.filter((x) => !x.ok).map((x) => NAMES[x.o]);
    const base = (h) => ({ "is with": "join", aspects: "aspect", influences: "influence", afflicts: "afflict" }[h] || h);
    return { ok, why: [yes.length ? `${list(yes)} ${yes.length > 1 ? pl(how) : how} ${who}` : "", no.length && !(ok && !t.all) ? `${list(no, "or")} does not ${base(how)} ${who}` : ""].filter(Boolean).join(", ") };
  };
  switch (a.kind) {
    case "state": {
      const st = a.state;
      const strengthWhy = `${who} is ${verdictWord(g)} (${g.brief})${dusNote(g, ctx, ref)}`;
      if (st === "weak") return { ok: g.verdict === "weak", why: strengthWhy };
      if (st === "strong") return { ok: g.verdict === "strong", why: strengthWhy };
      if (st === "weakAffl") return { ok: g.verdict === "weak" && g.afflicted, why: strengthWhy };
      if (st === "afflicted") return { ok: g.afflicted, why: g.afflicted ? `${who} is afflicted: ${g.infWords}` : `${who} is not afflicted: ${g.infWords}` };
      if (st === "severe") return { ok: g.severe, why: g.severe ? `${who} is severely afflicted: ${g.infWords}` : `${who} is not severely afflicted: ${g.infWords}` };
      if (st === "good") return { ok: g.wellDisposed, why: `${who} is ${g.wellDisposed ? "well disposed" : "not well disposed"}, ${verdictWord(g)} (${g.brief})` };
      if (st === "bad") { const ok = g.afflicted || g.verdict === "weak"; return { ok, why: `${who} is ${ok ? "ill disposed" : "not ill disposed"}, ${verdictWord(g)} (${g.brief})` }; }
      if (st === "moderate") { const ok = !g.wellDisposed && !g.afflicted; return { ok, why: `${who} is ${ok ? "neither well disposed nor afflicted" : g.wellDisposed ? "well disposed" : "afflicted"}, ${verdictWord(g)} (${g.brief})` }; }
      if (st === "debil") return { ok: g.code === 0, why: `${who} is ${DIG9[g.code]} in ${RASI[g.sign]}` };
      if (st === "exalt") return { ok: g.code === 4, why: `${who} is ${DIG9[g.code]} in ${RASI[g.sign]}` };
      if (st === "debil9") return { ok: g.code9 === 0, why: `${who} is ${DIG9[g.code9]} in the navamsa (${RASI[g.n9]})` };
      if (st === "exalt9") return { ok: g.code9 === 4, why: `${who} is ${DIG9[g.code9]} in the navamsa (${RASI[g.n9]})` };
      if (st === "combust") return { ok: g.combust, why: `${who} is ${g.combust ? "" : "not "}combust` };
      if (st === "enemysign") return { ok: g.code <= 1, why: `${who} is ${DIG9[g.code]} in ${RASI[g.sign]}` };
      if (st === "dignity") { const ok = g.code >= 4 || ctx.tables.moola_trikona_of_planets[g.id] === g.sign; return { ok, why: `${who} is ${ok ? "in dignity" : DIG9[g.code]} in ${RASI[g.sign]}` }; }
      if (st === "ownnav") return { ok: g.code9 === 5, why: `${who} is ${DIG9[g.code9]} in the navamsa (${RASI[g.n9]})` };
      if (st === "natben") return { ok: ctx.benefics.has(g.id), why: `${who} is a natural ${ctx.benefics.has(g.id) ? "benefic" : "malefic"} in this chart` };
      if (st === "waxing" || st === "waning") { if (g.id !== 1) return null; const wax = ctx.tithi <= 15; return { ok: st === "waxing" ? wax : !wax, why: `Chandra is ${wax ? "waxing" : "waning"} (tithi ${ctx.tithi})` }; }
      if (st === "malcon") { const ok = NATURAL_MALEFIC.has(g.starLord); return { ok, why: `${who} is in the nakshatra of ${NAMES[g.starLord]}, a ${ok ? "malefic" : "benefic"}` }; }
      if (st === "unfcon") { const r = ctx.tables.planet_relations[g.id][g.starLord]; const ok = r <= 1; return { ok, why: `${who} is in the nakshatra of ${NAMES[g.starLord]}, ${ok ? "an enemy" : r >= 3 ? "a friend" : r === 5 ? "its own" : "a neutral"}` }; }
      if (st === "mixed") { const ok = g.good.length > 0 && g.bad.length > 0; return { ok, why: `${who} is ${g.infWords}` }; }
      if (st === "has3conj") return { ok: g.withIt.length >= 3, why: `${g.withIt.length} grahas are with ${who}` };
      return null;
    }
    case "place": {
      const hs = houses(a.obj); if (!hs) return null;
      if (a.nav) {
        let base = navamsaOf(ctx.chart.lagna.lon), from = "the navamsa Lagna";
        if (a.from) { const t = ids(a.from); if (!t) return null; const o = J[Number(t.ids[0][0])]; base = o.n9; from = `${nameOf(t.ids[0], ctx)} in the navamsa`; }
        const h = ((g.n9 - base + 12) % 12) + 1;
        return { ok: hs.includes(h), why: `${who} is ${ord(h)} from ${from}` };
      }
      if (a.from) {
        const t = ids(a.from); if (!t) return null; const o = J[Number(t.ids[0][0])];
        const h = ((g.sign - o.sign + 12) % 12) + 1;
        return { ok: hs.includes(h), why: `${who} is ${ord(h)} from ${nameOf(t.ids[0], ctx)}` };
      }
      return { ok: hs.includes(g.house), why: `${who} is in H${g.house}` };
    }
    case "conj": return objIds(a.obj, (o) => g.withIt.includes(o), "is with");
    case "asp": return objIds(a.obj, (o) => g.aspectedBy.includes(o) || (a.agent && g.withIt.includes(o) && false), "aspects");
    case "infl": return objIds(a.obj, inflOf, "influences");
    case "afflBy": {
      if (a.obj === "@mal" || a.obj === "@subj" && false) { const ok = a.severe ? g.severe : g.afflicted; return { ok, why: `${who} is ${ok ? "" : "not "}${a.severe ? "severely " : ""}afflicted: ${g.infWords}` }; }
      const r = objIds(a.obj, (o) => g.bad.includes(o) || (!ctx.benefics.has(o) && inflOf(o)), "afflicts");
      if (r && a.severe) r.ok = r.ok && g.severe;
      return r;
    }
    case "weaker": { const t = ids(a.obj); if (!t) return null; const o = J[Number(t.ids[0][0])]; return { ok: g.score < o.score, why: `${who} ${g.real !== undefined ? `has a Real strength of ${g.real}% against ${o.real}%` : `scores ${fmt(g.score)} against ${fmt(o.score)}`} for ${nameOf(t.ids[0], ctx)}` }; }
    case "afflicter": { const s = J[ctx.subject]; const ok = s.bad.includes(g.id); return { ok, why: `${NAMES[g.id]} ${ok ? "afflicts" : "does not afflict"} ${ctx.subjectWho || NAMES[ctx.subject]}` }; }
    case "identity": { const t = ids(a.obj); return { ok: g.id === Number(t.ids[0][0]), why: `${who.replace(/ \w+$/, "")} is ${NAMES[g.id]}` }; }
    default: return null;
  }
}

// A condition on a bhava: afflicted / well disposed (by grahas in it or aspecting it), its rasi.
function houseAtom(a, h, ctx) {
  const P = ctx.chart.planets, sign = (ctx.chart.lagna.sign + h - 1) % 12;
  const inH = P.filter((p) => p.house === h).map((p) => p.id);
  const asp = P.filter((p) => p.house !== h && (ASPECTS[p.id] || [7]).some((k) => (p.sign + k - 1) % 12 === sign)).map((p) => p.id);
  const all = [...inH, ...asp], ben = all.filter((id) => ctx.benefics.has(id)), mal = all.filter((id) => !ctx.benefics.has(id));
  const words = `H${h} (${RASI[sign]}) has ${inH.length ? list(inH.map((id) => NAMES[id])) + " in it" : "no graha in it"}${asp.length ? ` and ${list(asp.map((id) => NAMES[id]))} aspecting it` : ""}`;
  if (a.kind === "rasi") { const rs = rasis(a.obj); return rs ? { ok: rs.includes(sign), why: `H${h} is ${RASI[sign]}` } : null; }
  if (a.kind === "hstate") {
    if (["movable", "fixed", "dual"].includes(a.state)) {
      const t = ["movable", "fixed", "dual"][sign % 3]; return { ok: t === a.state, why: `H${h} is ${RASI[sign]}, a ${t} rasi` };
    }
    if (a.state === "afflicted") return { ok: mal.length > 0 && mal.length > ben.length, why: words };
    if (a.state === "good") return { ok: ben.length > 0 && ben.length >= mal.length, why: words };
  }
  if (a.kind === "state" && a.state === "afflicted") return { ok: mal.length > 0 && mal.length > ben.length, why: words };
  if (a.kind === "state" && a.state === "good") return { ok: ben.length > 0 && ben.length >= mal.length, why: words };
  if (["asp", "infl", "conj", "afflBy"].includes(a.kind)) {
    const pool = a.kind === "asp" ? asp : a.kind === "conj" ? inH : all;
    if (a.obj === "@mal") { const m = pool.filter((id) => !ctx.benefics.has(id)); return { ok: m.length > 0, why: words }; }
    if (a.obj === "@ben") { const m = pool.filter((id) => ctx.benefics.has(id)); return { ok: m.length > 0, why: words }; }
    const t = ids(a.obj); if (!t) return null;
    const r = t.ids.map(([o]) => pool.includes(Number(o)));
    return { ok: t.all ? r.every(Boolean) : r.some(Boolean), why: words };
  }
  return null;
}

// Evaluate a whole condition. Returns { ok, whys, partial } or null when it cannot be judged.
function evaluate(cond, ctx) {
  if (NOT_JUDGED.test(cond)) return null;
  const tok = tokenize(cond, ctx);
  if (/[a-z]+ (?:navamsa|rasi|sign|constellation|nakshatra)\b/.test(tok) && !/(?:in (?:the )?navamsa|ownnav|@nl)/.test(tok)) return null;
  const segs = segments(tok);
  if (!segs.length) return null;
  // Lone whole condition ("If Ketu, ..."): the last judged relation with this graha in its place.
  if (segs.length === 1) {
    const only = parseSeg(segs[0].text);
    if (only?.kind === "lone" && only.subj && /^@g/.test(only.subj) && ctx.last) {
      return evaluateParsed([{ word: "and", a: { ...ctx.last, obj: only.subj } }], ctx);
    }
  }
  const parsed = [];
  let lastSubj = null, carryWord = null;
  for (let i = 0; i < segs.length; i++) {
    const a = parseSeg(segs[i].text);
    if (carryWord) { segs[i] = { ...segs[i], word: carryWord }; carryWord = null; }
    if (!a) return null;
    if (a.kind === "lone") {
      const prev = parsed[parsed.length - 1]?.a;
      if (prev && prev.obj && ["conj", "asp", "infl", "afflBy"].includes(prev.kind) && !prev.agent) {
        parsed.push({ word: segs[i].word, a: { ...prev, obj: a.subj } }); continue;
      }
      // A subject waiting for the next segment's words ("@g3:7 and @g5 is afflicted").
      const next = segs.slice(i + 1).map((s) => parseSeg(s.text)).find((x) => x && x.kind !== "lone");
      if (!next) return null;
      // The next words have no subject of their own ("@gsor[7_8] and in @h1"): this is their subject.
      if (!next.subj && !next.agent) { lastSubj = a.subj; carryWord = segs[i].word; continue; }
      if (next.agent) parsed.push({ word: segs[i].word, a: { ...next, obj: a.subj } });
      else parsed.push({ word: segs[i].word, a: { ...next, subj: a.subj } });
      continue;
    }
    if (!a.subj) a.subj = a.kind === "hstate" ? lastSubj || ctx.lastHouse : lastSubj || "@subj";
    if (/^@h/.test(a.subj || "")) ctx.lastHouse = a.subj;
    lastSubj = a.subj;
    parsed.push({ word: segs[i].word, a });
  }
  return evaluateParsed(parsed, ctx);
}

function evaluateParsed(parsed, ctx) {
  const results = [];
  for (const { word, a } of parsed) {
    const subj = a.subj === "@subj" ? `@g${ctx.subject}` : a.subj;
    let r;
    if (a.kind === "exchange") {
      const t = ids(subj); if (!t || t.ids.length !== 2) return null;
      const [x, y] = t.ids.map(([id]) => ctx.J[Number(id)]), own = (id, sign) => ctx.tables.house_owners[sign] === id;
      const ok = own(y.id, x.sign) && own(x.id, y.sign);
      results.push({ word, r: { ok: a.neg ? !ok : ok, why: `${nameOf(t.ids[0], ctx)} is in ${RASI[x.sign]} and ${nameOf(t.ids[1], ctx)} in ${RASI[y.sign]}${ok ? ", an exchange of rasis" : ""}`, a, subj } });
      continue;
    }
    if (/^@g/.test(subj)) {
      const t = ids(subj); if (!t) return null;
      const rs = t.ids.map((ref) => atom(a, ref, ctx));
      if (rs.some((x) => !x)) return null;
      r = { ok: t.all ? rs.every((x) => x.ok) : rs.some((x) => x.ok), why: rs.filter((x) => x.ok === (t.all ? rs.every((y) => y.ok) : rs.some((y) => y.ok)) || true).map((x) => x.why).join(" — ") };
    } else if (/^@h/.test(subj)) {
      r = atom({ ...a, subj }, null, ctx);
    } else return null;
    if (!r) return null;
    if (a.neg) r = { ok: !r.ok, why: r.why };
    r.a = a; r.subj = subj;
    results.push({ word, r });
  }
  // "and" binds tighter than "or".
  const groups = [[]];
  results.forEach(({ word, r }, i) => { if (i && word === "or") groups.push([]); groups[groups.length - 1].push(r); });
  const gOk = groups.map((g) => g.every((r) => r.ok));
  const ok = gOk.some(Boolean);
  const chosen = ok ? groups[gOk.indexOf(true)] : groups.flat();
  // Kept in a smaller measure: only "with the lord of the bhava it sits in" fails, the rest holds.
  let partial = null;
  if (!ok && groups.length === 1 && ctx.other != null) {
    const fails = groups[0].filter((r) => !r.ok);
    if (fails.length === 1 && fails[0].a.kind === "conj" && ids(fails[0].a.obj)?.ids.length === 1
      && Number(ids(fails[0].a.obj).ids[0][0]) === ctx.other && Number(ids(fails[0].subj)?.ids[0][0]) === ctx.subject) partial = fails[0];
  }
  const last = [...results].reverse().find(({ r }) => ["conj", "asp", "infl", "afflBy"].includes(r.a.kind))?.r.a;
  if (last) ctx.last = last;
  return { ok, partial, whys: chosen.filter((r) => ok ? r.ok : true).map((r) => r.why), all: results.map(({ r }) => r) };
}

// "may" -> "will": a kept sentence is a conclusion, not a possibility.
const firm = (t) => t.replace(/\bmay be (anticipated|expected)\b/gi, "will follow").replace(/\bmay\b/g, "will").replace(/\bmight\b/g, "will")
  .replace(/\bwill follow\b(.*)\bwill follow\b/, "will follow$1");
const lower = (t) => t.charAt(0).toLowerCase() + t.slice(1);
const upper = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const RESULT_HEAD = /^(?:then\s+)?(?:the|he|she|one|there|his|her|it|a|an|father|mother|wife|younger|issues|favourable|unfavourable|evil|contrary|quite|journeys|life|domestic|loss|this|they|all|much|marriage|friends|rivalry|death|dangerous|sickness|health|mental|poverty|miserable|sinful|becomes|dismissal|poor|cunning|miserly|obstacles|sloth|sins|discord|insanity|likelihood|danger|early|clarity|unhappy|bad|financial|earnings|business|amassing|acquisition|enmity|you|we|your|in|eldest|an elder|father's|native|person|step|husband|children|son|sons|daughter|wealth|money|losses|gains|troubles|career)\b/i;

// Ways to split "If <cond>, <result>": the condition may hold commas of its own, so every split whose
// result starts like a result is a candidate, then the first comma, then (no comma) before "he", "the native"...
function splits(body, strict = false) {
  const out = [];
  const colon = /^(.+?)\s*:\s*(.+)$/.exec(body);
  if (colon && !/,/.test(colon[1])) out.push([colon[1], colon[2]]);
  const commas = [...body.matchAll(/,\s*/g)];
  for (const m of [...commas].reverse()) {
    const rest = body.slice(m.index + m[0].length);
    if (RESULT_HEAD.test(rest)) out.push([body.slice(0, m.index), rest]);
  }
  if (commas.length && !strict) out.push([body.slice(0, commas[0].index), body.slice(commas[0].index + commas[0][0].length)]);
  const re = /\s(?=(?:the native|the person|he|she|one|there|his|her) )/gi;
  let m; while ((m = re.exec(body))) out.push([body.slice(0, m.index), body.slice(m.index + 1)]);
  return out.filter(([c, r]) => c.trim() && r.trim().length > 2);
}
const NAMEWORD = new RegExp(`^(${[...NAMES, ...RASI, "Lagna", "H\\d"].join("|")})`);

// Judge the sentences of one reading.
//   ctx: { chart, tables, J (judgeGrahas), subject (graha id), subjectWho (its name in reasons), other (the
//          lord of the bhava the subject sits in, for Bhava lords readings), karaka, house (the bhava a Grahas in
//          bhavas reading is about), log (optional, for tools) }
// Returns { text, dropped: [clauses left out], judged: n }.
export function judgeText(text, ctx) {
  ctx = { ...ctx, benefics: new Set((ctx.chart.found?.benefics || [4, 5]).filter((p) => typeof p === "number")),
    tithi: ctx.chart.found?.tithi ?? (Math.floor(((((ctx.chart.planets[1].lon - ctx.chart.planets[0].lon) % 360) + 360) % 360) / 12) + 1),
    lordOf: (h) => ctx.tables.house_owners[(ctx.chart.lagna.sign + h - 1) % 12], J: ctx.J, last: null, lastHouse: null };
  const sents = String(text || "").replace(/\s+/g, " ").trim().split(/(?<=[.!?])\s+(?=[A-Z(])/).filter(Boolean);
  const out = [], dropped = [];
  let judged = 0;
  for (const sent of sents) {
    // Clauses: "; ", ", If " and "- If " start a new one.
    const clauses = sent.split(/\s*;\s*|,\s+(?=If\b)|-\s+(?=If\b)/).filter((x) => x.trim());
    const keep = [];
    for (const cl of clauses) {
      const r = judgeClause(cl.trim(), ctx);
      ctx.log?.(cl.trim(), r);
      if (r === null) keep.push(cl.trim());
      else { judged++; if (r.keep) keep.push(r.text); else dropped.push(cl.trim()); }
    }
    if (!keep.length) continue;
    let s = keep.map((k, i) => (i ? (NAMEWORD.test(k) ? k : lower(k)) : upper(k))).join("; ");
    if (!/[.!?]$/.test(s)) s += ".";
    out.push(s);
  }
  return { text: out.join(" "), dropped, judged };
}

// One clause: null when it has no judgeable condition, else { keep, text }.
function judgeClause(cl, ctx) {
  const body0 = cl.replace(/[.!?]\s*$/, "");
  const cands = []; // [cond, result, { unless, whole, pre }]
  let m = /^(?:but,? |however,? |and |also,? |or,? )?(?:if|when)\b,?\s*(?:however,?\s*)?(.+)$/i.exec(body0);
  if (m) splits(m[1]).forEach(([c, r]) => cands.push([c, r, {}]));
  else if ((m = /^(.+?),?\s+(if|when|unless)\s+(.+)$/i.exec(body0))) {
    const unless = /unless/i.test(m[2]);
    // "A but if B, C" / "A, if B he C": the condition B belongs to C; A stands on its own.
    cands.push([m[3], m[1], { unless }]);
    if (!unless) splits(m[3], true).forEach(([c, r]) => cands.push([c, r, { pre: m[1].replace(/,?\s*(?:but|and)$/i, "") }]));
  }
  // "Favourably disposed, many good children": a bare state opens the sentence.
  m = /^((?:un)?favourably disposed|well disposed|well aspected|well fortified|beneficially disposed|afflicted|weak|strong)\s*[,:]\s*(.+)$/i.exec(body0);
  if (m) cands.push([m[1], m[2], {}]);
  // "The 6th lord weak and afflicted, the native ...", "The sixth lord fortified confers ...".
  const ST = "(?:very )?(?:weak|strong|fortified|well fortified|afflicted|well disposed|ill disposed|exalted|debilitated)";
  m = new RegExp(`^((?:the )?(?:\\d{1,2}(?:st|nd|rd|th)|${ORD.join("|")}) lord|lagnadhipathi|lagnadhipati) (${ST}(?:(?:,? and |,? or )${ST})*)(?: in (the [^,]+?))?(?:,| (?:indicates|confers|gives|shows|denotes|makes|causes|brings)\\b)`, "i").exec(body0);
  if (m) cands.push([`${m[1]} is ${m[2]}${m[3] ? " and is in " + m[3] : ""}`, body0, { whole: true }]);
  for (const [cond, result, o] of cands) {
    const e = evaluate(cond, ctx);
    if (!e) continue;
    const holds = o.unless ? !e.ok : e.ok;
    const why = e.whys.filter(Boolean).join(" — ");
    const pre = o.pre ? upper(o.pre.trim()) + "; " : "";
    const r = o.whole ? result.trim() : firm(result.trim().replace(/^then,?\s+/i, ""));
    if (holds) return { keep: true, text: `${pre}${pre ? lower(r) : upper(r)} (${o.unless ? "nothing offsets it: " : ""}${why})` };
    if (!o.unless && e.partial) {
      const okWhy = e.all.filter((x) => x.ok).map((x) => x.why).join(" — ");
      return { keep: true, text: `${pre}${pre ? lower(r) : upper(r)}, in a smaller measure (${okWhy ? okWhy + " — " : ""}${e.partial.why})` };
    }
    return pre ? { keep: true, text: o.pre.trim(), partly: true } : { keep: false };
  }
  return null;
}

// The book's rule for the lords of dusthanas, as a line for the Bhava lords reading of H6, H8 and H12.
const DUS_MATTERS = { 6: "disease, debts, enemies and litigation", 8: "chronic illness, sudden setbacks, accidents and danger to life",
  12: "losses, expenses, confinement and separation" };
export function dusthanaLine(h, J, lord) {
  const g = J[lord];
  if (!DUSTHANA.includes(h) || !g || g.owns.includes(1) || g.verdict === "moderate") return "";
  const who = `The ${ord(h)} lord ${NAMES[lord]}`;
  return g.verdict === "weak"
    ? `${who} is weak (${g.reasons}). A weak lord of a dusthana is good (the rule of PVR Narasimha Rao, Vedic Astrology: An Integrated Approach): the ${DUS_MATTERS[h]} of H${h} come up, but the native overcomes them easily.`
    : `${who} is strong (${g.reasons}). A strong lord of a dusthana brings trouble (the rule of PVR Narasimha Rao, Vedic Astrology: An Integrated Approach): the ${DUS_MATTERS[h]} of H${h} press hard in the native's life.`;
}

// The natural karaka of each bhava's chief matter, for "the karaka" in a sentence.
export const BHAVA_KARAKA = { 1: 0, 2: 4, 3: 2, 4: 1, 5: 4, 6: 2, 7: 5, 8: 6, 9: 4, 10: 0, 11: 4, 12: 6 };

