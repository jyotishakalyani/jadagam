// Checks transits.js against P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach, ch. 25-26: Janma rasi
// tables and vedha, ashtakavarga in the D-10 (Ex. 108, Exercise 40), kakshyas (Ex. 109, 110), sodhya pinda timing
// (Ex. 111, 112), divisional charts (Exercise 38), murthis (§26.2), taras and special nakshatras (Bill Gates, Exercises
// 41-44), body parts (§26.6), latta (Ex. 113, Exercise 45) and the Sarvatobhadra chakra (Ex. 114-117, Exercise 46).
// Then runs transitNow on the life-check charts.
//   node tools/transit_check.mjs
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=65";
import { chartAshtakavarga } from "../ashtakavarga.js?v=65";
import { bhavaArudhas } from "../arudhas.js?v=65";
import { dasaAnalysis } from "../dasas.js?v=65";
import { rasiDasaAnalysis, dasaSetAt } from "../rasidasas.js?v=65";
import { functionalAnalysis } from "../functional.js?v=65";
import { charaKarakas } from "../karakas.js?v=65";
import { findYogas } from "../yogas.js?v=65";
import { NAK, nakOf, lattaOn, sbcVedha, sbcLabel, sbcNatalPoints, sbcHits, skyAt, ingressJd, murthiOf, transitContext, grahaTransit,
  kakshyaOf, KAKSHYA_LORDS, pindaPoint, twelfthSpirit, vargaTransits, TARAS, SPECIAL, NAK_ASPECTS, bodyPart, transitNow, stretchTone, janmaGood, nameKeys } from "../transits.js?v=65";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
let checks = 0, errors = 0, gaps = 0;
const ok = (what, want, got) => {
  checks++; const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w !== g) { errors++; console.log(`FAIL ${what}: book ${w}, here ${g}`); }
};
const gap = (what, want, got, why) => {
  const w = JSON.stringify(want), g = JSON.stringify(got);
  if (w === g) console.log(`NOW MATCHES ${what}: ${w} (remove it from the known differences)`);
  else { gaps++; console.log(`known: ${what}: book ${w}, here ${g} — ${why}`); }
};
const R = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];
const N = (name) => NAK.indexOf(name);
const mk = (date, time, lat, lon, tz, sex, name) => {
  const c = engine.chart({ date, time, lat, lon, tz, ayanamsa: "LAHIRI", sex, name });
  c.av = chartAshtakavarga(c);
  return c;
};
// UT Julian day of a local civil time
const jdAt = (ymd, hm, tz) => { const [y, m, d] = ymd.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); return swe.julday(y, m, d, h + mi / 60 - tz); };
const sky = (ymd, hm, tz) => skyAt(engine, jdAt(ymd, hm, tz), "LAHIRI");
const mid = (nak, pada = 2) => nak * (40 / 3) + (pada - 0.5) * (10 / 3); // a longitude in that nakshatra pada

const C = {
  gates: mk("1955-10-28", "21:18:00", 47.6, -122.3333, -8, "M", "Bill"),
  indira: mk("1917-11-19", "23:03:00", 25.4667, 81.8667, 5.5, "F", "Indira"),
  rajiv: mk("1944-08-20", "07:11:00", 18.9667, 72.8167, 5.5, "M", "Rajiv"),
  vajpayee: mk("1926-12-25", "05:12:00", 26.2333, 78.1667, 5.5, "M", "Atal"),
  jfkjr: mk("1960-11-25", "00:22:00", 38.9, -77.0333, -5, "M", "John"),
  ex38: mk("1970-04-04", "17:50:00", 16.25, 81.2, 5.5, "M"),
  // Not in pvr_tests.py: Princess Diana, Sandringham, BST. The usual 19:45 does not give the book's Shani BAV; any time from
  // 11:50 to 14:30 gives it and its pinda 203, so the book's chart was cast for the "2 pm" time once in circulation.
  diana: mk("1961-07-01", "14:00:00", 52.8333, 0.5, 1, "F", "Diana"),
};

