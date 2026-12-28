// Rasi qualities from P.V.R. Narasimha Rao, "Vedic Astrology: An Integrated Approach", §2.2.7 (sattwa, rajas and
// tamas) and §2.2.8 (rasis and directions), summarised in our own words. Rasi numbers: 0 Mesha ... 11 Meena.
export const PVR_BOOK = "P.V.R. Narasimha Rao, Vedic Astrology: An Integrated Approach";

// §2.2.7: Kataka, Simha, Dhanus, Meena are saattwik; Mesha, Vrishabha, Tula, Vrischika raajasik;
// Mithuna, Kanya, Makara, Kumbha taamasik.
export const RASI_GUNA = ["rajas", "rajas", "tamas", "sattwa", "sattwa", "tamas", "rajas", "rajas", "sattwa", "tamas", "tamas", "sattwa"];
export const GUNA = {
  sattwa: { adj: "saattwik", meaning: "purity and truthfulness: calm, not disturbed by petty things" },
  rajas: { adj: "raajasik", meaning: "energy and passion: active, and quick to respond with force" },
  tamas: { adj: "taamasik", meaning: "darkness and inertia: a pull towards wrong or thoughtless action" },
};

// §2.2.8: Mesha, Simha, Dhanus east; Vrishabha, Kanya, Makara south; Mithuna, Tula, Kumbha west;
// Kataka, Vrischika, Meena north. (So the directions run east, south, west, north from Mesha, repeating.)
export const RASI_DIRECTION = (sign) => ["east", "south", "west", "north"][sign % 4];

// §2.3 "Indications of Rasis": for each rasi, the part of the body, the places, the look and the nature it
// indicates, and the work or fields where the book names them. Sorted into groups by us; spelling corrected.
export const RASI_IND = [
  { body: "head", places: "forests", work: "leadership",
    looks: "ruddy, large forehead, thick eyebrows, dry, lean, tall", nature: "dynamic, enterprising, valiant, hasty, impulsive, restless, overbearing" },
  { body: "face", places: "meadows, plains, luxury halls, dining halls, eating places", work: "",
    looks: "beautiful, fine teeth, large eyes, thick hair, stout", nature: "stable, sluggish, loyal, luxurious, faithful" },
  { body: "chest", places: "gardens, schools, colleges, study rooms", work: "communication, journalism, schools and colleges, cables, telephones, newspapers",
    looks: "tall, well-built, prominent cheeks, thick hair, broad chest", nature: "curious, learned, jovial" },
  { body: "heart and breast", places: "watery fields, rivers, canals, kitchens", work: "food",
    looks: "attractive, small build", nature: "emotional, deeply attached, mother-like, sensitive" },
  { body: "stomach, digestion and navel", places: "mountains, forests, caves, deserts, palaces, parks, forts", work: "boilers, steel factories",
    looks: "thin, dry", nature: "hot, royal, self-proud, insolent, domineering" },
  { body: "hip and appendix", places: "lush gardens, fields, orchards, libraries, bookstores, farms", work: "",
    looks: "physically weak", nature: "intelligent, sharp, an orator, nervous, discreet, tactful" },
  { body: "groin", places: "markets, trade centres, banks, hotels, amusement parks, toilets", work: "business, trade, banks, hotels, entertainment, cosmetics",
    looks: "", nature: "balanced, wise, a good talker" },
  { body: "private parts", places: "holes, deep caves, mines, garages", work: "",
    looks: "small build, dusky complexion, bright eyes", nature: "secretive, scheming, drawn to the occult, the best friend or the worst enemy, peevish, sensitive" },
  { body: "thighs (also: falling)", places: "government offices, aircraft", work: "law (attorneys), government offices, aircraft",
    looks: "sparse hair, muscular, deep eyes, upright", nature: "royal, honest, genial, a gambler" },
  { body: "knees", places: "marshlands, watery places, bushes, places of alligators and beasts", work: "",
    looks: "slender build, long neck, prominent teeth", nature: "witty, a perfectionist, patient, an organiser, cautious, secretive, pragmatic" },
  { body: "ankles", places: "mountain springs, places with water", work: "charity, philosophy",
    looks: "tall, bony, small eyes, ill-formed teeth, coarse hair", nature: "hard-working, stoic, honest" },
  { body: "feet", places: "oceans, seas, prisons, hospitals, hermitages", work: "",
    looks: "short, plump, large eyes, large eyebrows", nature: "lazy, emotional, timid, honest, irresolute, talkative, intuitive" },
];

