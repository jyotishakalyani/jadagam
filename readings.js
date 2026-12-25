// Readings built on the chart, besides PyJHora's natal texts:
//   yogaReadings()  the yogas, Raja yogas and doshas found by yogas.js, with PyJHora's texts (data/yogas.json)
//   combustRetro()  combust (asta) and retrograde (vakri) grahas, with short general readings written for this site
//   periodOutlook() the last 6 months and the coming 12: Vimsottari bhuktis (PyJHora's texts) and the transits
//                   (gochara) of Guru, Shani, Rahu and Ketu counted from the Janma rasi, with short general readings
//   topicItems()    all of the above (except the outlook) as items for topics.js
// The combust, retrograde and transit sentences are this site's own short summaries of the usual classical rules,
// not PyJHora texts; they are general in nature.

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const rel = (from, sign) => ((sign - from + 12) % 12) + 1;
const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);

// ------------------------------------------------------------------ yogas and doshas
// Topic for a yoga's reading when its sentence names no topic keyword (see topics.js).
const YOGA_TOPIC = {
  vesi_yoga: "Personality", vosi_yoga: "Personality", ubhayachara_yoga: "Personality", nipuna_yoga: "Education",
  sunaphaa_yoga: "Wealth", anaphaa_yoga: "Personality", duradhara_yoga: "Wealth", kemadruma_yoga: "Wealth",
  chandra_mangala_yoga: "Wealth", adhi_yoga: "Career", ruchaka_yoga: "Personality", bhadra_yoga: "Personality",
  sasa_yoga: "Personality", maalavya_yoga: "Personality", hamsa_yoga: "Personality", subha_yoga: "Personality",
  asubha_yoga: "Personality", gaja_kesari_yoga: "Career", guru_mangala_yoga: "Personality", amala_yoga: "Career",
  parvata_yoga: "Personality", kaahala_yoga: "Career", kahala_yoga: "Career", lakshmi_yoga: "Wealth",
  saraswathi_yoga: "Education", dharma_karmadhipati_raja_yoga: "Career", vipareetha_raja_yoga: "Career",
  neecha_bhanga_raja_yoga: "Career",
};
// What each yoga's result (PVR ch. 11, PyJHora's texts) does to the topics of "Predictions by topic": + good, - bad.
// verdicts.js weighs these; the first topic is also the fallback topic of the yoga's sentence.
export const YOGA_EFFECT = {
  vesi_yoga: "Personality+", vosi_yoga: "Personality+", ubhayachara_yoga: "Personality+ Career+", nipuna_yoga: "Education+",
  sunaphaa_yoga: "Wealth+ Career+", anaphaa_yoga: "Personality+ Health+", duradhara_yoga: "Wealth+ Vehicles+",
  kemadruma_yoga: "Wealth- Personality-", chandra_mangala_yoga: "Wealth+", adhi_yoga: "Career+", ruchaka_yoga: "Personality+ Enemies+",
  bhadra_yoga: "Personality+ Education+", sasa_yoga: "Personality+", maalavya_yoga: "Personality+ Health+ Vehicles+",
  hamsa_yoga: "Personality+ Other+", subha_yoga: "Personality+ Appearance+", asubha_yoga: "Personality-",
  gaja_kesari_yoga: "Career+ Wealth+", guru_mangala_yoga: "Personality+", amala_yoga: "Career+", parvata_yoga: "Personality+",
  kaahala_yoga: "Career+", kahala_yoga: "Career+", lakshmi_yoga: "Wealth+ Children+", saraswathi_yoga: "Education+",
  dharma_karmadhipati_raja_yoga: "Career+", vipareetha_raja_yoga: "Career+", neecha_bhanga_raja_yoga: "Career+",
  // Naabhasa yogas (felt in all dasas)
  rajju_yoga: "Travel+", musala_yoga: "Career+ Children+", nala_yoga: "Wealth+ Health-", maalaa_yoga: "Vehicles+ Marriage+",
  sarpa_yoga: "Personality- Wealth-", gadaa_yoga: "Wealth+", sakata_yoga: "Health- Wealth-", vihanga_yoga: "Travel+ Personality-",
  sringaataka_yoga: "Wealth+ Marriage+", hala_yoga: "Wealth-", vajra_yoga: "Enemies+", yava_yoga: "Children+ Wealth+",
  kamala_yoga: "Career+ Health+", vaapi_yoga: "Wealth+", yoopa_yoga: "Other+ Marriage+", sara_yoga: "Personality-",
  sakti_yoga: "Wealth- Career-", danda_yoga: "Marriage- Children-", naukaa_yoga: "Wealth+ Personality-",
  koota_yoga: "Wealth- Personality-", chatra_yoga: "Career+ Health+", chaapa_yoga: "Personality-", ardha_chandra_yoga: "Career+",
  chakra_yoga: "Career+", samudra_yoga: "Wealth+", veenaa_yoga: "Wealth+ Career+", daama_yoga: "Wealth+ Children+",
  paasa_yoga: "Enemies-", kedaara_yoga: "Wealth+", soola_yoga: "Wealth-", yuga_yoga: "Wealth- Children-", gola_yoga: "Wealth- Education-",
  // Other popular yogas
  chaamara_yoga: "Career+ Education+", sankha_yoga: "Wealth+ Marriage+ Children+", bheri_yoga: "Wealth+ Marriage+ Children+",
  mridanga_yoga: "Career+", sreenaatha_yoga: "Career+ Wealth+", matsya_yoga: "Other+ Education+", koorma_yoga: "Career+",
  khadga_yoga: "Wealth+ Education+", kusuma_yoga: "Career+", kalaanidhi_yoga: "Education+ Health+", kalpadruma_yoga: "Career+ Wealth+",
  lagnaadhi_yoga: "Career+ Education+", hari_yoga: "Wealth+ Children+", hara_yoga: "Wealth+ Children+",
  brahma_yoga: "Wealth+ Children+ Education+", vishnu_yoga: "Career+ Health+", siva_yoga: "Career+ Enemies+",
  trilochana_yoga: "Wealth+ Enemies+", gouri_yoga: "Parents+ Marriage+", chandikaa_yoga: "Wealth+ Enemies+",
  saarada_yoga: "Education+ Marriage+ Children+", bhaarathi_yoga: "Education+", amsaavatara_yoga: "Career+",
  devendra_yoga: "Career+ Appearance+", indra_yoga: "Career+", ravi_yoga: "Education+ Career+", bhaaskara_yoga: "Wealth+ Education+",
  kulavardhana_yoga: "Children+ Wealth+", vasumathi_yoga: "Wealth+", gandharva_yoga: "Education+ Career+", go_yoga: "Wealth+ Parents+",
  vidyut_yoga: "Wealth+", chapa_yoga: "Career+ Wealth+", pushkala_yoga: "Wealth+ Career+", makuta_yoga: "Career+",
  jaya_yoga: "Enemies+ Health+", harsha_yoga: "Health+ Enemies+", sarala_yoga: "Health+ Enemies+", vimala_yoga: "Wealth+ Personality+",
};
export const yogaEffects = (k) => (YOGA_EFFECT[k] || (/^dhana/.test(k) ? "Wealth+" : /^dharidhra/.test(k) ? "Wealth-" : ""))
  .split(" ").filter(Boolean).map((t) => [t.slice(0, -1), t.endsWith("+") ? 1 : -1]);