// ---------------------------------------------------------------- Tables 53-59 and 63
ok("Table 63 good houses agree with Tables 53-59 (Surya)", [3, 6, 10, 11], [...Array(12).keys()].map((i) => i + 1).filter((h) => janmaGood(0, h) > 0));
ok("Shukra 8th and 12th: tables disagree, read as mixed", [0, 0], [janmaGood(5, 8), janmaGood(5, 12)]);
ok("Rahu as Shani, Ketu as Mangal", [[3, 6, 11], [3, 6, 11]], [7, 8].map((id) => [...Array(12).keys()].map((i) => i + 1).filter((h) => janmaGood(id, h) > 0)));

// ---------------------------------------------------------------- §25.5 Ex. 108 Vajpayee D-10 on 1998-03-19, Exercise 40 Rajiv
{
  const s = sky("1998-03-19", "12:00", 5.5), av = chartAshtakavarga(C.vajpayee, 10), si = (id) => Math.floor(s.lon[id] / 30);
  ok("Ex. 108 transit rasis Su Ma Bu Sa / Sk / Mo / Gu", ["Pi", "Pi", "Pi", "Pi", "Cp", "Sc", "Aq"], [0, 2, 3, 6, 5, 1, 4].map((i) => R[si(i)]));
  ok("Ex. 108 D-10 SAV Pi, Cp, Sc", [30, 31, 35], [av.sav[11], av.sav[9], av.sav[7]]);
  ok("Ex. 108 D-10 BAV Shukra in Cp, Guru in Aq", [6, 7], [av.bav[5][9], av.bav[4][10]]);
  const v = vargaTransits(C.vajpayee, s).find((x) => x.n === 10);
  console.log(`  Ex. 108 D-10 area score here ${v.score.toFixed(2)} (book: very favourable)`);
  ok("Ex. 108 reads favourable", true, v.score > 0.4);
  const t = sky("1984-10-31", "18:45", 5.5), ar = chartAshtakavarga(C.rajiv, 10);
  ok("Exercise 40 Su Bu Sa in Li, Gu in Sg", ["Li", "Li", "Li", "Sg"], [0, 3, 6, 4].map((i) => R[Math.floor(t.lon[i] / 30)]));
  ok("Exercise 40 D-10 BAV Su Bu Sa in Li, SAV Li, Gu in Sg", [6, 6, 5, 36, 6], [ar.bav[0][6], ar.bav[3][6], ar.bav[6][6], ar.sav[6], ar.bav[4][8]]);
}

// ---------------------------------------------------------------- §25.5.2 kakshyas
ok("Ex. 109 kakshyas of 16°, 24°, 4°", [5, 1, 4], [16, 24, 4].map((d) => KAKSHYA_LORDS[kakshyaOf(d)]));
{
  // The shooting was at 09:20 IST, but Chandra was then at 9.7° Li (Mangal's kakshya); the book's Chandra in Surya's
  // kakshya (11°15'-15°) fits from about 12:05 IST, so its chart is taken here for 14:20, when her death was announced.
  const s = sky("1984-10-31", "14:20", 5.5), ctx = transitContext(C.indira, tables);
  const lords = [0, 1, 2, 3, 4, 5, 6].map((id) => { const g = grahaTransit(ctx, s, id); return g.kakshyaLord; });
  ok("Ex. 110 kakshya lords Su Mo Ma Bu Gu Sk Sa", [0, 0, 1, 7, 5, 3, 1], lords);
  ok("Ex. 110 grahas in kakshyas with a rekha", [1, 3], [0, 1, 2, 3, 4, 5, 6].filter((id) => grahaTransit(ctx, s, id).rekha));
  ok("Ex. 110 Surya benefic in Li from L, Mo, Bu, Gu, Sa", [7, 1, 3, 4, 6].sort(), [0, 1, 2, 3, 4, 5, 6, 7].filter((g) => ctx.av.prastara[0][g][6]).sort());
}

