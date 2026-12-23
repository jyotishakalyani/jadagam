// Adjust PyJHora's reading texts to the native's sex. The texts are not split into male and female
// sections; gender appears inside sentences, so this works sentence by sentence:
//   1. "(left side if male, right side if female)"  -> keeps only the matching part
//   2. sentences meant only for the other sex       -> hidden
//   3. for a female chart: wife <-> husband and he/his/him -> she/her (the texts are written for a male)
// sex: "M", "F" or "" (not given: text unchanged).

const ONLY_FEMALE = /\bif a female\b|\bwoman's chart\b|\badult females\b|\bfemale born in this sign\b|\buterus\b/i;
const ONLY_MALE = /\b(rich|influential) woman\b|\bweakness for women\b|\bintercourse with (beautiful )?(women|females)\b|\bmarries only once but a rich\b/i;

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

// Returns { text, hidden }: the adjusted text and how many sentences were left out.
export function genderize(text, sex) {
  if (sex !== "M" && sex !== "F") return { text, hidden: 0 };
  let s = String(text).replace(CHOICE, (m, a, b, close) => `(${(sex === "M" ? a : b).trim()})` + (close ? "" : ". "));
  const parts = s.split(/(?<=[.;!?])\s+/);
  const kept = parts.filter((p) => !(sex === "M" ? ONLY_FEMALE : ONLY_MALE).test(p));
  s = kept.join(" ");
  s = sex === "F" ? toFemale(s) : toMale(s);
  return { text: s, hidden: parts.length - kept.length };
}
