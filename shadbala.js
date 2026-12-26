// Shadbala, the six sources of strength of Surya..Shani: a port of PyJHora 5.0.8.5 horoscope/chart/strength.py
// shad_bala(jd, place) (AGPL-3.0), PyJHora's quirks included, so the numbers match it (tools/bala_compare.mjs
// checks every part on 60 charts). All values are in virupas (60 virupas = 1 rupa) unless said otherwise.
//   sthana  = uchcha + saptavargaja + ojayugma + kendradi + drekkana
//   kaala   = nathonnatha + paksha + tribhaga + abda + masa + vaara + hora + ayana + yuddha
//   dig, cheshta, naisargika, drik
//   total (virupas), rupas = total / 60, ratio = rupas / required rupas (5, 6, 5, 7, 6.5, 5.5, 5)
// PyJHora's quirks kept here (on purpose, to match it):
//  - nathonnatha: "midnight" is the average of today's sunrise and yesterday's sunset folded about 12 h, and a
//    birth just after midnight gives a small negative value;
//  - paksha bala is |Surya - Chandra| / 3 without folding the arc to 180°;
//  - tribhaga: a birth exactly at sunset falls in no part;
//  - dig bala: |powerless bhava madhya - longitude| / 3 without folding;
//  - yuddha bala: the two closest grahas (by plain longitude, no orb) are always at war unless one is Surya or
//    Chandra;
//  - cheshta bala: mean longitudes from PyJHora's Ujjain 1900 epoch table, read digit by digit from the text of
//    the day count (4-column rows use only the tens digit, times 10, for tens and units);
//  - D2 for saptavargaja bala is the traditional Parasara hora (Simha / Kataka only).
// Python's round() (half to even on the exact binary value) and numpy's around() are reproduced exactly.
import { vargaSign } from "./vargas.js?v=75";
import { relations } from "./pvr.js?v=75";
import { AYANAMSAS } from "./engine.js?v=75";

export const BALA_NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani"];
export const REQUIRED_RUPAS = [5, 6, 5, 7, 6.5, 5.5, 5]; // const.shad_bala_factors
const NAISARGIKA = [60, 51.43, 17.14, 25.71, 34.29, 42.86, 8.57];
const DEEP_DEBILITATION = [190, 213, 118, 345, 275, 177, 20];
const SAPTAVARGA = [1, 2, 3, 7, 9, 12, 30];
const DREKKANA = [[0, 2, 4], [3, 6], [1, 5]];
const DIG_POWERLESS = [3, 9, 3, 6, 6, 9, 0];   // index of the bhava madhya where each graha has no dig bala
const ABDA_WEEKDAYS = [2, 3, 4, 5, 6, 0, 1];
const HORA_ORDER = [6, 4, 2, 0, 5, 3, 1];
const DISC = [-1, -1, 9.4, 6.6, 190.4, 16.6, 158.0];
const NATURAL_BENEFICS = [4, 5], NATURAL_MALEFICS = [0, 2, 6]; // Rahu and Ketu excluded, as shad_bala asks
const FLG_SWIEPH = 2, FLG_TRUEPOS = 16, FLG_SPEED = 256, FLG_SIDEREAL = 65536;
const PLANET_FLAGS = FLG_SWIEPH | FLG_TRUEPOS | FLG_SPEED | FLG_SIDEREAL;
const RISE = 1 | 896, SET = 2 | 896; // CALC_RISE / CALC_SET | BIT_HINDU_RISING (disc centre, no refraction)