// ---------------------------------------------------------------- §25.6 sodhya pindas
ok("§25.6 worked: 5 rekhas x 86 -> PBha, Cp", [N("Purva Bhadrapada"), 9], (() => { const p = 430; return [((p % 27) || 27) - 1, ((p % 12) || 12) - 1]; })());
{
  const av = C.diana.av, p = pindaPoint(av, 6, 8);
  ok("Ex. 111 Diana Shani BAV", [3, 4, 6, 3, 0, 2, 2, 5, 4, 3, 2, 5], av.bav[6]);
  ok("Ex. 111 8th from Shani = Le, 0 rekhas -> Revati, Pisces", ["Le", 0, "Revati", "Pi"], [R[p.rasi_of_house], p.rekhas, NAK[p.nak], R[p.rasi]]);
  ok("Ex. 111 Shani's sodhya pinda", 203, av.sodhya[6]);
  const g = C.gates.av;
  ok("Ex. 112 Gates Chandra BAV", [4, 3, 4, 4, 6, 3, 1, 5, 5, 4, 4, 6], g.bav[1]);
  ok("Ex. 112 Gates Shani BAV", [3, 3, 4, 4, 7, 2, 1, 3, 2, 4, 3, 3], g.bav[6]);
  ok("Ex. 112 pindas Chandra, Shani", [122, 145], [g.sodhya[1], g.sodhya[6]]);
  ok("Ex. 112 H1 from Chandra and H6 from Shani -> Krittika", ["Krittika", "Krittika"], [NAK[pindaPoint(g, 1, 1).nak], NAK[pindaPoint(g, 6, 6).nak]]);
}

// ---------------------------------------------------------------- §25.4 Exercise 38: natal D-4 x transit rasi on 1991-08-16
{
  const s = sky("1991-08-16", "12:00", 5.5), v = vargaTransits(C.ex38, s, [4, 3, 2, 7]).find((x) => x.n === 4);
  const d4 = chartAshtakavarga(C.ex38, 4);
  ok("Exercise 38 natal D-4 Lagna Sg, Rahu in Le", ["Sg", "Le"], [R[d4.lagna], R[d4.signs[7]]]);
  ok("Exercise 38 transit Gu Bu Ma in Le (H9 of D-4), Rahu in Sg", [["Le", 9], ["Le", 9], ["Le", 9], ["Sg", 1]], v.items.map((x) => [R[x.sign], x.house]));
}

// ---------------------------------------------------------------- §26.2 murthis
{
  const j = ingressJd(engine, 3, jdAt("2000-06-10", "12:00", 5.5), "LAHIRI"), r = swe.revjul(j + 5.5 / 24, 1);
  const hm = `${String(Math.floor(r.hour)).padStart(2, "0")}:${String(Math.floor((r.hour % 1) * 60)).padStart(2, "0")}`;
  const moon = engine.siderealLon(1, j, "LAHIRI");
  console.log(`  §26.2 Budha entered Mithuna ${r.year}-${r.month}-${r.day} ${hm} IST, Chandra ${R[Math.floor(moon / 30)]} ${(moon % 30).toFixed(2)}°`);
  ok("§26.2 Budha's entry into Ge: date, Chandra's rasi", ["2000-5-26", "Aq"], [`${r.year}-${r.month}-${r.day}`, R[Math.floor(moon / 30)]]);
  ok("§26.2 Chandra about 10°29' Aq at that time (±0.5°)", true, Math.abs((moon % 30) - 10.48) < 0.5);
  ok("§26.2 Gates (Moon Pi): Budha a loha murthi", "loha", murthiOf(C.gates, engine, 3, jdAt("2000-06-08", "12:00", -7)).murthi);
  // §26.6: Surya entered Cp in Jan 2000 with Chandra in Ar, Aq in Feb 2000 with Chandra in Ta
  const m1 = ingressJd(engine, 0, jdAt("2000-01-20", "12:00", 5.5), "LAHIRI"), m2 = ingressJd(engine, 0, jdAt("2000-02-20", "12:00", 5.5), "LAHIRI");
  ok("§26.6 Chandra at Surya's entry into Cp and Aq", ["Ar", "Ta"], [m1, m2].map((j) => R[Math.floor(engine.siderealLon(1, j, "LAHIRI") / 30)]));
  ok("§26.6 Moon Vishakha: Surya in the chest in the 6th-9th", ["Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha"].map(() => "chest"),
    ["Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha"].map((n) => bodyPart(0, ((N(n) - N("Vishakha") + 27) % 27) + 1)[1]));
}

