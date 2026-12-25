// Jadagam chart engine: a JavaScript port of the parts of PyJHora (AGPL-3.0) this site uses.
// It calls Swiss Ephemeris (WebAssembly) with the same settings PyJHora uses, so results match it:
//   planets: true positions, sidereal, true node for Rahu (Ketu = Rahu + 180)
//   lagna:   swe_houses_ex with the sidereal flag
//   Vimsottari dasa: PyJHora's default "true tropical year" (dasa years follow the Sun's returns)
// Runs in the browser and in Node (for the comparison tests in tools/).

export const PLANETS = [
  { id: 0, name: "Surya", short: "Su", color: "#e8590c", se: 0 },
  { id: 1, name: "Chandra", short: "Ch", color: "#868e96", se: 1 },
  { id: 2, name: "Mangal", short: "Ma", color: "#e03131", se: 4 },
  { id: 3, name: "Budha", short: "Bu", color: "#2f9e44", se: 2 },
  { id: 4, name: "Guru", short: "Gu", color: "#f59f00", se: 5 },
  { id: 5, name: "Shukra", short: "Sk", color: "#d6336c", se: 3 },
  { id: 6, name: "Shani", short: "Sa", color: "#1c3d8c", se: 6 },
  { id: 7, name: "Rahu", short: "Ra", color: "#5f3dc4", se: 11 },
  { id: 8, name: "Ketu", short: "Ke", color: "#8d6e63", se: null },
];
export const RASIS = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya",
  "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
// Classical tattva cycle from Mesha: fire, earth, air, water.
export const ELEMENTS = ["Fire", "Earth", "Air", "Water"];
export const PURUSHARTHA = ["Dharma", "Artha", "Kama", "Moksha"];
export const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu",
  "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati",
  "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana",
  "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
// Drishti counted inclusively from the graha's own house (7 = the 7th house from it).
export const ASPECTS = { 6: [3, 7, 10], 2: [4, 7, 8], 4: [5, 7, 9] }; // Shani, Mangal, Guru; others [7]
// Swiss Ephemeris sidereal mode numbers (PyJHora const.available_ayanamsa_modes).
export const AYANAMSAS = { LAHIRI: 1, TRUE_PUSHYA: 29, RAMAN: 3, KP: 5, TRUE_CITRA: 27, YUKTESHWAR: 7 };

const FLG_SWIEPH = 2, FLG_TRUEPOS = 16, FLG_SPEED = 256, FLG_SIDEREAL = 65536;
const PLANET_FLAGS = FLG_SWIEPH | FLG_SPEED | FLG_TRUEPOS | FLG_SIDEREAL; // PyJHora drik.PLANET_FLAGS
const LAGNA_FLAGS = FLG_SWIEPH | FLG_SIDEREAL | 912;                     // PyJHora drik.ascendant
const TROPICAL = FLG_SWIEPH;                                              // dasa year: tropical Sun
const VIM_SEQ = [0, 1, 2, 7, 4, 6, 3, 8, 5];
const ONE_STAR = 360 / 27;
const AVG_GREG_YEAR = 365.2425;

const norm = (x) => ((x % 360) + 360) % 360;

export function dms(deg) {
  let d = Math.floor(deg), mf = (deg - d) * 60, m = Math.floor(mf), s = Math.round((mf - m) * 60);
  if (s === 60) { m += 1; s = 0; }
  if (m === 60) { d += 1; m = 0; }
  return `${d}°${String(m).padStart(2, "0")}′${String(s).padStart(2, "0")}″`;
}

export function nakshatraOf(lon) {
  const n = Math.floor(lon / ONE_STAR);
  const pada = Math.floor((lon % ONE_STAR) / (360 / 108)) + 1;
  return { nakshatra: NAKSHATRAS[n], index: n, pada };
}

// Navamsa (D9) rasi: each 3°20' pada is one navamsa, cycling Mesha..Meena from 0° Mesha
// (same as PyJHora's default D9).
export const navamsaOf = (lon) => Math.floor((lon * 9) / 30) % 12;

export const houseOffsetsOf = (id) => ASPECTS[id] || [7];