// Cheshta bala: PyJHora's Ujjain 1900 epoch table (mean daily motion by digit of the day count).
const EPOCH_MEAN = [257.4568, -1, 270.22, 164, 220.04, 328.51, 236.74];
const EPOCH_SPEED_SUN = 0.9856;
const YEAR_CORRECTION = [[1, 0, 0], [1, 0, 0], [1, 0, 0], [1, 6.67, -0.00133], [-1, 3.3, 0.0067], [-1, 5, 0.0001], [1, 5, 0.001]];
const EPOCH_TABLE = [
  [[0.9856, 98.5602, 265.6026, 136.0265], [1.9712, 197.1205, 171.2053, 272.0531], [2.9568, 295.6808, 76.8080, 48.0796],
   [3.9424, 34.2411, 342.4106, 184.1062], [4.9280, 132.8013, 248.0133, 320.1327], [5.9136, 231.3616, 153.6159, 96.1593],
   [6.8992, 329.9218, 59.2186, 232.1868], [7.8848, 68.4821, 324.8212, 8.2124], [8.8704, 167.0424, 230.4239, 144.2389]],
  null, // Chandra: not used
  [[0.524, 52.40, 164.02, 200.19], [1.048, 104.80, 328.04, 40.39], [1.572, 157.21, 132.06, 240.58],
   [2.096, 209.61, 296.08, 80.78], [2.620, 262.01, 100.10, 280.97], [3.144, 314.41, 264.12, 121.16],
   [3.668, 6.81, 68.14, 321.36], [4.192, 59.22, 232.15, 161.55], [4.716, 111.62, 36.17, 1.74]],
  [[4.09, 40.92, 49.23, 132.32, 243.18], [8.18, 81.84, 98.46, 264.64, 126.36], [12.28, 122.77, 147.70, 36.95, 9.54],
   [16.37, 163.69, 196.93, 169.27, 252.72], [20.46, 204.62, 246.16, 301.59, 135.90], [24.55, 245.54, 295.39, 73.91, 19.08],
   [28.65, 286.46, 344.62, 206.23, 262.26], [32.74, 327.38, 33.85, 338.54, 145.44], [36.83, 8.31, 83.09, 110.86, 28.63]],
  [[0.08, 0.83, 8.31, 83.1, 110.96], [0.17, 1.66, 16.62, 166.19, 221.93], [0.25, 2.49, 24.93, 249.29, 332.89],
   [0.33, 3.32, 33.24, 332.39, 83.85], [0.41, 4.15, 41.55, 55.48, 194.82], [0.50, 4.99, 49.86, 138.58, 305.78],
   [0.58, 5.82, 58.17, 221.67, 56.74], [0.66, 6.65, 66.48, 304.77, 167.71], [0.75, 7.48, 74.79, 27.87, 278.67]],
  [[1.60, 16.02, 160.21, 162.15, 181.46], [3.20, 32.04, 320.43, 324.29, 2.93], [4.81, 48.06, 120.64, 126.44, 184.39],
   [6.41, 64.09, 280.86, 288.59, 5.86], [8.01, 80.11, 81.07, 90.73, 187.32], [9.61, 96.13, 241.29, 252.88, 8.78],
   [11.21, 112.15, 41.50, 55.02, 190.25], [12.82, 128.17, 201.72, 217.17, 11.71], [14.42, 144.19, 1.93, 19.32, 193.18]],
  [[0.03, 0.33, 3.34, 33.44, 334.39], [0.07, 0.67, 6.69, 66.88, 308.79], [0.10, 1.00, 10.03, 100.32, 283.18],
   [0.13, 1.34, 13.38, 133.76, 257.57], [0.17, 1.67, 16.72, 167.20, 231.97], [0.20, 2.01, 20.06, 200.64, 206.36],
   [0.23, 2.34, 23.41, 234.08, 180.75], [0.27, 2.68, 26.75, 267.51, 155.14], [0.30, 3.01, 30.10, 300.95, 129.54]],
];

// ------------------------------------------------------------------ Python arithmetic
const pmod = (a, b) => { const r = a % b; return r !== 0 && (r < 0) !== (b < 0) ? r + b : r; }; // Python %
const fdiv = (a, b) => Math.floor(a / b);                                                        // Python // (ints)
// Python round(x, n): the exact binary value rounded half to even.
export function pyRound(x, n = 2) {
  if (!Number.isFinite(x)) return x;
  const exact = Math.abs(x).toFixed(100), cut = exact.indexOf(".") + n + 1;
  let r = Number(Math.abs(x).toFixed(n));
  if (/^50*$/.test(exact.slice(cut))) { // a true tie: keep the even last digit
    const lower = Number(exact.slice(0, cut)), digit = Number(exact[cut - 1] === "." ? exact[cut - 2] : exact[cut - 1]);
    r = digit % 2 === 0 ? lower : r;
  }
  return x < 0 ? -r : r;
}
// numpy.around(x, 2): rint(x * 100) / 100, rint rounding half to even.
const rint = (x) => { const f = Math.floor(x), d = x - f; return d > 0.5 ? f + 1 : d < 0.5 ? f : (f % 2 === 0 ? f : f + 1); };
const npAround2 = (x) => rint(x * 100) / 100;
const zeros = () => [0, 0, 0, 0, 0, 0, 0];
// utils.to_dms(h, as_string=False): whole hours, minutes and seconds rounded half to even.
function toDms(h) {
  let d = Math.trunc(h); const mins = (h - d) * 60; let m = Math.trunc(mins); let s = pyRound((mins - m) * 60, 0);
  if (d > 23) d %= 24;
  if (s === 60) { m += 1; s = 0; }
  if (m === 60) { d += 1; m = 0; }
  return [d, m, s];
}
// utils.inverse_lagrange(x, y, ya)
function inverseLagrange(x, y, ya) {
  let total = 0;
  for (let i = 0; i < x.length; i++) {
    let numer = 1, denom = 1;
    for (let j = 0; j < x.length; j++) if (j !== i) { numer *= ya - y[j]; denom *= y[i] - y[j]; }
    total += (numer * x[i]) / denom;
  }
  return total;
}