// ---------------------------------------------------------------- §26.3-26.5 vedha, taras, special nakshatras, nakshatra aspects
{
  const s = sky("2000-06-08", "12:00", -7), ctx = transitContext(C.gates, tables);
  ok("Gates janma nakshatra UBha, lagna nakshatra Punarvasu", ["Uttara Bhadrapada", "Punarvasu"], [NAK[ctx.janmaNak], NAK[ctx.lagnaNak]]);
  const T = (id) => grahaTransit(ctx, s, id);
  ok("§26.4 Gates 2000-06-08 Sa, Gu Krittika (pratyak); Su, Sk, Ma Mrigashira (naidhana)",
    [["Krittika", "Pratyak"], ["Krittika", "Pratyak"], ["Mrigashira", "Naidhana"], ["Mrigashira", "Naidhana"], ["Mrigashira", "Naidhana"]],
    [6, 4, 0, 5, 2].map((id) => [NAK[T(id).nak], T(id).tara[0]]));
  const bu = T(3);
  ok("§26.3 Gates: Budha in Ge = 4th, obstructed by grahas in Ta", [4, true], [bu.hMoon, bu.vedha.length > 0]);
  console.log(`  §26.3 vedha on Budha by ${bu.vedha.map((j) => ["Su", "Mo", "Ma", "Bu", "Gu", "Sk", "Sa", "Ra", "Ke"][j]).join(", ")}`);
  ok("Exercise 45 Gates: Rahu (Punarvasu) kicks UBha, Mangal (Mrigashira) kicks Punarvasu", [["Punarvasu", ["janma"]], ["Mrigashira", ["lagna"]]],
    [7, 2].map((id) => [NAK[T(id).nak], T(id).latta]));
  ok("Gates jaati Bharani, karma Pushya", ["Bharani", "Pushya"], [4, 10].map((c) => NAK[(N("Uttara Bhadrapada") + c - 1) % 27]));
}
ok("Exercise 41 PShadha from PPha = karma", "Karma", SPECIAL[((N("Purva Ashadha") - N("Purva Phalguni") + 27) % 27) + 1][0]);
ok("Exercise 42 Bharani from Dhanishta = naidhana", "Naidhana", SPECIAL[((N("Bharani") - N("Dhanishta") + 27) % 27) + 1][0]);
ok("Exercise 43 Ashlesha from PBha = desa", "Desa", SPECIAL[((N("Ashlesha") - N("Purva Bhadrapada") + 27) % 27) + 1][0]);
ok("Exercise 44 Mangal in Swati aspects", ["Swati", "Anuradha", "Uttara Ashadha", "Shravana", "Bharani"], NAK_ASPECTS[2].map((c) => NAK[(N("Swati") + c - 1) % 27]));
ok("Table 64 Gates: Krittika is the 5th (pratyak), Mrigashira the 7th (naidhana)", ["Pratyak", "Naidhana"], ["Krittika", "Mrigashira"].map((n) => TARAS[(N(n) - N("Uttara Bhadrapada") + 27) % 27 % 9][0]));

