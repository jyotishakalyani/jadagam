// Yogas, Raja yogas and doshas of the rasi chart (D1): a JavaScript port of PyJHora 5.0.8.5 (AGPL-3.0),
// horoscope/chart/yoga.py, raja_yoga.py and dosha.py, with the helpers they use from house.py, charts.py,
// utils.py and const.py. It follows PyJHora line by line, including its default arguments and its quirks,
// so that it gives the same answers (checked by tools/yoga_compare.mjs against tools/yoga_reference.json).
//
// PyJHora works on "planet positions": a list of [planet, [rasi 0-11, degrees in the rasi]], where planet is
// 0-8 (Surya..Ketu) or "L" (Lagna). The rasi chart has Lagna first; the Raja yoga code puts it last.
// Aspects ("drishti") used here are PyJHora's:
//   graha drishti: every graha the 7th, Mangal also 4th/8th, Guru 5th/9th, Shani 3rd/10th (Rahu, Ketu 7th only)
//   rasi drishti:  movable rasis aspect the fixed ones except the next; fixed the movable except the next;
//                  dual rasis aspect each other.

const OWNERS = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];                 // const.house_owners
const GRAHA_DRISHTI = { 0: [7], 1: [7], 2: [4, 7, 8], 3: [7], 4: [5, 7, 9], 5: [7], 6: [3, 7, 10], 7: [7], 8: [7] };
const MOVABLE = [0, 3, 6, 9], FIXED = [1, 4, 7, 10], DUAL = [2, 5, 8, 11];
const NATURAL_MALEFICS = [0, 2, 6, 7, 8], NATURAL_BENEFICS = [4, 5];
const RETRO_LIMITS = { 2: [164, 196], 3: [144, 216], 4: [130, 230], 5: [163, 197], 6: [115, 245] };
const COMBUST = [12, 17, 14, 10, 11, 15], COMBUST_RETRO = [12, 8, 12, 11, 8, 16];
const DEEP_DEBILITATION = [190, 213, 118, 345, 275, 177, 20], DEEP_TOLERANCE = 1;
const HOUSES_OF_RAHU_KETU = { 7: 10, 8: 7 };
const GANDA_MOOLA_STARS = [1, 9, 10, 18, 19, 27];
const KALATHRA_HOUSES = [0, 1, 3, 6, 7, 11];
const MANGLIK_HOUSES = [2, 4, 7, 8, 12];                               // [2] + const.dosha_manglik_houses
const RASI_SANDHI = 1;
const PLANETS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const EXALTED = 4, FRIEND = 3, NEUTRAL = 2, DEBILITATED = 0;

const m12 = (x) => ((x % 12) + 12) % 12;
const has = (list, x) => list.includes(x);
const quadrants = (r) => [r, (r + 3) % 12, (r + 6) % 12, (r + 9) % 12];
const trines = (r) => [r, (r + 4) % 12, (r + 8) % 12];
const dusthanas = (r) => [(r + 5) % 12, (r + 7) % 12, (r + 11) % 12];
const relHouse = (from, h) => ((h + 12 - from) % 12) + 1;

let S = null; // const.house_strengths_of_planets (9 x 12), set from data/tables.json

// ------------------------------------------------------------------ chart conversions (utils.py)
const hToP = (pp) => { // get_house_planet_list_from_planet_positions
  const h = Array(12).fill("");
  for (const [p, [s]] of pp) h[s] += String(p) + "/";
  return h.map((x) => x.slice(0, -1));
};
const pToH = (hp) => { // get_planet_to_house_dict_from_chart
  const d = {};
  for (const p of [...PLANETS, "L"]) hp.forEach((planets, h) => { if (planets.includes(String(p))) d[p] = h; });
  return d;
};
const inHouse = (raasi, ph, excludeLagna = true) => // house.planets_in_the_house
  Object.keys(ph).filter((k) => ph[k] === raasi && !(excludeLagna && k === "L")).map((k) => (k === "L" ? "L" : Number(k)));