// ------------------------------------------------------------------ the sky at birth (drik.py)
function skyOf(swe, chart) {
  const { lat, lon, tz } = chart.input, jd = chart.jd;
  const greg = (j) => swe.revjul(j, 1);
  // drik.sunrise / drik.sunset: [local hours, the Julian day rebuilt from the time rounded to seconds]
  const riseSet = (j, rsmi) => {
    const g = greg(j), jd0 = swe.julday(g.year, g.month, g.day, 0);
    const t = swe.rise_trans(jd0 - tz / 24, 0, "", PLANET_FLAGS, rsmi, [lon, lat, 0], 0, 0);
    if (!t) return null;
    const local = (t[0] - jd0) * 24 + tz, [h, m, s] = toDms(local);
    return [local, swe.julday(g.year, g.month, g.day, h + m / 60 + s / 3600)];
  };
  const rise = riseSet(jd, RISE), set = riseSet(jd, SET), prevSet = riseSet(jd - 1, SET), nextRise = riseSet(jd + 1, RISE);
  if (!rise || !set || !prevSet || !nextRise) return null; // no sunrise or sunset (polar day or night)
  let mid = 0.5 * (greg(rise[1]).hour + greg(prevSet[1]).hour);
  mid = mid < 12 ? 12 - mid : mid - 12;
  const g = greg(jd);
  return { rise: rise[0], set: set[0], midnight: mid, day: set[0] - rise[0], night: 24 + nextRise[0] - set[0],
    tobh: g.hour, year: g.year };
}

// charts.benefics_and_malefics(jd, place, exclude_rahu_ketu=True), method 2 (PVR): pp = [L, Surya..Ketu].
function beneficsAndMalefics(pp, tithi) {
  const b = [...NATURAL_BENEFICS], m = [...NATURAL_MALEFICS];
  if (tithi > 15) m.push(1); else b.push(1);
  const ms = pp[4][1][0];
  const mm = m.filter((p) => pp[p + 1][1][0] === ms).length, mb = b.filter((p) => pp[p + 1][1][0] === ms).length;
  if ((mb === 0 && mm === 0) || mb > mm) b.push(3);
  else if (mm > mb) m.push(3);
  else {
    const ml = pp[4][1][1];
    let best = null, bestD = Infinity;
    for (const [p, [h, l]] of pp) if (h === ms && p !== 3) { const d = Math.abs(l - ml); if (d < bestD) { bestD = d; best = p; } }
    (b.includes(best) ? b : m).push(3);
  }
  const u = (a) => [...new Set(a)].sort((x, y) => x - y);
  return [u(b), u(m)];
}

// drik.declination_of_planets
function declinations(swe, chart) {
  const ayan = swe.get_ayanamsa(chart.jd);
  const bd = [0, 362 / 60, 703 / 60, 1002 / 60, 1238 / 60, 1388 / 60, 1440 / 60], bx = [0, 15, 30, 45, 60, 75, 90];
  return chart.planets.slice(0, 7).map((p) => {
    const l = pmod(p.sign * 30 + p.deg + ayan, 360);
    let sign;
    if (l >= 0 && l < 180) sign = [0, 2, 4, 5].includes(p.id) ? 1 : -1;
    else sign = [1, 6].includes(p.id) ? 1 : -1;
    if (p.id === 3) sign = 1;
    let bhuja = pmod(l, 360);
    if (l > 90 && l < 180) bhuja = 180 - l; else if (l > 180 && l < 270) bhuja = l - 180; else if (l > 270 && l < 360) bhuja = 360 - l;
    return sign * inverseLagrange(bd, bx, pyRound(bhuja, 2));
  });
}