// ---------------------------------------------------------------- §26.7 latta, Ex. 113 Table 70
{
  const rows = [[0, "Jyeshtha", "Bharani"], [1, "Hasta", "Mula"], [2, "Purva Phalguni", "Hasta"], [3, "Mula", "Hasta"], [4, "Purva Ashadha", "Purva Bhadrapada"],
    [5, "Vishakha", "Uttara Phalguni"], [6, "Uttara Bhadrapada", "Ardra"], [7, "Hasta", "Mrigashira"]];
  ok("Ex. 113 Table 70 latta targets", rows.map((r) => r[2]), rows.map(([id, n]) => NAK[lattaOn(id, N(n))]));
  ok("§26.7 examples (Su Mrig, Ma Mrig, Gu Krit, Sa Krit, Mo Anu, Bu Punar, Sk Mrig, Ra Punar)", ["Vishakha", "Punarvasu", "Pushya", "Magha", "Dhanishta", "Ashwini", "Ashwini", "Uttara Bhadrapada"],
    [[0, "Mrigashira"], [2, "Mrigashira"], [4, "Krittika"], [6, "Krittika"], [1, "Anuradha"], [3, "Punarvasu"], [5, "Mrigashira"], [7, "Punarvasu"]].map(([id, n]) => NAK[lattaOn(id, N(n))]));
  const s = sky("1996-12-05", "19:00", 5.5), got = s.lon.slice(0, 8).map((l) => NAK[nakOf(l)]);
  ok("Ex. 113 transit nakshatras on 1996-12-05 evening (IST assumed)", rows.map((r) => r[1]), got);
}