// ------------------------------------------------------------------ drishti (house.py)
const RASI_DRISHTI = (() => {
  const rd = {};
  for (const ms of MOVABLE) rd[ms] = FIXED.filter((fs) => fs !== ms + 1 && fs !== ms - 1);
  for (const fs of FIXED) rd[fs] = MOVABLE.filter((ms) => ms !== fs + 1 && ms !== fs - 1);
  for (const ds of DUAL) rd[ds] = DUAL.filter((x) => x !== ds);
  return rd;
})();
const ints = (str) => str.split("/").filter((x) => x !== "" && x !== "L").map(Number);
function grahaDrishti(hp) { // graha_drishti_from_chart -> arp (rasis), app (planets) per graha
  const ph = pToH(hp), arp = {}, app = {};
  for (const p of PLANETS) {
    arp[p] = GRAHA_DRISHTI[p].map((h) => (h + ph[p] - 1) % 12);
    app[p] = arp[p].filter((r) => hp[r] !== "").flatMap((r) => ints(hp[r].replace("L", "")));
  }
  return { arp, app };
}
function rasiDrishti(hp) { // raasi_drishti_from_chart
  const ph = pToH(hp), arp = {}, app = {};
  for (const p of PLANETS) {
    arp[p] = RASI_DRISHTI[ph[p]];
    app[p] = arp[p].filter((r) => hp[r] !== "").flatMap((r) => ints(hp[r]));
  }
  return { arp, app };
}
const aspectedBy = (hp, planet) => grahaDrishti(hp).app[planet];                       // aspected_planets_of_the_planet
const aspectedPlanetsOfRaasi = (hp, raasi) => { const { arp } = rasiDrishti(hp); return PLANETS.filter((p) => has(arp[p], raasi)); };
const aspecting = (hp, planet) => { const { app } = grahaDrishti(hp); return PLANETS.filter((k) => has(app[k], planet)); }; // planets_aspecting_the_planet
function grahaDrishtiOfThePlanet(hp, planet) { // graha_drishti_of_the_planet (only the last rasi of the loop counts, as in PyJHora)
  const ph = pToH(hp), app = grahaDrishti(hp).app, r = rasiDrishti(hp);
  app[planet] = [...app[planet], ...r.app[planet]];
  let pp = [];
  for (const h of r.arp[planet]) pp = inHouse((h + ph[planet] - 1) % 12, ph);
  return [...new Set([...pp, ...app[planet]])];
}

// ------------------------------------------------------------------ house lords and stronger planet
const modRank = (s) => (has(DUAL, s) ? 3 : has(FIXED, s) ? 2 : 1);
function strongerNew(hp, p1, p2) { // house._stronger_planet_new
  if (p1 === p2) return p1;
  const ph = pToH(hp), RK = [7, 8];
  const h1 = ph[p1], h2 = ph[p2];
  let lordHouse;
  if (has(RK, p1)) lordHouse = HOUSES_OF_RAHU_KETU[p1]; else if (has(RK, p2)) lordHouse = HOUSES_OF_RAHU_KETU[p2];
  const rk = has(RK, p1) || has(RK, p2);
  if (rk && h1 === lordHouse && h2 !== lordHouse) return p2;
  if (rk && h2 === lordHouse && h1 !== lordHouse) return p1;
  const vals = Object.values(ph);
  let c1 = vals.filter((v) => v === h1).length - 1, c2 = vals.filter((v) => v === h2).length - 1;
  if (c1 > c2) return p1; if (c2 > c1) return p2;
  const rule2 = (h) => {
    const disp = OWNERS[h], asp = aspectedPlanetsOfRaasi(hp, h);
    return [ph[3], ph[4], disp].filter((x) => x === h).length + [3, 4, disp].filter((x) => has(asp, x)).length;
  };
  c1 = rule2(h1); c2 = rule2(h2);
  if (c1 > c2) return p1; if (c2 > c1) return p2;
  if (S[p1][h1] === EXALTED && S[p1][h1] > S[p2][h2]) return p1;
  if (S[p2][h2] === EXALTED && S[p2][h2] > S[p1][h1]) return p2;
  const r1 = modRank(h1), r2 = modRank(h2);
  if (r1 > r2) return p1; if (r2 > r1) return p2;
  return null;
}
function stronger(pp, p1, p2) { // house.stronger_planet_from_planet_positions (check_during_dhasa=False)
  if (p1 === p2) return p1;
  const sp = strongerNew(hToP(pp), p1, p2);
  if (sp !== null) return sp;
  const lon = (p) => (has([7, 8], p) ? 30 - pp[p + 1][1][1] : pp[p + 1][1][1]); // indexes as if Lagna were first
  return lon(p1) > lon(p2) ? p1 : p2;
}
function owner(pp, sign) { // house.house_owner_from_planet_positions
  const pl = pp.slice(0, 10);
  if (sign === 7) return stronger(pl, 2, 8);
  if (sign === 10) return stronger(pl, 6, 7);
  return OWNERS[sign];
}