const yogaTopic = (k) => YOGA_TOPIC[k] || yogaEffects(k)[0]?.[0] || "Other";
const DOSHA_TOPIC = { kala_sarpa: "Other", manglik: "Marriage", pitru: "Parents", guru_chandal: "Other",
  ganda_moola: "Parents", kalathra: "Marriage", ghata: "Other", shrapit: "Other" };
const DOSHA_ORDER = ["kala_sarpa", "manglik", "pitru", "guru_chandal", "ganda_moola", "kalathra", "ghata", "shrapit"];
const GANDA_MOOLA_STARS = [1, 9, 10, 18, 19, 27];

// found: findYogas(chart, tables); texts: data/yogas.json.
export function yogaReadings(found, texts) {
  // Yogas sharing a name (Dhana, Dharidhra) are shown once, with every rule that applies.
  const keys = found.yogas.filter((k) => !(k === "dharidhra_yoga" && found.yogas.some((x) => /^dharidhra_yoga_\d/.test(x))));
  const groups = new Map();
  for (const k of keys) {
    const [name, rule, result] = texts.yogas[k];
    if (!groups.has(name)) groups.set(name, { keys: [], name, rules: [], result, topic: yogaTopic(k) });
    const g = groups.get(name);
    g.keys.push(k); g.rules.push(rule);
  }
  const yogas = [...groups.values()];
  const raja = Object.entries(found.raja).map(([k, pairs]) => {
    const [name, rule, result] = texts.raja[k];
    return { key: k, name, rule, result, topic: yogaTopic(k), pairs: pairs.map(([a, b]) => `${NAMES[a]} and ${NAMES[b]}`) };
  });
  const D = texts.doshas, d = found.doshas, last = (a) => a[a.length - 1];
  const doshas = DOSHA_ORDER.map((k) => {
    const x = d[k], m = D[k], paras = [];
    if (x.present) {
      if (k === "kala_sarpa") paras.push(last(m), m[x.house]);
      if (k === "manglik") {
        paras.push(last(m), m[x.house]);
        const e = D.manglik_exceptions;
        if (x.exceptions.length) paras.push(last(e), ...x.exceptions.map((i) => "• " + e[i]));
        else paras.push(e[0]);
      }
      if (k === "pitru") paras.push(last(m), ...x.reasons.map((i) => "• " + m[i]));
      if (k === "guru_chandal") { paras.push(last(m)); if (x.jupiter_stronger) paras.push(texts.guru_stronger[String(x.with)]); paras.push(m[x.house]); }
      if (k === "ganda_moola") paras.push(last(m), m[GANDA_MOOLA_STARS.indexOf(x.star) + 1]);
      if (k === "kalathra") paras.push(last(m));
      if (k === "ghata" || k === "shrapit") paras.push(last(m), m[x.house]);
    }
    return { key: k, name: texts.dosha_names[k], present: x.present, paras: paras.filter(Boolean), topic: DOSHA_TOPIC[k] };
  });
  const absent = Object.keys(texts.yogas).filter((k) => !found.yogas.includes(k)).map((k) => texts.yogas[k][0]);
  return { yogas, raja, doshas, absent: [...new Set(absent)].filter((n) => !groups.has(n)) };
}