// The look of each graha (0 Surya ... 8 Ketu), after Parasara, Brihat Parasara Hora Sastra ch. 3 (the grahas'
// natures), summarised in our own words. Rahu and Ketu are given for completeness: they rule no rasi here and
// never lead by shadbala, so the page does not use them yet.
export const GRAHA_LOOKS = [
  "a square, medium build, reddish-brown eyes and thin hair on the head, with a warm, bilious constitution",
  "a round, full body, a pleasant face, attractive eyes and a soft voice",
  "a lean, compact, youthful body with a narrow waist, reddish eyes and a quick, fiery bearing",
  "a well-formed, youthful body, a lively face and quick, witty speech",
  "a large, heavy build, light-brown hair and eyes, and a dignified bearing",
  "a charming, graceful look, large fine eyes and dark, curly hair",
  "a lean, tall body, deep-set eyes, large teeth, coarse hair and a slow gait",
  "a dark, smoky complexion and a lean, wiry frame",
  "a smoky complexion like Rahu's, often with a scar or mark",
];
const GRAHA_BUILD = ["a square, medium build", "a round, full body", "a lean, compact body", "a youthful, lively build", "a large, heavy build",
  "a graceful look and fine eyes", "a lean, tall body", "a dark, wiry frame", "a smoky complexion"]; // the gist of GRAHA_LOOKS
export const BPHS = "Parasara, Brihat Parasara Hora Sastra, ch. 3";
const NAMES9 = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const OWNER = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4]; // lord of each rasi, Mesha ... Meena

// Appearance, led by the Lagna (the body is read from the Lagna; Chandra's rasi, in the Janma rasi texts, only adds
// to it). In this order, each with a fixed topic so it opens the Appearance tab:
//  1. the look of the Lagna rasi (PVR §2.3);
//  2. the look of the Lagna lord (BPHS ch. 3), as clear as the lord is strong (its Real strength);
//  3. the strongest graha in or aspecting the Lagna, when it is stronger than the Lagna lord by shadbala (the
//     classics let the strongest influence on the Lagna shape the body; choosing by shadbala is the site's rule,
//     as for the group leader of PVR §15.2);
//  4. the navamsa Lagna and its lord, which the classics also read for the form (Brihat Jataka puts the body after
//     the lord of the rising navamsa); given as a refinement.
export function looksItems(chart, { vargaSign, groupLeader } = {}) {
  const L = chart.lagna.sign, ll = OWNER[L], items = [], src = `${PVR_BOOK.split(",")[0]}, §2.3`;
  const push = (text, source) => items.push({ text, source, topic: "Appearance", neutral: true }); // descriptions: never "outweighed"
  if (RASI_IND[L].looks) push(`The Lagna is in ${RASI[L]}, which gives this look: ${RASI_IND[L].looks}.`, `Lagna rasi (${src})`);
  const st = chart.real?.[ll], sc = st?.score;
  const how = sc === undefined ? "" : sc >= 70 ? `; it is strong (Real strength ${sc}%), so its look shows clearly`
    : sc >= 45 ? `; it is of moderate strength (Real strength ${sc}%), so its look blends with the Lagna rasi's`
    : `; it is weak (Real strength ${sc}%), so its look shows only faintly and the Lagna rasi's look leads`;
  push(`The Lagna lord ${NAMES9[ll]} gives ${GRAHA_LOOKS[ll]}${how}.`, `Lagna lord's look (${BPHS})`);
  if (groupLeader) {
    const inL = chart.planets.filter((p) => p.sign === L && p.id < 7).map((p) => p.id);
    const asp = chart.planets.filter((p) => p.id < 7 && p.aspects.some((a) => a.sign === L)).map((p) => p.id);
    const lead = groupLeader(chart, [ll, ...inL, ...asp]);
    if (lead !== null && lead !== ll)
      push(`${NAMES9[lead]}, which ${inL.includes(lead) ? "sits in" : "aspects"} the Lagna and is stronger than the Lagna lord by shadbala, also shapes the look: ${GRAHA_LOOKS[lead]}.`,
        `Strongest influence on the Lagna (${BPHS}; chosen by shadbala, the site's rule)`);
  }
  if (vargaSign) {
    const n = vargaSign(9, L, chart.lagna.deg), nl = OWNER[n];
    push(`The navamsa Lagna is in ${RASI[n]}${RASI_IND[n].looks ? ` (${RASI_IND[n].looks})` : ""}, ruled by ${NAMES9[nl]}${nl === ll ? ", the Lagna lord itself, which confirms its look" : `, which adds ${GRAHA_BUILD[nl]}`}; the navamsa refines the look given by the rasi chart.`,
      `Navamsa Lagna (${src}; ${BPHS})`);
  }
  return items;
}