// ------------------------------------------------------------------ charts.py helpers
function beneficsAndMalefics(pp, tithi) { // charts.benefics_and_malefics, method 2 (PVR)
  const b = [...NATURAL_BENEFICS], m = [...NATURAL_MALEFICS];
  if (tithi > 15) m.push(1); else b.push(1);
  const ms = pp[4][1][0]; // the entry at index 4 is Budha when Lagna is first
  const mm = m.filter((p) => pp[p + 1][1][0] === ms).length, mb = b.filter((p) => pp[p + 1][1][0] === ms).length;
  if ((mb === 0 && mm === 0) || mb > mm) b.push(3);
  else if (mm > mb) m.push(3);
  else {
    const [, [mh, ml]] = pp.find(([p]) => p === 3);
    let best = null, bestD = Infinity;
    for (const [p, [h, l]] of pp) if (h === mh && p !== 3) { const d = Math.abs(l - ml); if (d < bestD) { bestD = d; best = p; } }
    if (has(b, best)) b.push(3); else m.push(3);
  }
  const u = (a) => [...new Set(a)].sort((x, y) => x - y);
  return [u(b), u(m)];
}
function retrogradeByPosition(pp) { // charts.planets_in_retrograde (from positions, as PyJHora does here)
  const out = [], sun = pp[1][1][0] * 30 + pp[1][1][1];
  for (const [p, [h, l]] of pp.slice(3, 8)) {
    const lim = RETRO_LIMITS[p]; if (!lim) continue;
    const lon = h * 30 + l;
    const a = (sun + 360 + lim[0]) % 360; let b = (sun + 360 + lim[1]) % 360;
    if (b < a) b += 360;
    if (lon > a && lon < b) out.push(p);
  }
  return out;
}
function combustByPyJHora(pp) { // charts.planets_in_combustion (Chandra..Shani, ranges indexed planet-2 as in PyJHora)
  const retro = retrogradeByPosition(pp), sun = pp[1][1][0] * 30 + pp[1][1][1], out = [];
  for (const [p, [h, l]] of pp.slice(2, 8)) {
    const r = (has(retro, p) ? COMBUST_RETRO : COMBUST).at(p - 2), lon = h * 30 + l;
    if (lon >= sun - r && lon <= sun + r) out.push(p);
  }
  return out;
}
// charts.navamsa_chart, traditional Parasara: fire rasis start from Mesha, earth from Makara, air from Tula,
// water from Kataka (the same as s*9 + pada, mod 12).
const navamsaPP = (pp) => pp.map(([p, [s, l]]) => [p, [(s * 9 + Math.floor(l / (30 / 9))) % 12, (l * 9) % 30]]);
function debilitated(planet, house, pp) { // utils.is_planet_in_debilitation (enforce_deep_debilitation=True)
  if (pp && !has([7, 8, "L"], planet)) {
    const [s, l] = pp[planet + 1][1];
    return Math.abs(s * 30 + l - DEEP_DEBILITATION[planet]) <= DEEP_TOLERANCE;
  }
  return S[planet][house] === DEBILITATED;
}
const naturalBenefics = (ph) => { // yoga._get_natural_benefics with none given
  const b = [4, 5];
  if (ph[3] === ph[4] || ph[3] === ph[5] || inHouse(ph[3], ph).length === 1) b.push(3);
  return b;
};