// ------------------------------------------------------------------ combust and retrograde grahas
// Classical combustion limits (Surya Siddhanta), in degrees from Surya; the smaller one when retrograde.
const ORB = { 1: 12, 2: 17, 3: 14, 4: 11, 5: 10, 6: 15 }, ORB_RETRO = { 3: 12, 5: 8 };
const SIGNIFIES = {
  1: "the mind, the mother and peace of mind", 2: "courage, energy, brothers and sisters, and land",
  3: "intellect, speech, learning, trade and friends", 4: "wisdom, children, teachers, wealth and good fortune",
  5: "marriage and the spouse, comforts, vehicles and the arts", 6: "work, discipline, servants, longevity and steady effort",
};
const GRAHA_TOPIC = { 1: "Personality", 2: "Siblings", 3: "Education", 4: "Children", 5: "Marriage", 6: "Career" };
const sep = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const deg = (x) => `${Math.floor(x)}°${String(Math.round((x % 1) * 60)).padStart(2, "0")}′`;

export function combustRetro(chart) {
  const sun = chart.planets[0].lon, out = [];
  for (const p of chart.planets.filter((q) => q.id >= 1 && q.id <= 6)) {
    const s = sep(p.lon, sun), orb = (p.retro && ORB_RETRO[p.id]) || ORB[p.id];
    const combust = s <= orb;
    if (!combust && !p.retro) continue;
    const rules = chart.rasis.filter((r) => r.lord_id === p.id).map((r) => "H" + r.house);
    const where = rules.length ? ` and the bhava${rules.length > 1 ? "s" : ""} it rules (${list(rules)})` : "";
    const texts = [];
    if (combust) {
      let t = `${p.name} is combust (asta): ${deg(s)} from Surya, within the classical limit of ${orb}°. Classical texts say a combust graha loses strength, so the matters it stands for (${SIGNIFIES[p.id]})${where} tend to give weaker or delayed results, and yogas it forms lose some of their good effect.`;
      if (p.id === 3) t += " Budha is never far from Surya and is often combust; many authors treat his combustion as mild.";
      if (p.id === 1) t += " For Chandra this means a birth close to Amavasya (new Moon), when Chandra is weak.";
      texts.push(t);
    }
    if (p.retro) texts.push(`${p.name} is retrograde (vakri). Classical texts count a vakri graha as strong in motion (cheshta bala), but its results tend to come late or only after repeated effort, so matters of ${SIGNIFIES[p.id]}${where} may need patience and a second attempt.`);
    out.push({ id: p.id, name: p.name, combust, retro: p.retro, sep: s, orb, text: texts.join(" "), topic: GRAHA_TOPIC[p.id] });
  }
  return out;
}

