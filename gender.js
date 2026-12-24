// Adjust PyJHora's reading texts to the native's sex. The texts are not split into male and female
// sections; gender appears inside sentences, so this works sentence by sentence:
//   1. "(left side if male, right side if female)"  -> keeps only the matching part
//   2. sentences meant only for the other sex       -> hidden (only the list item, in long comma lists)
//   3. for a female chart: wife <-> husband and he/his/him -> she/her (the texts are written for a male)
// sex: "M", "F" or "" (not given: text unchanged).

// Written for a woman: shown only in a female chart.
const ONLY_FEMALE = /\bif a female\b|\bwoman's chart\b|\badult females\b|\bfemale born in this sign\b|\buterus\b|\bmenstrua\w*|\bchild-?birth\b|\bin the case of women\b|\bpregnan\w*|\bwomb\b/i;
const FEMALE_KEEP = /\b(wife|wife's)\b/i; // "his wife suffers from womb disorders" is about the wife, not the native
// Written for a man, including women in a man's life ("fond of women", "marries a rich woman"): shown only in a male chart.
const ONLY_MALE = /\b(women|woman|ladies|lady|girls|widows?|divorcee|impoten\w*|hen-pecked|adult male)\b/i;
const MALE_KEEP = /\b(mother|daughters?|sisters?|female (progeny|children|issues)|near-relations|men and women|used by women|menstrua\w*|child-?birth|womb)\b/i;
const isFemaleOnly = (t) => ONLY_FEMALE.test(t) && !FEMALE_KEEP.test(t);
const isMaleOnly = (t) => ONLY_MALE.test(t) && !MALE_KEEP.test(t);

// "( left side if male, right side if female )" and "( right side in case of male and left side in case of female )"
const CHOICE = /\(\s*([^()]*?)\s+(?:if|in (?:the )?case of)\s+male\s*,?\s*(?:and\s+)?([^()]*?)\s+(?:if|in (?:the )?case of)\s+female\s*\.?\s*(\))?/gi;

const keepCase = (from, to) => (from[0] === from[0].toUpperCase() ? to[0].toUpperCase() + to.slice(1) : to);

function toFemale(s) {
  // Park phrases that must not be swapped, swap wife/husband, then put them back.
  const parked = [];
  const park = (txt) => `\u0001${parked.push(txt) - 1}\u0002`;
  s = s.replace(/\bwife \(or husband\)|\bwife or husband\b|\bhusband or wife\b/gi, (m) => park(keepCase(m, "husband")));
  s = s.replace(/\b(husband and wife|wife and husband)\b/gi, (m) => park(m));
  s = s.replace(/\b(wife|wives|husband|husbands)\b/gi, (m) =>
    keepCase(m, { wife: "husband", wives: "husbands", husband: "wife", husbands: "wives" }[m.toLowerCase()]));
  // Pronouns for the native, but not "he or she", "him or her", "his or her".
  s = s.replace(/\b(he|his|him|himself)\b(?!\s+or\s+(she|her|hers|herself)\b)/gi, (m) =>
    keepCase(m, { he: "she", his: "her", him: "her", himself: "herself" }[m.toLowerCase()]));
  return s.replace(/\u0001(\d+)\u0002/g, (m, i) => parked[i]);
}
function toMale(s) {
  return s.replace(/\bwife \(or husband\)|\bwife or husband\b|\bhusband or wife\b/gi, (m) => keepCase(m, "wife"));
}

// Remove what belongs to the other sex. A long list (the dasa texts are comma-separated lists) loses only
// the matching items; any other sentence is left out whole.
function dropOther(parts, other) {
  let hidden = 0;
  const kept = [];
  for (const p of parts) {
    if (!other(p)) { kept.push(p); continue; }
    const items = p.split(/,\s+/);
    if (items.length >= 4) {
      const left = items.filter((it) => !other(it));
      hidden += items.length - left.length;
      if (left.length) kept.push(left.join(", ").replace(/[^.;!?]$/, (c) => c + (/[.;!?]$/.test(p) ? p.slice(-1) : "")));
    } else hidden++;
  }
  return { kept, hidden };
}

// Returns { text, hidden }: the adjusted text and how many sentences (or list items) were left out.
export function genderize(text, sex) {
  if (sex !== "M" && sex !== "F") return { text, hidden: 0 };
  let s = String(text).replace(CHOICE, (m, a, b, close) => `(${(sex === "M" ? a : b).trim()})` + (close ? "" : ". "));
  const { kept, hidden } = dropOther(s.split(/(?<=[.;!?])\s+/), sex === "M" ? isFemaleOnly : isMaleOnly);
  s = kept.join(" ");
  if (sex === "F") {
    s = toFemale(s);
    // "the native becomes a self-made man" -> woman, but not the father's or an uncle's description.
    s = s.split(/(?<=[.;!?])\s+/).map((x) => (/\b(father|uncle|brother|husband|son|king)\b/i.test(x) ? x : x.replace(/\bman\b/g, "woman"))).join(" ");
  } else s = toMale(s);
  return { text: s, hidden };
}