// strength.get_planet_mean_longitude (Surya) and get_planet_mean_longitude_using_epoch_table (the others).
const daysFromEpoch = (swe, chart) => chart.jd - swe.julday(1900, 1, 1, 0) + (76 - chart.input.lon) / 15 / 24;
const yearCorrection = (p, years) => { const [a, b, c] = YEAR_CORRECTION[p]; return a * (b + c * years); };
export function meanLongitude(swe, chart, p, years) {
  if (p === 1) return 0;
  const days = daysFromEpoch(swe, chart);
  if (p === 0) return pmod(EPOCH_MEAN[0] + days * EPOCH_SPEED_SUN + yearCorrection(0, years), 360);
  const T = EPOCH_TABLE[p], row = (i) => T[i - 1], hasTens = T[0].length > 4;
  const text = String(days).split("."), whole = parseInt(text[0], 10), frac = text.length > 1 ? Number(`0.${text[1]}`) : 0;
  const digit = (k) => pmod(fdiv(whole, k), 10);
  const at = (i, col) => { const r = row(i); return r ? r.at(col) : 0; };
  let sum = at(digit(10000), -1) + at(digit(1000), -2) + at(digit(100), -3);
  sum += hasTens ? at(digit(10), 1) + at(pmod(whole, 10), 0) : 10 * at(fdiv(pmod(whole, 100), 10), 0);
  sum += frac * T[0][0];
  sum += EPOCH_MEAN[p];
  sum += yearCorrection(p, years);
  return pmod(sum, 360);
}

// strength.__drik_bala_calc_1: the drishti of graha `by` across the arc `a` (aspected - aspecting).
function drishti(a, by) {
  if (a >= 0 && a < 30) return 0;
  if (a < 60) return 0.5 * (a - 30);
  if (a < 90) return a - 60 + 15 + (by === 6 ? 45 : 0);
  if (a < 120) return 0.5 * (120 - a) + 30 + (by === 2 ? 15 : 0);
  if (a < 150) return 150 - a + (by === 4 ? 30 : 0);
  if (a < 180) return 2 * (a - 150);
  if (a < 300) {
    let v = 0.5 * (300 - a);
    if (by === 2 && a >= 210 && a < 240) v += 15;
    if (by === 4 && a >= 240 && a < 270) v += 30;
    if (by === 6 && a >= 270 && a < 300) v += 45;
    return v;
  }
  return 0;
}