// ------------------------------------------------------------------ yoga.py
function yogaChecks(pp, nb, nm, pp9) {
  const hp = hToP(pp), P = pToH(hp), asc = P.L, moon = P[1];
  const benefic = nb, beneficTen = nb.slice(0, 10);
  const own = (h) => owner(pp, m12(h));
  const onlyBeneficsOrEmpty = (h) => inHouse(h, P).every((p) => has(benefic, p));
  const only = (h, set) => { const ps = inHouse(h, P); return ps.length > 0 && ps.every((p) => has(set, p)); };
  const influenced = (t, inf) => { const a = aspecting(hp, t); return inf.every((i) => P[t] === P[i] || has(a, i)); };
  const mahapurusha = (planet, signs) => has(signs, P[planet]) && has(quadrants(asc), P[planet]);
  const graha = (p) => aspectedBy(hp, p), rasi = (r) => aspectedPlanetsOfRaasi(hp, r);

  const vesi = () => { const ids = inHouse((P[0] + 1) % 12, P); return ids.length >= 1 && !has(ids, 1); };
  const vosi = () => { const ids = inHouse((P[0] + 11) % 12, P); return ids.length >= 1 && !has(ids, 1); };
  const sunaphaa = () => { const ids = inHouse((moon + 1) % 12, P); return ids.length >= 1 && !has(ids, 0); };
  const anaphaa = () => { const ids = inHouse((moon + 11) % 12, P); return ids.length >= 1 && !has(ids, 0); };

  const d144 = () => {
    const l1 = own(asc), l12 = own(asc + 11), l7 = own(asc + 6);
    if (!(P[l1] === m12(asc + 11) && P[l12] === asc)) return false;
    const l7h = P[l7], g = graha(l7), r = rasi(l7h);
    return l7h === P[l1] || l7h === P[l12] || has(g, l1) || has(g, l12) || has(r, l1) || has(r, l12);
  };
  const d145 = () => {
    const l1 = own(asc), l6 = own(asc + 5), l2 = own(asc + 1), l7 = own(asc + 6);
    const ex = P[l1] === (asc + 5) % 12 && P[l6] === asc;
    const a = (l) => has(graha(l), 1) || has(rasi(P[l]), 1);
    return ex && (a(l2) || a(l7));
  };
  const d146 = () => P[8] === asc && P[1] === asc;
  const d147 = () => {
    const l1 = own(asc), l2 = own(asc + 1), l7 = own(asc + 6), h8 = (asc + 7) % 12;
    if (P[l1] !== h8) return false;
    return [l2, l7].some((m) => P[m] === h8 || has(graha(m), l1) || has(rasi(P[m]), l1));
  };
  const d148 = (mal) => {
    const l1 = own(asc), l2 = own(asc + 1), l7 = own(asc + 6), l1h = P[l1];
    if (!has(dusthanas(asc), l1h)) return false;
    if (!mal.some((m) => m !== l1 && P[m] === l1h && m)) return false; // Python any(m for ...): Surya (0) counts as false
    return [l2, l7].some((m) => P[m] === l1h || has(graha(m), l1) || has(rasi(P[m]), l1));
  };
  const d149 = (mal) => {
    const l1 = own(asc), tl = [5, 7, 11].map((h) => own(asc + h)), l1h = P[l1];
    if (!tl.some((t) => P[t] === l1h || has(graha(t), l1))) return false;
    return mal.some((m) => m !== l1 && has(graha(m), l1));
  };
  const d150 = (ben) => {
    const l5 = own(asc + 4), tl = [5, 7, 11].map((h) => own(asc + h)), l5h = P[l5];
    if (!tl.some((t) => P[t] === l5h)) return false;
    return !ben.some((b) => P[b] === l5h || has(graha(b), l5));
  };
  const d151 = () => {
    const l5 = own(asc + 4), tl = [1, 5, 6, 7, 11].map((h) => own(asc + h)), l5h = P[l5];
    if (!has([(asc + 5) % 12, (asc + 9) % 12], l5h)) return false;
    return tl.some((t) => has(graha(t), l5) || has(rasi(P[t]), l5));
  };
  const d152 = (mal) => {
    const l9 = own(asc + 8), l10 = own(asc + 9), l2 = own(asc + 1), l7 = own(asc + 6);
    const valid = mal.filter((m) => P[m] === asc).filter((m) => m !== l9 && m !== l10);
    if (!valid.length) return false;
    return valid.some((m) => [l2, l7].some((k) => P[m] === P[k] || has(graha(k), m) || has(rasi(P[k]), m)));
  };
  const d153 = (nav) => {
    const N = pToH(hToP(nav)), dus = dusthanas(asc);
    const l1 = own(asc), l2 = own(asc + 1), l7 = own(asc + 6), ln = owner(nav, N.L);
    if (!has(dus, P[l1]) || !has(dus, P[ln])) return false;
    const a1 = aspecting(hp, l1);
    if (!((has(a1, l2) && has(a1, l7)) || (P[l2] === P[l1] && P[l7] === P[l1]))) return false;
    const an = aspecting(hp, ln);
    return (has(an, l2) && has(an, l7)) || (P[l2] === P[ln] && P[l7] === P[ln]);
  };

  return {
    vesi_yoga: vesi,
    vosi_yoga: vosi,
    ubhayachara_yoga: () => vesi() && vosi(),
    nipuna_yoga: () => P[0] === P[3],
    sunaphaa_yoga: sunaphaa,
    anaphaa_yoga: anaphaa,
    duradhara_yoga: () => sunaphaa() && anaphaa(),
    kemadruma_yoga: () => {
      const hm = [moon, (moon + 1) % 12, (moon + 11) % 12], q = quadrants(asc);
      return PLANETS.filter((p) => has(hm, P[p])).every((p) => p === 1 || p === 0) && PLANETS.filter((p) => has(q, P[p])).every((p) => p === 1);
    },
    chandra_mangala_yoga: () => P[2] === P[1],
    adhi_yoga: () => { const hm = [5, 6, 7].map((h) => (moon + h) % 12); return beneficTen.every((p) => has(hm, P[p])); },
    ruchaka_yoga: () => mahapurusha(2, [0, 7, 9]),
    bhadra_yoga: () => mahapurusha(3, [2, 5]),
    sasa_yoga: () => mahapurusha(6, [9, 10, 6]),
    maalavya_yoga: () => mahapurusha(5, [1, 11, 6]),
    hamsa_yoga: () => mahapurusha(4, [8, 11, 3]),
    subha_yoga: () => only(asc, nb) || (only(m12(asc - 1), nb) && only((asc + 1) % 12, nb)),
    asubha_yoga: () => only(asc, nm) || (only(m12(asc - 1), nm) && only((asc + 1) % 12, nm)),
    gaja_kesari_yoga: () => {
      const j = P[4];
      if (!has(quadrants(moon), j)) return false;
      const chk21 = benefic.some((p) => P[p] === j), bpj = graha(4);
      if (!(chk21 || benefic.some((b) => has(bpj, b)))) return false;
      return S[4][j] >= NEUTRAL && !has(combustByPyJHora(pp), 4);
    },
    guru_mangala_yoga: () => P[2] === P[4] || P[2] === (P[4] + 6) % 12 || P[4] === (P[2] + 6) % 12,
    amala_yoga: () => { const t = [(asc + 9) % 12, (moon + 9) % 12]; return benefic.some((p) => has(t, P[p])); },
    parvata_yoga: () => quadrants(asc).every(onlyBeneficsOrEmpty) && [(asc + 6) % 12, (asc + 7) % 12].every(onlyBeneficsOrEmpty),
    kaahala_yoga: () => {
      const l4 = own(asc + 3), l1 = own(asc);
      if (!(has(quadrants(P[4]), P[l4]) || has(quadrants(P[l4]), P[4]))) return false;
      return S[l1][asc] >= NEUTRAL;
    },
    kahala_yoga: () => {
      const l1 = own(asc), l4 = own(asc + 3), l9 = own(asc + 8);
      if (!has([...quadrants(asc), ...trines(asc)], P[l1])) return false;
      return has([0, 3, 6, 9], m12(P[l9] - P[l4]));
    },
    lakshmi_yoga: () => { // method 1 (PVR), PyJHora's default
      const l1 = own(asc), l9 = own(asc + 8), q = quadrants(asc), t = trines(asc);
      const l1p = S[l1][P[l1]] >= EXALTED || has(q, P[l1]) || has(t, P[l1]);
      return S[l9][P[l9]] >= EXALTED && has(q, P[l9]) && l1p;
    },
    saraswathi_yoga: () => {
      const ok = new Set([...quadrants(asc), ...trines(asc), (asc + 1) % 12]);
      return [3, 4, 5].every((p) => ok.has(P[p])) && S[4][P[4]] >= FRIEND;
    },
    dhana_yoga_118: () => { const h5 = (asc + 4) % 12; return has([1, 6], h5) && P[5] === h5 && P[6] === (asc + 10) % 12; },
    dhana_yoga_119: () => { const h5 = (asc + 4) % 12, h11 = (asc + 10) % 12; return has([2, 5], h5) && P[3] === h5 && P[1] === h11 && P[2] === h11; },
    dhana_yoga_120: () => { const h5 = (asc + 4) % 12, h11 = (asc + 10) % 12; return has([9, 10], h5) && P[6] === h5 && P[3] === h11 && P[2] === h11; },
    dhana_yoga_121: () => { const h5 = (asc + 4) % 12, h11 = (asc + 10) % 12; return h5 === 4 && P[0] === h5 && P[4] === h11 && P[1] === h11; },
    dhana_yoga_122: () => { const h5 = (asc + 4) % 12, h11 = (asc + 10) % 12; return has([8, 11], h5) && P[4] === h5 && P[2] === h11 && P[1] === h11; },
    dhana_yoga_123: () => asc === 4 && P[0] === asc && influenced(0, [2, 4]),
    dhana_yoga_124: () => asc === 3 && P[1] === asc && influenced(1, [4, 2]),
    dhana_yoga_125: () => has([0, 7], asc) && P[2] === asc && influenced(2, [1, 5, 6]),
    dhana_yoga_126: () => has([2, 5], asc) && P[3] === asc && influenced(3, [6, 5]),
    dhana_yoga_127: () => has([8, 11], asc) && P[4] === asc && influenced(4, [3, 2]),
    dhana_yoga_128: () => has([1, 6], asc) && P[5] === asc && influenced(5, [6, 3]),
    // Dharidhra yoga: PyJHora's default method 2 = any of B.V. Raman's #144-#153, with the fixed natural benefics/malefics.
    dharidhra_yoga: () => d144() || d145() || d146() || d147() || d148(NATURAL_MALEFICS) || d149(NATURAL_MALEFICS) ||
      d150(naturalBenefics(P)) || d151() || d152(NATURAL_MALEFICS) || d153(navamsaPP(pp)),
    dharidhra_yoga_144: d144,
    dharidhra_yoga_145: d145,
    dharidhra_yoga_146: d146,
    dharidhra_yoga_147: d147,
    dharidhra_yoga_148: () => d148(nm),
    dharidhra_yoga_149: () => d149(nm),
    dharidhra_yoga_150: () => d150(nb),
    dharidhra_yoga_151: d151,
    dharidhra_yoga_152: () => d152(nm),
    dharidhra_yoga_153: () => d153(pp9),
  };
}
export const YOGA_KEYS = ["vesi_yoga", "vosi_yoga", "ubhayachara_yoga", "nipuna_yoga", "sunaphaa_yoga", "anaphaa_yoga",
  "duradhara_yoga", "kemadruma_yoga", "chandra_mangala_yoga", "adhi_yoga", "ruchaka_yoga", "bhadra_yoga", "sasa_yoga",
  "maalavya_yoga", "hamsa_yoga", "subha_yoga", "asubha_yoga", "gaja_kesari_yoga", "guru_mangala_yoga", "amala_yoga",
  "parvata_yoga", "kaahala_yoga", "kahala_yoga", "lakshmi_yoga", "saraswathi_yoga",
  ...[118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128].map((n) => `dhana_yoga_${n}`),
  "dharidhra_yoga", ...[144, 145, 146, 147, 148, 149, 150, 151, 152, 153].map((n) => `dharidhra_yoga_${n}`)];