// ---------------------------------------------------------------- §26.8 Sarvatobhadra chakra
const labels = (set) => [...set].map(sbcLabel).sort();
{
  const want114 = ['the sound "h"', "Kataka", 'the vowel "au"', "Bhadra tithis", "Monday", "Wednesday", 'the vowel "am"', "Vrischika", 'the sound "y"', "Mula",
    'the sound "k"', "Vrishabha", "Mesha", 'the sound "d"', "Purva Bhadrapada", 'the sound "ḍ"', 'the sound "m"', "Uttara Phalguni", "Punarvasu", 'the sound "j"'];
  ok("Ex. 114 Shani in Punarvasu: vedhas (+ itself; j with y)", [...want114].sort(), labels(sbcVedha(mid(N("Punarvasu")))));
  const want46 = ['the vowel "uu"', 'the sound "ḍ"', 'the sound "h"', 'the sound "k"', 'the sound "v"', 'the vowel "a"', 'the vowel "u"', "Bharani", "Ashlesha",
    'the sound "m"', "Simha", "Bhadra tithis", "Monday", "Wednesday", "Jaya tithis", "Thursday", "Makara", 'the sound "kh"', "Shravana",
    "Magha", 'the vowel "aa"', 'the sound "b"', 'the sound "ṣ"'];
  ok("Exercise 46 Shukra in Magha (pada 2): vedhas (+ itself, aa with a, b with v, ṣ with kh)", [...want46].sort(), labels(sbcVedha(mid(N("Magha")))));
  ok("§26.8 corner rule: Vishakha pada 4 and Anuradha pada 1 hit 'i', Vishakha pada 2 does not", [true, true, false], [mid(N("Vishakha"), 4), mid(N("Anuradha"), 1), mid(N("Vishakha"), 2)].map((l) => sbcVedha(l).has("v:i")));
  ok("§26.8 Abhijit = last pada of U.Ashadha", ["Abhijit"], labels(sbcVedha(mid(N("Uttara Ashadha"), 4))).filter((x) => x === "Abhijit"));
  ok("§26.8 extra sounds: Ardra g, chh, ng (+tr)", true, ["c:g", "c:chh", "c:ng", "c:tr"].every((k) => sbcVedha(mid(N("Ardra"))).has(k)));
  ok("nameKeys Rajiv", ["c:r", "v:a"], nameKeys("Rajiv").keys);
}
{ // Ex. 115 JFK Jr, death 1999-07-16
  const c = C.jfkjr, pts = sbcNatalPoints(c, { al: bhavaArudhas(c, tables).A[0] });
  ok("Ex. 115 janma tithi Sukla Ashtami (Jaya), Thursday, janma Dhanishta", [8, "Jaya", 4, "Dhanishta"], [pts.tithi, ["Nanda", "Bhadra", "Jaya", "Rikta", "Poorna"][(pts.tithi - 1) % 5], pts.weekday, NAK[nakOf(c.planets[1].lon)]]);
  const s = sky("1999-07-16", "21:40", -4);
  ok("Ex. 115 Sa Bharani, Ma Swati, Ra Ashlesha, Ke Shravana", ["Bharani", "Swati", "Ashlesha", "Shravana"], [6, 2, 7, 8].map((i) => NAK[nakOf(s.lon[i])]));
  const H = sbcHits(pts.points, s.lon), by = (lab) => H.filter((p) => p.label.startsWith(lab)).map((p) => p.by.sort());
  ok("Ex. 115 Jaya and Thursday by Sa and Ke (and more)", [true, true], [by("janma tithi")[0], by("the weekday")[0]].map((b) => b.includes(6) && b.includes(8)));
  ok("Ex. 115 Dhanishta by Ke and Ra", true, [7, 8].every((i) => by("janma nakshatra")[0].includes(i)));
  ok("Ex. 115 Anuradha (vainaasika) by Sa and Ra", true, [6, 7].every((i) => by("Vainaasika")[0].includes(i)));
  ok("Ex. 115 H3 from AL is Cp, hit by Ke and Ma", ["Makara", true], [H.find((p) => p.label.startsWith("H3 from AL")).label.split(", ")[1], [2, 8].every((i) => by("H3 from AL")[0].includes(i))]);
}
{ // Ex. 116, 117 Rajiv
  const c = C.rajiv, pts = sbcNatalPoints(c);
  ok("Ex. 116 Rajiv born on a Sunday; 5th-house tithi Sukla Shashthi (Nanda)", [0, 6, "Nanda"], [pts.weekday, pts.powerTithi, ["Nanda", "Bhadra", "Jaya", "Rikta", "Poorna"][(pts.powerTithi - 1) % 5]]);
  const s = sky("1984-10-31", "18:45", 5.5);
  ok("Ex. 116 Gu PShadha, Sk Jyeshtha, Bu Vishakha, Mo Shravana", ["Purva Ashadha", "Jyeshtha", "Vishakha", "Shravana"], [4, 5, 3, 1].map((i) => NAK[nakOf(s.lon[i])]));
  const H = sbcHits(pts.points, s.lon), by = (lab) => H.find((p) => p.label.startsWith(lab)).by;
  ok("Ex. 116 Nanda+Sunday by Gu and Bu", true, [4, 3].every((i) => by("5th-house tithi").includes(i) && by("the weekday").includes(i)));
  ok("Ex. 116 Dhanishta (abhisheka) by Bu and Mo", true, [3, 1].every((i) => by("Abhisheka").includes(i)));
  ok("Ex. 116 Sg (H5) by Gu and Sk", true, [4, 5].every((i) => by("H5").includes(i)));
  ok("Ex. 116 Li (GL) by Bu and Sk", ["Tula", true], [H.find((p) => p.label.startsWith("the Ghatika")).label.split(" ").pop(), [3, 5].every((i) => by("the Ghatika").includes(i))]);
  const t = sky("1989-11-22", "12:00", 5.5), H2 = sbcHits(pts.points, t.lon), by2 = (lab) => H2.find((p) => p.label.startsWith(lab)).by;
  ok("Ex. 117 Sa PShadha, Ra Dhanishta, Ke Ashlesha", ["Purva Ashadha", "Dhanishta", "Ashlesha"], [6, 7, 8].map((i) => NAK[nakOf(t.lon[i])]));
  ok("Ex. 117 Nanda+Sunday by Sa, Ra, Ke", true, [6, 7, 8].every((i) => by2("5th-house tithi").includes(i) && by2("the weekday").includes(i)));
  ok("Ex. 117 Dhanishta by Ra and Ke", true, [7, 8].every((i) => by2("Abhisheka").includes(i)));
  ok("Ex. 117 Sg by Ma and Sa", true, [2, 6].every((i) => by2("H5").includes(i)));
}