// ------------------------------------------------------------------ shad_bala
// engine: the site's Engine (engine.swe is Swiss Ephemeris); chart: engine.chart(...). Returns null when the
// Sun neither rises nor sets that day (polar latitudes), as PyJHora cannot work it out either.
export function shadbala(engine, chart, tables = engine.tables) {
  const swe = engine.swe;
  swe.set_sid_mode(AYANAMSAS[chart.input.ayanamsa] ?? AYANAMSAS.LAHIRI, 0, 0);
  const sky = skyOf(swe, chart);
  if (!sky) return null;
  const P = chart.planets.slice(0, 7), L = chart.lagna.sign, jd = chart.jd;
  const lonOf = (p) => p.sign * 30 + p.deg;
  const S = tables.house_strengths_of_planets, MT = tables.moola_trikona_of_planets, OWN = tables.house_owners;
  const pp = [["L", [L, chart.lagna.deg]], ...chart.planets.map((p) => [p.id, [p.sign, p.deg]])];
  const sun = lonOf(P[0]), moon = lonOf(P[1]);
  const tithi = Math.ceil(pmod(moon - sun, 360) / 12);
  const [ben, mal] = beneficsAndMalefics(pp, tithi);

  // Sthana bala
  const uchcha = P.map((p) => { let d = pmod(lonOf(p) + 360 - DEEP_DEBILITATION[p.id], 360); if (d > 180) d = 360 - d; return pyRound(d / 3, 2); });
  const comp = relations(chart.planets.map((p) => p.sign), tables.planet_relations).comp;
  const FAC = [1.875, 3.75, 7.5, 15, 22.5];
  const saptavargaja = P.map((p) => {
    let s = 0;
    for (const n of SAPTAVARGA) {
      const h = n === 2 ? ((p.sign % 2 === 0) === (Math.floor(p.deg / 15) === 0) ? 4 : 3) : vargaSign(n, p.sign, p.deg);
      s += h === MT[p.id] && n === 1 ? 45 : S[p.id][h] === 5 ? 30 : FAC[comp[p.id][OWN[h]] ?? 0];
    }
    return pyRound(s, 2);
  });
  const odd = (s) => s % 2 === 0;
  const ojayugma = P.map((p) => {
    const want = p.id === 1 || p.id === 5 ? false : true, n9 = vargaSign(9, p.sign, p.deg);
    return (odd(p.sign) === want ? 15 : 0) + (odd(n9) === want ? 15 : 0);
  });
  const kendra = P.map((p) => [60, 30, 15][pmod(p.sign - L, 3)]);
  const drekkana = P.map((p) => (DREKKANA[Math.trunc(Math.floor(p.deg / 10))].includes(p.id) ? 15 : 0));
  const sthana = P.map((p, i) => pyRound(0 + uchcha[i] + saptavargaja[i] + ojayugma[i] + kendra[i] + drekkana[i], 2));

  // Dig bala: Placidus bhava madhyas (drik.bhaava_madhya_kp, sidereal)
  const bm = swe.houses_ex(jd - chart.input.tz / 24, FLG_SIDEREAL, chart.input.lat, chart.input.lon, "P").cusps.slice(1, 13);
  const dig = P.map((p) => pyRound(Math.abs(bm[DIG_POWERLESS[p.id]] - lonOf(p)) / 3, 2));

  // Kaala bala
  const { tobh, rise, set, midnight, day, night, year } = sky;
  const td = tobh < 12 ? ((tobh - midnight) * 60) / 12 : ((24 + midnight - tobh) * 60) / 12;
  const nathonnatha = [pyRound(td, 2), pyRound(60 - td, 2), pyRound(60 - td, 2), 60, pyRound(td, 2), pyRound(td, 2), pyRound(60 - td, 2)];
  const pb = pyRound(Math.abs(sun - moon) / 3, 2), paksha = Array(7).fill(pb);
  for (const p of mal) if (p < 7) paksha[p] = pyRound(60 - pb, 2);
  paksha[1] *= 2;
  const tribhaga = zeros(); tribhaga[4] = 60;
  const dl = day / 3, nl = night / 3;
  if (tobh >= rise && tobh < rise + dl) tribhaga[3] = 60;
  else if (tobh >= rise + dl && tobh < rise + 2 * dl) tribhaga[0] = 60;
  else if (tobh >= rise + 2 * dl && tobh < set) tribhaga[6] = 60;
  else if (tobh > set && tobh < set + nl) tribhaga[1] = 60;
  else if ((tobh >= set + nl && tobh < 24) || (tobh >= 0 && tobh < rise - nl)) tribhaga[5] = 60;
  else if (tobh >= rise - nl && tobh < rise) tribhaga[2] = 60;
  const daysSince = (y, base = 1951, baseDays = 174) => {
    let leap = 0;
    for (let k = base + 1; k <= y; k++) if ((k % 4 === 0 && k % 100 !== 0) || k % 400 === 0) leap++;
    return baseDays + leap * 366 + (y - base - leap) * 365;
  };
  const inYear = Math.trunc(jd - swe.julday(year, 1, 1, 0) + 1);
  const ah = daysSince(year - 1) + inYear;
  const abda = zeros(); abda[ABDA_WEEKDAYS[pmod(fdiv(ah, 360) * 3 + 1, 7)]] = 15;
  const masa = zeros(); masa[ABDA_WEEKDAYS[pmod(fdiv(ah, 30) * 2 + 1, 7)]] = 30;
  let ahv = daysSince(year - 1, 1827, 244) + inYear; if (tobh < rise) ahv -= 1;
  const vaara = zeros(); vaara[ABDA_WEEKDAYS[pmod(Math.trunc(ahv), 7)]] = 45;
  let wd = pmod(Math.ceil(jd + 1), 7), th = tobh;
  if (th < rise) { wd = pmod(wd - 1, 7); th += 24; }
  const hora = zeros(); hora[HORA_ORDER[pmod(Math.trunc(th - rise) + wd + 1, 7)]] = 60;
  const decl = declinations(swe, chart);
  const ayana = decl.map((d, p) => (p === 0 ? 2 : 1) * pyRound((24 + d) * 1.25, 2));
  const yuddha = zeros();
  {
    const longs = P.map(lonOf);
    let best = null;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (longs[i] !== longs[j]) {
      const d = Math.abs(longs[i] - longs[j]); if (!best || d < best.d) best = { i, j, d };
    }
    const idx = [longs[best.i], longs[best.j]].sort((a, b) => a - b).map((v) => longs.indexOf(v));
    if (!idx.some((i) => i === 0 || i === 1)) {
      const t = (i) => 0 + sthana[i] + dig[i] + nathonnatha[i] + paksha[i] + tribhaga[i] + hora[i];
      const y = pyRound(Math.abs(t(idx[0]) - t(idx[1])) / Math.abs(DISC[idx[0]] - DISC[idx[1]]), 2);
      yuddha[idx[0]] = y; yuddha[idx[1]] = -y;
    }
  }
  const kaalaParts = [nathonnatha, paksha, tribhaga, abda, masa, vaara, hora, ayana, yuddha];
  const kaala = P.map((_, i) => pyRound(kaalaParts.reduce((a, part) => a + part[i], 0), 2));

  // Cheshta bala
  const years = year - 1900, sunMean = meanLongitude(swe, chart, 0, years), mean = [sunMean, 0];
  const cheshta = zeros();
  for (const p of [2, 3, 4, 5, 6]) {
    let m = meanLongitude(swe, chart, p, years), seeg = sunMean;
    mean[p] = m;
    if (p === 3 || p === 5) { seeg = m; m = sunMean; }
    cheshta[p] = pyRound(Math.abs(seeg - 0.5 * (lonOf(P[p]) + m)) / 3, 2);
  }

  // Drik bala: dk[aspecting][aspected], benefic drishti minus malefic, over 4
  const dk = P.map((by) => P.map((to) => pyRound(drishti(pyRound(pmod(360 + lonOf(to) - lonOf(by), 360), 2), by.id), 2)));
  const plus = zeros(), minus = zeros();
  for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) { if (ben.includes(r)) plus[c] += dk[r][c]; if (mal.includes(r)) minus[c] += dk[r][c]; }
  const drik = P.map((_, c) => pyRound((plus[c] - minus[c]) / 4, 2));

  const naisargika = [...NAISARGIKA];
  const rows = [sthana, kaala, dig, cheshta, naisargika, drik];
  const total = P.map((_, i) => npAround2(rows.reduce((a, r) => a + r[i], 0)));
  const rupas = total.map((t) => pyRound(t / 60, 2));
  const ratio = rupas.map((r, i) => pyRound(r / REQUIRED_RUPAS[i], 2));
  return {
    sky: { ...sky, tithi, benefics: ben, malefics: mal, bhavaMadhya: bm, declinations: decl, mean },
    uchcha, saptavargaja, ojayugma, kendra, drekkana, nathonnatha, paksha, tribhaga, abda, masa, vaara, hora, ayana, yuddha,
    sthana, kaala, dig, cheshta, naisargika, drik, total, rupas, ratio,
    // By graha id, the format conditions.js judgeGrahas takes as opts.shadbala.
    grahas: P.map((p, i) => ({ id: p.id, sthana: sthana[i], kaala: kaala[i], dig: dig[i], cheshta: cheshta[i],
      naisargika: naisargika[i], drik: drik[i], total: total[i], rupas: rupas[i], required: REQUIRED_RUPAS[i], ratio: ratio[i] })),
  };
}