// ------------------------------------------------------------------ raja_yoga.py
// PyJHora's raja_yoga functions, given the rasi chart. (Its wrapper get_raja_yoga_details is not followed: it takes
// the Lagna from drik.ascendant()[1], the degree within the rasi, so it always puts the Lagna in Mesha.)
function rajaYogas(ppR) {
  const hp = hToP(ppR), P = pToH(hp), asc = P.L, own = (s) => owner(ppR, s);
  const lq = [...new Set(quadrants(asc).map(own))], lt = [...new Set(trines(asc).map(own))];
  const pairs = [];
  for (const q of lq) for (const l of lt) if (q !== l) { const k = [q, l].sort((a, b) => a - b); if (!pairs.some((x) => x[0] === k[0] && x[1] === k[1])) pairs.push(k); }
  // Association (raja_yoga._check_association_from_planet_positions). PyJHora's mutual-aspect test compares a
  // text with numbers and is never true, so only conjunction and exchange count.
  const assoc = ([a, b]) => P[a] === P[b] || (a === own(P[b]) && b === own(P[a]));
  const rp = pairs.filter(assoc).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  const dk = ([a, b]) => { const lords = [own((asc + 8) % 12), own((asc + 9) % 12)]; return has(lords, a) && has(lords, b); };
  const vip = ([a, b]) => { const d = dusthanas(asc); return has(d, P[a]) && has(d, P[b]); };
  const kendraMoon = quadrants(P[1]), kendraLagna = quadrants(asc);
  const nb = ([p1, p2]) => {
    const r1 = P[p1], r2 = P[p2], o1 = own(r1), o2 = own(r2);
    const rule1 = (p, r, o) => S[p][r] <= DEBILITATED && (S[o][r] >= EXALTED || has(kendraMoon, r));
    if (rule1(p1, r1, o1) || rule1(p2, r2, o2)) return true;
    const rule2 = (a, ra, b, rb) => S[a][ra] >= EXALTED && S[b][rb] <= DEBILITATED;
    if (r1 === r2 && (rule2(p1, r1, p2, r2) || rule2(p2, r2, p1, r1))) return true;
    const rule3 = (p, r, o) => S[p][r] <= DEBILITATED && has(grahaDrishtiOfThePlanet(hp, o), p);
    if (rule3(p1, r1, o1) || rule3(p2, r2, o2)) return true;
    const pp9 = navamsaPP(ppR);
    if (debilitated(p1, pp9[p1 + 1][1][0], pp9) || debilitated(p2, pp9[p2 + 1][1][0], pp9)) return true;
    const rule5 = (a, ra, b, rb) => {
      if (!debilitated(a, ra, ppR)) return false;
      if (!PLANETS.filter((p) => S[p][ra] === EXALTED).includes(b)) return false;
      return has(kendraLagna, rb) || has(kendraMoon, rb);
    };
    return rule5(p1, r1, p2, r2) || rule5(p2, r2, p1, r1);
  };
  const out = {};
  for (const [key, fn] of [["dharma_karmadhipati_raja_yoga", dk], ["vipareetha_raja_yoga", vip], ["neecha_bhanga_raja_yoga", nb]]) {
    const found = rp.filter(fn);
    if (found.length) out[key] = found;
  }
  return out;
}