export class Engine {
  constructor(swe, tables, texts) {
    this.swe = swe;
    this.tables = tables;
    this.texts = texts;
    const c = tables.strength_codes;
    this.dignity = {
      [c.owner]: ["Swakshetra", "own sign", "Sw"], [c.exalted]: ["Uchcha", "exalted", "Uc"],
      [c.friend]: ["Mitra", "friend's sign", "Mi"], [c.neutral]: ["Sama", "neutral sign", ""],
      [c.enemy]: ["Shatru", "enemy's sign", "Sh"], [c.debilitated]: ["Neecha", "debilitated", "Ni"],
    };
  }

  // input: {date:"YYYY-MM-DD", time:"HH:MM[:SS]", lat, lon, tz, place, ayanamsa}
  chart(input) {
    const swe = this.swe;
    const [y, mo, d] = input.date.split("-").map(Number);
    const [hh, mi, ss = 0] = input.time.split(":").map(Number);
    const lat = Number(input.lat), lon = Number(input.lon), tz = Number(input.tz);
    const ayanKey = AYANAMSAS[input.ayanamsa] !== undefined ? input.ayanamsa : "LAHIRI";
    swe.set_sid_mode(AYANAMSAS[ayanKey], 0, 0);

    const jd = swe.julday(y, mo, d, hh + mi / 60 + ss / 3600); // local time, as PyJHora does
    const jdUt = jd - tz / 24;

    const lagnaLon = norm(swe.houses_ex(jdUt, LAGNA_FLAGS, lat, lon, "P").ascmc[0]);
    const lagnaSign = Math.floor(lagnaLon / 30);
    const houseOf = (sign) => ((sign - lagnaSign + 12) % 12) + 1;

    const strengths = this.tables.house_strengths_of_planets;
    const moola = this.tables.moola_trikona_of_planets;
    const planets = PLANETS.map((p) => {
      let lonP, speed;
      if (p.id === 8) {
        const r = swe.calc_ut(jdUt, 11, PLANET_FLAGS);
        lonP = norm(r[0] + 180); speed = r[3];
      } else {
        const r = swe.calc_ut(jdUt, p.se, PLANET_FLAGS);
        lonP = norm(r[0]); speed = r[3];
      }
      const sign = Math.floor(lonP / 30), deg = lonP - sign * 30;
      const h = houseOf(sign);
      const [dig, digEn, digShort] = this.dignity[strengths[p.id][sign]] || ["", "", ""];
      const nk = nakshatraOf(lonP);
      return {
        id: p.id, name: p.name, short: p.short, color: p.color,
        lon: lonP, sign, rasi: RASIS[sign], deg, dms: dms(deg), house: h,
        retro: p.id >= 2 && p.id <= 6 && speed < 0,
        dignity: dig, dignity_en: digEn, dignity_short: digShort,
        moolatrikona_sign: moola[p.id] === sign,
        nakshatra: nk.nakshatra, pada: nk.pada,
        aspects: houseOffsetsOf(p.id).map((o) => ({ offset: o, house: ((h - 1 + o - 1) % 12) + 1, sign: (sign + o - 1) % 12 })),
      };
    });

    const owners = this.tables.house_owners;
    const rasis = RASIS.map((name, s) => {
      const h = houseOf(s);
      return {
        sign: s, name, element: ELEMENTS[s % 4], house: h, purushartha: PURUSHARTHA[(h - 1) % 4],
        lord: PLANETS[owners[s]].name, lord_id: owners[s],
        grahas: planets.filter((p) => p.sign === s).map((p) => p.name),
        aspected_by: planets.filter((p) => p.aspects.some((a) => a.sign === s))
          .map((p) => ({ id: p.id, name: p.name, offset: p.aspects.find((a) => a.sign === s).offset })),
      };
    });

    const lnk = nakshatraOf(lagnaLon);
    const chart = {
      input: { ...input, lat, lon, tz, ayanamsa: ayanKey, ayanamsa_value: swe.get_ayanamsa(jd) },
      jd, lagna: { lon: lagnaLon, sign: lagnaSign, rasi: RASIS[lagnaSign], deg: lagnaLon - lagnaSign * 30,
        dms: dms(lagnaLon - lagnaSign * 30), nakshatra: lnk.nakshatra, pada: lnk.pada },
      planets, rasis,
    };
    // Hora Lagna and Ghatika Lagna (drik.special_ascendant, PyJHora's defaults): Surya's longitude plus 0.5° (HL)
    // or 1.25° (GL) for every minute from sunrise to birth. Sunrise: the centre of Surya's disc on the true horizon
    // (Hindu rising), searched from local midnight of the birth date, as drik.sunrise does.
    const mid = swe.julday(y, mo, d, 0);
    const rise = swe.rise_trans(mid - tz / 24, 0, "", 2, 1 | 128 | 256 | 512, [lon, lat, 0], 0, 0);
    if (rise) {
      const mins = ((hh + mi / 60 + ss / 3600) - ((rise[0] - mid) * 24 + tz)) * 60, sun = planets[0].lon;
      const sl = (rate) => { const l = norm(sun + mins * rate); return { lon: l, sign: Math.floor(l / 30), house: houseOf(Math.floor(l / 30)) }; };
      chart.hl = sl(0.5); chart.gl = sl(1.25); chart.sunrise_mins = mins;
    }
    chart.dasha = this.vimsottari(chart);
    chart.predictions = this.predictions(chart);
    return chart;
  }