// ---------------------------------------------------------------- Sri Aurobindo (life_charts.json): dasas and changes due
{
  const a = read("./life_charts.json").charts.find((x) => x.name === "Sri Aurobindo").input, c = mk(a.date, a.time, a.lat, a.lon, a.tz, a.sex, a.name);
  c.found = findYogas(c, tables); c.fa = functionalAnalysis(c, tables); c.chara = charaKarakas(c.planets.map((p) => ((p.lon % 30) + 30) % 30));
  const ar = bhavaArudhas(c, tables).A;
  const at = (ymd) => { const ms = Date.parse(ymd + "T06:00:00Z"), D = dasaAnalysis(c, tables, engine, ms), RD = rasiDasaAnalysis(c, tables, engine, ms, D.lv);
    const ds = dasaSetAt(c, tables, D, RD, ms / 86400000 + 2440587.5 + a.tz / 24, true); return { D, X: transitNow(c, tables, engine, ms, { arudhas: ar, dasas: ds }) }; };
  const arrest = at("1908-05-02");
  ok("Aurobindo arrest 1908: Chandra-Shani antardasa (Lagna lord with the 8th lord in H6) reads hard", "hard", arrest.D.vr.bhukti.read.tone);
  const due = (r, key) => (r.X.due.find((e) => e.key === key) || {}).level || "none";
  ok("Aurobindo marriage 1901-04-30: marriage due, likely", "likely", due(at("1901-04-30"), "marriage"));
  ok("Aurobindo death 1950-12-05: health strain due, likely", "likely", due(at("1950-12-05"), "health"));
  ok("Aurobindo sent to England 1879 (age 7): no marriage or child due", ["none", "none"], (() => { const r = at("1879-08-16"); return [due(r, "marriage"), due(r, "child")]; })());
}

// ---------------------------------------------------------------- the 12th house: a spiritual gain only when visible
{
  const ctx = transitContext(C.indira, tables), moon12 = (C.indira.planets[1].sign + 11) % 12, guruAway = { lon: Array(9).fill(0).map((_, i) => (i === 4 ? ((moon12 + 1) % 12) * 30 + 5 : 0)) };
  const P = C.indira.planets, plain = ![4, 8].some((n) => P[n].sign === moon12) && moon12 !== (C.indira.lagna.sign + 11) % 12 && moon12 !== (C.indira.lagna.sign + 8) % 12;
  ok("Indira: 12th from Chandra holds no natal Guru/Ketu and is not natal H9/H12", true, plain);
  ok("12th, Shani with 2 rekhas, no support: a loss, spiritual too", [false, true], (() => { const r = twelfthSpirit(ctx, guruAway, 6, moon12, 2, 24); return [r.visible, r.weak]; })());
  ok("12th, Shani with 5 rekhas: spiritual gain visible", true, twelfthSpirit(ctx, guruAway, 6, moon12, 5, 24).visible);
  ok("12th, Ketu: spiritual gain visible", true, twelfthSpirit(ctx, guruAway, 8, moon12, null, 24).visible);
}

// ---------------------------------------------------------------- the whole analysis on the life-check charts
const life = read("./life_charts.json");
let ran = 0;
for (const L of (life.charts || life)) {
  const i = L.input || L;
  try {
    const c = mk(i.date, i.time, i.lat, i.lon, i.tz, i.sex, i.name);
    const T = transitNow(c, tables, engine, Date.UTC(2026, 11, 24), { arudhas: bhavaArudhas(c, tables).A });
    const st = stretchTone(T.ctx, engine, T.sky.jdUt + i.tz / 24, T.sky.jdUt + i.tz / 24 + 60, T.lords, 10);
    if (!Number.isFinite(T.reading.score) || !Number.isFinite(st.score)) throw new Error("score not finite");
    ran++;
  } catch (e) { errors++; console.log(`FAIL life chart ${i.name || i.date}: ${e.message}`); }
}
console.log(`\n${checks} book checks, ${gaps} known differences, ${errors} errors; transitNow ran on ${ran} life-check charts.`);