// Topic items from the Lagna rasi and Chandra's rasi: nature, nature and guna under Personality.
// (Reading the Lagna rasi for the body and nature, and Chandra's rasi for the mind, is the usual practice; the
// words are the book's indications for those rasis.)
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
export function pvrItems(chart) {
  const L = chart.lagna.sign, M = chart.planets[1].sign, src = `${PVR_BOOK.split(",")[0]}, §2.2.7 and §2.3`, items = [];
  const g = (s) => GUNA[RASI_GUNA[s]];
  items.push({ text: `The Lagna is in ${RASI[L]}, a ${g(L).adj} rasi (${g(L).meaning}); its nature is ${RASI_IND[L].nature}.`, source: `Lagna rasi (${src})`, fallback: "Personality" });
  items.push({ text: `Chandra, the mind, is in ${RASI[M]}, a ${g(M).adj} rasi (${g(M).meaning}); its nature is ${RASI_IND[M].nature}.`, source: `Chandra's rasi (${src})`, fallback: "Personality" });
  // The nature of the Lagna lord by its element (§3.2.8): applying it to the Lagna lord is this site's use.
  const ll = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4][L], t = GRAHA_PVR[ll].tattva, NM = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"];
  items.push({ text: `The Lagna lord ${NM[ll]} is a graha of the ${t} element, which governs ${TATTVA_NATURE[t]}; this colours the whole personality.`, source: `Lagna lord's element (${PVR_BOOK.split(",")[0]}, §3.2.8)`, fallback: "Personality" });
  // Favourite taste (ch. 3, grahas and tastes): H2 shows the preference in food, and the grahas influencing it may
  // decide the favourite taste. Influence here = in H2, aspecting H2, or lord of H2 (this choice is the site's).
  const ASP = { 2: [4, 7, 8], 4: [5, 7, 9], 6: [3, 7, 10] }, hOf = (sg) => ((sg - L + 12) % 12) + 1;
  const h2 = (L + 1) % 12, inH2 = chart.planets.filter((p) => p.sign === h2).map((p) => p.id);
  const aspH2 = chart.planets.filter((p) => (ASP[p.id] || [7]).some((k) => ((hOf(p.sign) + k - 2) % 12) + 1 === 2)).map((p) => p.id);
  const infl = [...new Set([...inH2, ...aspH2, [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4][h2]])].filter((id) => id < 7);
  const NN = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"];
  const tastes = infl.map((id) => `${GRAHA_PVR[id].taste} (${NN[id]}${GRAHA_PVR[id].eg ? ": " + GRAHA_PVR[id].eg : ""})`);
  items.push({ text: `H2, which shows one's preference in food, is influenced by ${infl.map((id) => NN[id]).join(", ").replace(/, ([^,]*)$/, " and $1")}, so the favourite tastes may be ${tastes.join("; ").replace(/; ([^;]*)$/, " and $1")}.`,
    source: `Favourite taste (${PVR_BOOK.split(",")[0]}, ch. 3, grahas and tastes)`, fallback: "Health" });
  return items;
}