  // ------------------------------------------------------------ transits (for the period outlook)
  // Sidereal longitude of graha `id` at a moment given as a UT Julian day, with the given ayanamsa.
  siderealLon(id, jdUt, ayanamsa) {
    this.swe.set_sid_mode(AYANAMSAS[ayanamsa] ?? AYANAMSAS.LAHIRI, 0, 0);
    if (id === 8) return norm(this.swe.calc_ut(jdUt, 11, PLANET_FLAGS)[0] + 180);
    return norm(this.swe.calc_ut(jdUt, PLANETS[id].se, PLANET_FLAGS)[0]);
  }
  // "YYYY-MM-DD" of a Julian day.
  dateOf(jd) { const r = this.swe.revjul(jd, 1); return `${r.year}-${String(r.month).padStart(2, "0")}-${String(r.day).padStart(2, "0")}`; }

  // ------------------------------------------------------------ Vimsottari (PyJHora defaults)
  #sunTropical(jdUt) { return norm(this.swe.calc_ut(jdUt, 0, TROPICAL)[0]); }

  #dasaStart(jdBirth, tz, fractionElapsed, totalYears) { // drik._get_dhasa_start_jd
    const swe = this.swe, jdUt = jdBirth - tz / 24;
    const elapsed = fractionElapsed * totalYears, whole = Math.floor(elapsed), frac = elapsed - whole;
    const birthSun = this.#sunTropical(jdUt);
    let anchor = jdUt;
    for (let i = 0; i < whole; i++) anchor = swe.solcross_ut(birthSun, anchor - AVG_GREG_YEAR - 1, TROPICAL);
    const target = norm(birthSun - frac * 360);
    const startUt = swe.solcross_ut(target, anchor - (frac * AVG_GREG_YEAR + 15), TROPICAL);
    return startUt + tz / 24;
  }

  // Public for dasas.js: the end of a period of `years` dasa years from startJd (local-time Julian days).
  dasaEndJd(startJd, tz, years) { return this.#dasaEnd(startJd, tz, years); }
  dasaStartJd(jdBirth, tz, fractionElapsed, totalYears) { return this.#dasaStart(jdBirth, tz, fractionElapsed, totalYears); }

  #dasaEnd(startJd, tz, years) { // drik._get_dhasa_end_jd
    const jdUt = startJd - tz / 24;
    if (years === 0) return startJd;
    const target = norm(this.#sunTropical(jdUt) + (years % 1) * 360);
    const approx = years * AVG_GREG_YEAR;
    const seed = approx < 1 ? jdUt + approx - 0.001 : jdUt + approx - Math.min(30, approx / 4);
    return this.swe.solcross_ut(target, seed, TROPICAL) + tz / 24;
  }

  // offset: start from the lord of the 1st (birth star), 4th (kshema), 5th (utpanna) or 8th (adhana) star from
  // Chandra's star, keeping the same balance (PVR §16.4.1); PyJHora's star_position_from_moon.
  vimsottari(chart, offset = 1) {
    const swe = this.swe, tz = chart.input.tz, jd = chart.jd, Y = this.tables.vimsottari_years;
    const jdUt = jd - tz / 24;
    const yearLen = swe.solcross_ut(this.#sunTropical(jdUt), jdUt + 300, FLG_SWIEPH) - jdUt; // true tropical year
    const moon = chart.planets[1].lon;
    const nak = Math.floor(moon / ONE_STAR);
    let lord = VIM_SEQ[(((nak + offset - 1 - 2) % 9) + 9) % 9];
    let start = this.#dasaStart(jd, tz, (moon - nak * ONE_STAR) / ONE_STAR, Y[lord]);
    const sign = (id) => chart.planets[id].sign;
    const mahas = [];
    for (let i = 0; i < 9; i++) {
      const end = this.#dasaEnd(start, tz, Y[lord]);
      mahas.push({ lord, name: PLANETS[lord].name, sign: sign(lord), start, end });
      start = end;
      lord = VIM_SEQ[(VIM_SEQ.indexOf(lord) + 1) % 9];
    }
    for (const m of mahas) { // vimsottari._get_children_jd with a known parent end
      const parentYears = (m.end - m.start) / yearLen;
      const seq = Array.from({ length: 9 }, (_, i) => VIM_SEQ[(VIM_SEQ.indexOf(m.lord) + i) % 9]);
      const durs = seq.map((l) => (parentYears * Y[l]) / 120);
      let cursor = m.start, remaining = durs.reduce((a, b) => a + b, 0);
      m.bhuktis = seq.map((l, i) => {
        let end;
        if (i === 8) end = m.end;
        else {
          end = this.#dasaEnd(cursor, tz, durs[i]);
          if (!(cursor < end && end < m.end)) end = cursor + (m.end - cursor) * (remaining > 0 ? durs[i] / remaining : 0);
        }
        const b = { lord: l, name: PLANETS[l].name, index: i, start: cursor, end };
        cursor = end; remaining -= durs[i];
        return b;
      });
    }
    const fmt = (j) => { const r = swe.revjul(j, 1); return `${r.year}-${String(r.month).padStart(2, "0")}-${String(r.day).padStart(2, "0")}`; };
    for (const m of mahas) {
      m.start_date = fmt(m.start); m.end_date = fmt(m.end);
      for (const b of m.bhuktis) { b.start_date = fmt(b.start); b.end_date = fmt(b.end); }
    }
    // Running now: compare in local time of the birth place, like the period boundaries.
    const nowLocal = Date.now() / 86400000 + 2440587.5 + tz / 24;
    let current = null;
    for (const m of mahas) {
      if (m.start <= nowLocal && nowLocal < m.end) {
        current = { maha: m.name, maha_end: m.end_date };
        const b = m.bhuktis.find((x) => x.start <= nowLocal && nowLocal < x.end);
        if (b) { current.bhukti = b.name; current.bhukti_end = b.end_date; }
      }
    }
    return { mahas, current, year_length: yearLen };
  }

  // ------------------------------------------------------------ PyJHora general predictions
  predictions(chart) {
    const g = this.texts.general, dt = this.texts.dasha, owners = this.tables.house_owners;
    const L = chart.lagna.sign;
    const rel = (sign) => ((sign - L + 12) % 12) + 1;
    const moonSign = chart.planets[1].sign;
    const janma = [1, 2].map((n) => {
      const src = g[`janma_raasi_${n}`];
      return { source: src.source, sections: Object.entries(src[String(moonSign + 1)]).map(([h, t]) => ({ heading: h, text: t })) };
    });
    const planetsInHouses = chart.planets.map((p) => ({
      heading: `${p.name} in house ${p.house}`, text: g.planets_in_houses[String(p.house)][p.id],
    }));
    const lords = Array.from({ length: 12 }, (_, h) => {
      const lord = owners[(h + L) % 12];
      const where = rel(chart.planets[lord].sign);
      return { heading: `Lord of house ${h + 1} (${PLANETS[lord].name}) in house ${where}`,
        text: g.lord_of_a_house_joining_lord_of_another_house[String(h + 1)][where - 1] };
    });
    const dasha = chart.dasha.mahas.map((m) => {
      const e = dt[String(m.lord)] || {};
      return {
        heading: `${m.name} mahadasa (${m.start_date} – ${m.end_date}) — ${m.name} in ${RASIS[m.sign]}`,
        text: (e.predictions || [])[m.sign] || "",
        bhuktis: m.bhuktis.map((b) => ({ heading: `${m.name}–${b.name} (${b.start_date} – ${b.end_date})`,
          text: (e.bhuktis || [])[b.index] || "" })),
      };
    });
    return { caution: g.general_prediction_caution, janma, planetsInHouses, lords, dasha };
  }
}