// ------------------------------------------------------------------ dosha.py
function associations(pp, planet) { // house.associations_of_the_planet
  const hp = hToP(pp), P = pToH(hp), ap = [];
  ap.push(...PLANETS.filter((p) => P[p] === P[planet] && p !== planet));
  const pl = grahaDrishtiOfThePlanet(hp, planet).filter((p) => p !== "L");
  const pl1 = pl.filter((gp) => has(grahaDrishtiOfThePlanet(hp, gp), planet)).filter((p) => p !== planet);
  ap.push(...pl1);
  ap.push(...PLANETS.filter((p) => p !== planet && owner(pp, P[p]) === planet && owner(pp, P[planet]) === p));
  return [...new Set(ap)];
}
function doshas(pp, moonStar) {
  const hp = hToP(pp), P = pToH(hp), L = P.L, sign = (p) => pp[p + 1][1][0];
  const rahu = P[7], ketu = P[8];
  const around = (start) => [0, 1, 2, 3, 4, 5, 6].every((ph) => [0, 1, 2, 3, 4, 5, 6].some((k) => P[ph] === (start + k) % 12));
  const kalaSarpa = around(rahu) || around(ketu);
  const marsFromLagna = relHouse(L, P[2]);
  let manglik = { present: has(MANGLIK_HOUSES, marsFromLagna), house: marsFromLagna, exceptions: [] };
  if (manglik.present) {
    const mh = P[2], ml = pp[3][1][1], me = [];
    me.push(has([4, 10], mh));
    me.push(marsFromLagna === 2 && has([2, 5], mh));
    me.push(marsFromLagna === 4 && has([0, 7], mh));
    me.push(marsFromLagna === 7 && has([3, 9], mh));
    me.push(marsFromLagna === 8 && has([8, 11], mh));
    me.push(marsFromLagna === 12 && has([1, 6], mh));
    me.push(associations(pp, 2).length > 0);
    me.push(has(retrogradeByPosition(pp), 2));
    me.push(has(combustByPyJHora(pp), 2) || ml < RASI_SANDHI || ml > 30 - RASI_SANDHI);
    me.push(owner(pp, L) === 2);
    me.push(false);
    me.push(S[2][mh] >= FRIEND);
    me.push(has(MOVABLE, mh));
    me.push(false);
    me.push(has([3, 4], L));
    me.push(has([P[4], P[5]], mh));
    me.push(has([P[4], P[5]], L));
    manglik.exceptions = me.map((x, i) => (x ? i + 1 : 0)).filter(Boolean);
  }
  const ninth = (L + 8) % 12, pit = [];
  pit.push(P[0] === ninth || P[1] === ninth || P[7] === ninth);
  pit.push(P[7] === (L + 3) % 12);
  pit.push([0, 1, 7, 8].some((p) => { const a = associations(pp, p); return has(a, 2) || has(a, 6); }));
  pit.push([1, 4, 8, 11].some((h) => [3, 5, 7].filter((p) => P[p] === (L + h) % 12).length > 1));
  pit.push([0, 1].some((p) => [7, 8].some((q) => P[p] === P[q])));
  const pitru = { present: pit.some(Boolean), reasons: pit.map((x, i) => (x ? i + 1 : 0)).filter(Boolean) };
  let guru = { present: false, jupiter_stronger: false };
  if (sign(4) === sign(7)) guru = { present: true, jupiter_stronger: stronger(pp, 4, 7) === 4, with: 7 };
  else if (sign(4) === sign(8)) guru = { present: true, jupiter_stronger: stronger(pp, 4, 8) === 4, with: 8 };
  const ref = (pp[0][1][0] + 6) % 12;
  const kalathra = NATURAL_MALEFICS.every((p) => KALATHRA_HOUSES.some((h) => sign(p) === (ref + h) % 12));
  return {
    kala_sarpa: { present: kalaSarpa, house: relHouse(pp[0][1][0], sign(7)) },
    manglik,
    pitru,
    guru_chandal: { ...guru, house: relHouse(pp[0][1][0], sign(4)) },
    ganda_moola: { present: has(GANDA_MOOLA_STARS, moonStar), star: moonStar },
    kalathra: { present: kalathra },
    ghata: { present: sign(2) === sign(6), house: relHouse(pp[0][1][0], sign(2)) },
    shrapit: { present: sign(7) === sign(6), house: relHouse(pp[0][1][0], sign(6)) },
  };
}