// ------------------------------------------------------------------ the last 6 months and the coming year
// Transits counted from the Janma rasi (Chandra's rasi). Favourable houses, classically: Guru 2, 5, 7, 9, 11;
// Shani 3, 6, 11; Rahu and Ketu 3, 6, 11.
const GOCHARA = {
  4: {
    1: "Mixed: a change of place or post, extra expenses and some worry are likely; keep plans flexible.",
    2: "Favourable: money comes in, the family is happy and speech is pleasing.",
    3: "Less favourable: obstacles and changes; progress needs extra effort.",
    4: "Less favourable: worries about home, property, vehicles or relatives.",
    5: "Very favourable: good for children, studies, new ideas and prosperity.",
    6: "Less favourable: trouble from rivals, debts or health; avoid disputes.",
    7: "Favourable: good for marriage and partnerships, comforts and pleasant journeys.",
    8: "Unfavourable: difficulties, health concerns and unexpected losses; be patient and careful.",
    9: "Very favourable: good fortune, blessings of elders and teachers, charity and pilgrimage.",
    10: "Mixed: changes at work; position or reputation may be tested, so act carefully.",
    11: "Very favourable: gains, recognition and fulfilment of wishes.",
    12: "Less favourable: heavy expenses and distant travel; spend wisely.",
  },
  6: {
    1: "Sade Sati, middle phase (Shani over the Janma rasi): strain on health and mind, delays and heavy duties; steady effort carries one through.",
    2: "Sade Sati, last phase: pressure on money and family; speak carefully and avoid waste.",
    3: "Favourable: courage, success over obstacles and gains through effort.",
    4: "Ardhashtama (Kantaka) Shani: worries about home, property, vehicles or mother; peace of mind may suffer.",
    5: "Less favourable: worries about children and errors of judgement; avoid speculation.",
    6: "Favourable: victory over rivals and illness, gains and good health.",
    7: "Less favourable: strain in marriage or partnerships, and tiring journeys.",
    8: "Ashtama Shani, classically one of the hardest transits: obstacles, health problems and delays; avoid risks.",
    9: "Less favourable: hindrances to fortune, differences with father or elders.",
    10: "Mixed: heavy responsibilities and changes at work; hard work is needed.",
    11: "Very favourable: gains, more income and plans fulfilled.",
    12: "Sade Sati, first phase: expenses, travel and loss of sleep or peace; plan money carefully.",
  },
  7: {
    1: "Restlessness, confusion and health worries; avoid hasty decisions.", 2: "Strain on money and family; guard your speech.",
    3: "Favourable: courage, success and gains through your own efforts.", 4: "Unrest at home and worries about property or mother.",
    5: "Worries about children or plans; avoid speculation.", 6: "Favourable: victory over rivals and recovery from illness.",
    7: "Strain in marriage or partnerships; take care on journeys.", 8: "Hidden troubles and health concerns; be careful.",
    9: "Obstacles to fortune; differences with father or elders.", 10: "Changes and uncertainty at work.",
    11: "Favourable: gains and wishes fulfilled, often from unusual sources.", 12: "Expenses, travel and loss of sleep.",
  },
  8: {
    1: "Low energy, worries and a pull towards withdrawal or spiritual interests.", 2: "Family disputes or loss of money; speak carefully.",
    3: "Favourable: courage, success and a good name.", 4: "Unrest at home; worries about mother or property.",
    5: "Anxiety about children and unclear thinking.", 6: "Favourable: victory over rivals and good health.",
    7: "Strain with the spouse or partners.", 8: "Health concerns and unexpected trouble.",
    9: "Obstacles to fortune; interest in spiritual matters.", 10: "Setbacks or changes at work.",
    11: "Favourable: gains and success.", 12: "Expenses and losses, but good for spiritual pursuits.",
  },
};
const MARGIN = { 4: 420, 6: 1100, 7: 600, 8: 600 }; // days searched beyond the window to find each sign change