// §3.2.5–3.2.8, for each graha (0 Surya ... 8 Ketu): its place in the planetary cabinet, ruling deity, sex and
// element (tattva), with the basic nature the book draws from the element. The book gives no deity, sex or
// element for Rahu and Ketu.
// taste: the book's passage on grahas and tastes (ch. 3), with its examples; none is given for Rahu and Ketu.
export const GRAHA_PVR = [
  { cabinet: "king", deity: "Agni (the fire god)", sex: "male", tattva: "Agni (fire)", taste: "pungent", eg: "onion, ginger, pepper" },
  { cabinet: "king", deity: "Varuna (the rain god)", sex: "female", tattva: "Jala (water)", taste: "saline", eg: "sea salt, rock salt" },
  { cabinet: "army chief", deity: "Subrahmanya (the army chief of the gods)", sex: "male", tattva: "Agni (fire)", taste: "bitter", eg: "bitter gourd (karela), dandelion root, rhubarb root, neem leaves" },
  { cabinet: "prince", deity: "Maha Vishnu (the supreme sustaining force)", sex: "eunuch", tattva: "Bhoo (earth)", taste: "mixed", eg: "" },
  { cabinet: "minister", deity: "Indra (the ruler of the gods)", sex: "male", tattva: "Aakaasa (ether)", taste: "sweet", eg: "sugar, dates" },
  { cabinet: "minister", deity: "Sachi Devi (Indra's wife)", sex: "female", tattva: "Jala (water)", taste: "sour", eg: "lemon, tamarind" },
  { cabinet: "servant", deity: "Brahma (the creator)", sex: "eunuch", tattva: "Vaayu (air)", taste: "astringent", eg: "plantain, pomegranate" },
  { cabinet: "army", deity: "", sex: "", tattva: "", taste: "", eg: "" },
  { cabinet: "army", deity: "", sex: "", tattva: "", taste: "", eg: "" },
];
// The book's examples of what a graha can bring when its troubles are indicated, and so which taste to cut down then.
export const TASTE_CAUTION = { 1: "Chandra governs blood, so too much salt in his troubled periods may raise blood pressure",
  4: "too many sweets in Guru's troubled periods may bring too much fat or other Guru-related troubles" };
// The basic nature of each element as the book describes it for its ruling graha (Mangal fire, Budha earth,
// Shani air, Shukra water, Guru ether; Surya shares fire and Chandra water).
export const TATTVA_NATURE = {
  "Agni (fire)": "leadership and enterprise", "Bhoo (earth)": "memory and logical ability", "Vaayu (air)": "wandering and a free spirit",
  "Jala (water)": "imaginative and creative work", "Aakaasa (ether)": "wisdom, intelligence and the perceiving of knowledge",
};

// The mood of a graha by its dignity (ch. 3, the passage on own rasi, moolatrikona, exaltation and debilitation):
// own rasi is its home (natural and comfortable), moolatrikona its office (formal duty, powerful and duty-minded),
// exaltation its favourite picnic (excited), debilitation its worst party (unhappy, stuck where it hates to be).
export const MOOD = {
  home: "at home: natural and comfortable", office: "at the office: formal, powerful and duty-minded",
  picnic: "at a favourite picnic: excited", worst: "stuck at the worst party: unhappy",
};
export function moods(p, codes) {
  const m = [];
  if (p.dignity === codes.exalted) m.push("picnic");
  if (p.moolatrikona_sign) m.push("office");
  else if (p.dignity === codes.owner) m.push("home");
  if (p.dignity === codes.debilitated) m.push("worst");
  return m;
}

// Temporary (tatkaala) and compound relationships (ch. 3, Table 8). A graha in the 2nd, 3rd, 4th, 10th, 11th or
// 12th rasi from another is its temporary friend; anywhere else (the same rasi included) a temporary enemy.
// Compound codes as in PyJHora: 4 adhimitra, 3 mitra, 2 sama, 1 satru, 0 adhisatru.
export const COMPOUND = ["adhisatru (bad enemy)", "satru (enemy)", "sama (neutral)", "mitra (friend)", "adhimitra (good friend)"];
export const TEMP_FRIEND_POS = [1, 2, 3, 9, 10, 11];
export function relations(signs, natural) {
  const temp = [], comp = [];
  for (let p = 0; p < 9; p++) {
    temp.push([]); comp.push([]);
    for (let q = 0; q < 9; q++) {
      if (p === q) { temp[p].push(null); comp[p].push(null); continue; }
      const tf = TEMP_FRIEND_POS.includes((signs[q] - signs[p] + 12) % 12), n = natural[p][q]; // 3 friend, 2 neutral, 1 enemy
      temp[p].push(tf);
      comp[p].push(n === 3 ? (tf ? 4 : 2) : n === 2 ? (tf ? 3 : 1) : (tf ? 2 : 0));
    }
  }
  return { temp, comp };
}