// ------------------------------------------------------------------ entry point
// chart: from engine.js; tables: data/tables.json. Returns which yogas, Raja yogas and doshas PyJHora would find.
export function findYogas(chart, tables) {
  S = tables.house_strengths_of_planets;
  const planets = chart.planets.map((p) => [p.id, [p.sign, p.deg]]);
  const pp = [["L", [chart.lagna.sign, chart.lagna.deg]], ...planets];   // charts.divisional_chart(D1)
  const pp9 = navamsaPP(pp);                                              // charts.divisional_chart(D9)
  const sun = chart.planets[0].lon, moon = chart.planets[1].lon;
  const tithi = Math.floor((((moon - sun) % 360) + 360) % 360 / 12) + 1;  // tithi at the birth moment
  const [nb, nm] = beneficsAndMalefics(pp, tithi);
  const checks = yogaChecks(pp, nb, nm, pp9);
  const yogas = YOGA_KEYS.filter((k) => checks[k]());
  const moonStar = Math.floor(moon / (360 / 27)) + 1;
  return { yogas, raja: rajaYogas(pp), doshas: doshas(pp, moonStar), benefics: nb, malefics: nm, tithi };
}

// The stronger of two grahas in the rasi chart (house.stronger_planet_from_planet_positions), for other modules.
// The lord of a sign in a chart given as signs and degrees (Vrischika and Kumbha: the stronger co-lord, by PyJHora's
// house.house_owner_from_planet_positions). L: [sign, deg] of the Lagna; P: [sign, deg] for each graha 0-8.
export function signOwner(tables, L, P, sign) {
  S = tables.house_strengths_of_planets;
  return owner([["L", L], ...P.map((x, id) => [id, x])], sign);
}
export function strongerPlanet(chart, tables, p1, p2) {
  S = tables.house_strengths_of_planets;
  const pp = [["L", [chart.lagna.sign, chart.lagna.deg]], ...chart.planets.map((p) => [p.id, [p.sign, p.deg]])];
  return stronger(pp, p1, p2);
}