// engine: the Engine (for transit positions and dates). nowMs: the present moment (Date.now()).
export function periodOutlook(chart, engine, nowMs = Date.now()) {
  const tz = chart.input.tz, now = nowMs / 86400000 + 2440587.5 + tz / 24; // local-time Julian day, like the dasa dates
  const from = now - 182.625, to = now + 365.25;
  const status = (a, b) => (b <= now ? "past" : a > now ? "coming" : "now");
  const bhuktis = [];
  chart.dasha.mahas.forEach((m, i) => m.bhuktis.forEach((b, j) => {
    if (b.end > from && b.start < to) bhuktis.push({ maha: m.name, bhukti: b.name, start_date: b.start_date, end_date: b.end_date,
      start: b.start, end: b.end, lords: [m.lord, b.lord],
      status: status(b.start, b.end), text: chart.predictions.dasha[i].bhuktis[j].text });
  }));
  const moon = chart.planets[1].sign, lagna = chart.lagna.sign, transits = [];
  for (const id of [6, 4, 7, 8]) {
    const start = Math.floor(from - MARGIN[id]), end = Math.ceil(to + MARGIN[id]);
    const signAt = (d) => Math.floor(engine.siderealLon(id, d - tz / 24, chart.input.ayanamsa) / 30);
    let segStart = start, cur = signAt(start);
    const segs = [];
    for (let d = start + 1; d <= end; d++) {
      const s = signAt(d);
      if (s !== cur) { segs.push([cur, segStart, d]); cur = s; segStart = d; }
    }
    segs.push([cur, segStart, end + 1]);
    for (const [sign, a, b] of segs) {
      if (b <= from || a >= to) continue;
      const h = rel(moon, sign);
      transits.push({ id, name: NAMES[id], sign, rasi: RASI[sign], fromMoon: h, fromLagna: rel(lagna, sign), startJd: a === start ? null : a,
        start_date: a === start ? null : engine.dateOf(a), end_date: b === end + 1 ? null : engine.dateOf(b - 1),
        status: status(a, b), text: GOCHARA[id][h] });
    }
  }
  return { from: engine.dateOf(from), to: engine.dateOf(to), today: engine.dateOf(now), fromJd: from, toJd: to, nowJd: now, janma: RASI[moon], bhuktis, transits };
}

// ------------------------------------------------------------------ items for "Predictions by topic"
export function topicItems(yr, cr) {
  const items = [];
  for (const y of yr.yogas) items.push({ text: y.result, source: y.name, fallback: y.topic });
  for (const r of yr.raja) items.push({ text: r.result, source: `${r.name} (${r.pairs.join("; ")})`, fallback: r.topic });
  // Doshas: the readings, not the bulleted lists of rules and exceptions.
  for (const d of yr.doshas) if (d.present) d.paras.filter((t) => !t.startsWith("• ")).forEach((t) => items.push({ text: t, source: d.name, fallback: d.topic }));
  for (const c of cr) items.push({ text: c.text, source: `${c.name} ${[c.combust && "combust", c.retro && "retrograde"].filter(Boolean).join(" and ")}`, fallback: c.topic });
  return items;
}