// ------------------------------------------------------------------ using shadbala in the readings (the site's own rules)
// The shadbala of graha `id` as the conditions saw it (conditions.js judgeGrahas keeps it in part.shadbala), or null
// (Rahu and Ketu, a chart judged without shadbala, or no sunrise or sunset that day).
export function balaOf(chart, id) {
  const J = chart.judged;
  const j = Array.isArray(J) ? (J[id]?.id === id ? J[id] : J.find((x) => x.id === id)) : null;
  return j?.part?.shadbala || null;
}
// PVR (ch. 15.2): when several grahas take part in a yoga or influence one bhava, the one with the highest shadbala
// gives the results. Compared by the ratio to the required rupas. Null unless two or more of `ids` have a shadbala.
export function groupLeader(chart, ids) {
  const c = [...new Set(ids)].filter((id) => balaOf(chart, id));
  if (c.length < 2) return null;
  return c.reduce((a, b) => (balaOf(chart, b).ratio > balaOf(chart, a).ratio ? b : a));
}
// How fully a strong or weak lord can give its results: (ratio - 1), between -1 and +1 (times a weight by the caller).
export const capacity = (sb) => (sb ? Math.max(-1, Math.min(1, sb.ratio - 1)) : 0);
export const capacityWord = (sb) => `its shadbala is ${sb.rupas.toFixed(2)} rupas, ${Math.round(sb.ratio * 100)}% of the required, so it gives its results ${sb.ratio >= 1.2 ? "fully" : sb.ratio >= 1 ? "adequately" : "only weakly"}`;
