// Subathuvam and papathuvam: is a graha's light good or harmful? After the articles of Aditya Guruji
// (adityaguruji.in, adhithyaguruji.blogspot.com; the codes such as E-006 name the article). He gives an order of helpers
// and harmers, exceptions and worked charts, but no numbers: EVERY NUMBER HERE IS THIS SITE'S OWN, set so that his worked
// charts (tools/subathuvam_check.mjs) come out as he reads them, before any known life was looked at.
// Rahu and Ketu harm by joining only (E-006: by nearness); Ketu is neutral except close to Surya or Chandra.
const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const RASI = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"];
const LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
const ASPECTS = { 6: [3, 7, 10], 2: [4, 7, 8], 4: [5, 7, 9] };
const NEECHA = { 0: 6, 1: 7, 2: 3, 3: 11, 4: 9, 5: 5, 6: 0 }, EXALTED = { 0: 0, 1: 1, 2: 9, 3: 5, 4: 3, 5: 11, 6: 6 };
const ENEMY = { 0: [1, 6, 9, 10], 1: [], 2: [2, 5], 3: [3], 4: [6, 2, 5], 5: [3, 4], 6: [3, 4, 7] }; // rasis of enemies; Guru and Shukra by E-015
// How fit Guru and Shukra are to give, by rasi (E-015; Guru's own Meena is not in his list and is taken like Dhanus).
const FIT = { 4: [0.8, 0.65, 0.45, 1, 1, 0.45, 0.45, 0.8, 1, 0.25, 0.65, 1], 5: [0.65, 1, 0.8, 0.45, 0.45, 0.25, 1, 0.65, 0.65, 1, 0.8, 1] };
const MALEFIC = { 6: 1, 2: 0.75, 0: 0.5 }; // E-005: Shani full, Mangal three quarters, Surya half
const COMBUST = { 3: 14, 4: 11, 5: 10 };
export const GRADES = {
  strong:  { label: "Strongly benefic", points: 16, tone: 1, color: "#1b6b2d", bg: "#d3f9d8" },
  good:    { label: "Benefic", points: 8, tone: 0.5, color: "#2b7a3d", bg: "#e6f6dc" },
  own:     { label: "Own nature", points: 2, tone: 0.1, color: "#495057", bg: "#f1f3f5" },
  mixed:   { label: "Mixed", points: 0, tone: 0, color: "#7a6a12", bg: "#fbf6d8" },
  harmful: { label: "Harmful", points: -8, tone: -0.5, color: "#9a4b00", bg: "#fff0e0" },
  severe:  { label: "Severely harmful", points: -21, tone: -1, color: "#a51d1d", bg: "#ffe3e3" },
};
const CUT = { strong: 0.9, some: 0.2, none: 0.15 };
// Two stages. First every graha is judged by itself (its status); then what it passes on is scaled by that status, and the
// final grade is worked out. A subathuva malefic does little harm (D-045, D-062, D-067); a harmed benefic gives a little less,
// but still gives (E-016: Shukra, severely harmed, makes Shani subathuva).
const statusOf = (net) => (net >= CUT.strong ? "strong" : net >= CUT.some ? "good" : net > -CUT.some ? "mixed" : net > -CUT.strong ? "harmful" : "severe");
// A subathuva Surya, Mangal or Shani also passes on a little of the light he received, by joining, aspect, parivartana or his
// rasi (D-062 speaks of Shani's subathuva 3rd aspect). Never more than Budha gives: malefics have no light of their own (E-003).
const RELAY = { strong: 0.25, good: 0.15 };
const PASS_GOOD = { strong: 1.1, good: 1, mixed: 1, harmful: 0.95, severe: 0.85 }, PASS_HARM = { strong: 0.2, good: 0.4, mixed: 1, harmful: 1, severe: 1 };
// Mangal's aspects are not equal: the 7th full, the 4th half, the 8th a quarter (D-059 of the blog, D-046).
const reach = (id, k) => (id === 2 ? { 7: 1, 4: 0.5, 8: 0.25 }[k] : 1);
const m360 = (x) => ((x % 360) + 360) % 360, sep = (a, b) => { const d = m360(a - b); return d > 180 ? 360 - d : d; };
// Shani's own order (D-056), at full fitness and closeness: Guru's aspect, joining Guru, Guru's rasi, Shukra's aspect, joining
// Shukra, bright Chandra's aspect, joining it, lone Budha's aspect, joining him, Shukra's or Budha's rasi.
export const SHANI_ORDER = { 4: { aspect: 1, join: 0.9, rasi: 0.8 }, 5: { aspect: 0.5, join: 0.45, rasi: 0.15 }, 1: { aspect: 0.4, join: 0.35, rasi: 0.12 }, 3: { aspect: 0.25, join: 0.2, rasi: 0.15 } };
const FULL = { 4: 1, 5: 0.5, 1: 1.1, 3: 0.25 }; // what each gives at its best: full Chandra, Guru, Shukra, (waxing Chandra 0.3,) Budha
const nav = (lon) => Math.floor((m360(lon) * 9) / 30) % 12;
const ord = (n) => n + ({ 2: "nd", 3: "rd" }[n] || "th");
const joinHelp = (d) => (d <= 8 ? 1 : d <= 14 ? 0.85 : 0.6), joinHarm = (d) => (d <= 8 ? 1 : d <= 14 ? 0.75 : 0); // about 15° apart in one rasi is clear of it (E-016); 13° is not (D-050)
const rahuHarm = (d) => (d <= 8 ? 1 : d <= 14 ? 0.75 : d < 20 ? 0.3 : 0), aspectFull = (d) => (d <= 15 ? 1 : d <= 20 ? 0.75 : 0.4);

// Chandra by elongation from Surya. Bright from waxing dasami to waning panchami (E-003, D-051). From waning shashthi he is
// malefic, more so as his light goes (E-005: "waning Chandra according to light"), up to the first waxing tithi. harm: 0 ... 1.
export function chandraLight(elong) {
  const e = m360(elong), off = Math.abs(e - 180);
  if (e < 12) return { state: "dark", give: 0, harm: 1 };
  if (e >= 240) return { state: e >= 288 ? "dark" : "waning", give: 0, harm: Math.min(1, 0.25 + 0.75 * (e - 240) / 90) };
  if (e >= 108) return { state: "bright", give: off <= 24 ? 1.1 : 0.5 + 0.6 * (1 - (off - 24) / (e < 180 ? 48 : 36)), harm: 0 };
  return { state: "waxing", give: 0.3, harm: 0 };
}

const TITHI = ["prathama", "dvitiya", "tritiya", "chaturthi", "panchami", "shashthi", "saptami", "ashtami", "navami", "dasami", "ekadasi", "dvadasi", "trayodasi", "chaturdasi"];
export function tithiOf(elong) { // 12° of elongation to a tithi; n 1-30, 16-30 Krishna paksha
  const n = Math.floor(m360(elong) / 12) + 1;
  return { n, name: n === 15 ? "Purnima" : n === 30 ? "Amavasya" : `${n < 15 ? "Shukla" : "Krishna"} ${TITHI[(n - 1) % 15]}` };
}

// chart: { lagna: { sign }, planets: [{ id, sign, lon, retro }] } (Engine.chart). Returns one entry a graha, by id:
// { grade, label, points, tone, net, help: [{ text, v }], harm: [...], sookshma: "" | reason }.
export function subathuvam(chart) {
  const P = chart.planets, L = chart.lagna.sign, S = (id) => P[id].sign, D = (a, b) => sep(P[a].lon, P[b].lon);
  const house = (id) => ((S(id) - L + 12) % 12) + 1, joined = (a, b) => a !== b && S(a) === S(b);
  const moon = chandraLight(P[1].lon - P[0].lon), tithi = tithiOf(P[1].lon - P[0].lon).name, combust = (id) => COMBUST[id] !== undefined && D(id, 0) <= COMBUST[id];
  const own = (id) => LORD[S(id)] === id, exalted = (id) => EXALTED[id] === S(id), neecha = (id) => NEECHA[id] === S(id);
  const swap = (a, b) => LORD[S(a)] === b && LORD[S(b)] === a; // parivartana
  const aspect = (from, to) => { // null, or { k, d }: the aspect used and the degrees from exact
    const k = (ASPECTS[from] || [7]).find((x) => (S(from) + x - 1) % 12 === S(to));
    return k ? { k, d: sep(P[from].lon + (k - 1) * 30, P[to].lon) } : null; };
  // status[from](to): the first-stage status of a graha, leaving out what it has from the very graha it now acts on.
  const swallowed = joined(0, 7) && D(0, 7) <= 8; // so close to Rahu no light comes out, not even Surya's (E-005): he passes none on
  const status = {}, passes = (from, to) => (status[from] ? status[from](to) : "mixed"), kind = (st) => st === "strong" || st === "good";
  // Budha with a malefic is malefic (E-002, D-051): Shani, Mangal, Rahu or a malefic Chandra within 14°, unless that graha has
  // himself become subathuva. Surya, nearly always near him, does not count alone.
  const budhaBad = () => [2, 6, 7].some((m) => joined(3, m) && D(3, m) <= 14 && !(m !== 7 && kind(passes(m, 3)))) || (moon.harm > 0 && !relit() && joined(3, 1) && D(3, 1) <= 14);
  // What a benefic has to give (0 ... 1.1) and why it is reduced.
  const giver = (id, to) => {
    if (id === 1) { let v = moon.give; const n = [7, 8].find((x) => joined(1, x) && D(1, x) <= 14); if (n) v *= 0.4; return { v, why: n ? `eclipsed by ${NAMES[n]}` : moon.state === "bright" ? "bright" : moon.state }; }
    if (id === 3 && swap(3, 4)) return { v: 0.5, why: "in parivartana with Guru" }; // E-016
    if (id === 3) return { v: budhaBad() || combust(3) ? 0 : 0.25, why: "free of malefics" };
    let v = (id === 4 ? 1 : 0.5) * FIT[id][S(id)], why = exalted(id) ? "exalted" : own(id) ? "in its own rasi" : neecha(id) ? "neecha" : ENEMY[id].includes(S(id)) ? "in an enemy's rasi" : `in ${RASI[S(id)]}`;
    // In parivartana each acts as from its own rasi, and Guru's partner passes on Guru's light (E-016, E-017).
    if (id === 5 && swap(5, 4)) return { v: 1, why: "in parivartana with Guru" };
    if (id === 4 && [0, 1, 2, 3, 5, 6].some((x) => swap(4, x))) { v = 1; why = "in parivartana"; }
    if (combust(id) && to !== 0) return own(id) || exalted(id) ? { v: v * 0.5, why: why + ", combust" } : { v: 0, why: "combust" }; // the first: D-071. // D-056; but a close Guru or Shukra lifts Surya (E-010)
    // Guru with Rahu cannot give (D-056). A Shukra harmed by Rahu and Mangal still gives his light to Shani (E-016).
    if (id === 4 && joined(4, 7) && D(4, 7) <= 14) { v *= 0.25; why += ", with Rahu"; }
    if (id === 4 && joined(4, 8)) { v = Math.max(v, 1); why += ", with Ketu"; } // always good (answer of 2 Jul 2019)
    if (id === 4 && P[4].lon % 30 > 29 && to !== undefined && !joined(4, to)) { v *= 0.25; why += ", in the last degree of his rasi"; } // D-044
    return { v, why };
  };
  const helps = (id) => {
    const out = [], put = (v, text) => { if (v >= 0.04) out.push({ v, text, by: b0 }); }, deg = (d) => `${Math.round(d)}°`; let b0;
    for (const b of [4, 5, 1, 3]) {
      if (b === id) continue; b0 = b;
      const g = giver(b, id); if (g.v <= 0) continue;
      const st = passes(b, id); g.v *= PASS_GOOD[st]; if (st === "severe") g.why += ", itself harmed";
      const w = (how) => (id === 6 ? (g.v / FULL[b]) * SHANI_ORDER[b][how] : how === "rasi" ? g.v * 0.5 : g.v);
      const a = aspect(b, id), from = ((S(id) - S(b) + 12) % 12) + 1, nm = `${NAMES[b]} (${g.why})`;
      if (joined(b, id)) put(w("join") * joinHelp(D(b, id)), `${nm} joins it, ${deg(D(b, id))} away`);
      else if (b === 1 && moon.state === "bright" && [6, 7, 8].includes(from)) put(w("aspect") * (from === 7 ? 1 : 0.9), `Chandra adhi yoga: ${ord(from)} from bright Chandra`); // E-003, D-013
      else if (a) put(w("aspect") * aspectFull(a.d), `${nm} aspects it (${ord(a.k)}, ${deg(a.d)} from exact)`);
      if (LORD[S(id)] === b && id !== b) put(w("rasi"), `in ${NAMES[b]}'s rasi`);
      if (swap(b, id)) put(g.v * 0.5, `parivartana with ${NAMES[b]}`);
      if (b === 4 || b === 5) { const n = nav(P[id].lon); // the last grade (E-010)
        if (LORD[n] === b) put(b === 4 ? 0.15 : 0.1, `in ${NAMES[b]}'s rasi in the navamsa`);
        if (b === 4 && nav(P[4].lon) === n) put(0.15, "with Guru in the navamsa"); }
    }
    for (const m of [6, 2, 0]) { // the second stage only: status is empty in the first
      const v = RELAY[passes(m, id)]; if (!v || m === id || (m === 0 && swallowed)) continue; b0 = m;
      const a = aspect(m, id), nm = `${NAMES[m]}, himself subathuva,`;
      if (joined(m, id)) put(v * joinHarm(D(m, id)), `${nm} joins it and passes on some light`);
      else if (a) put(v * reach(m, a.k) * aspectFull(a.d), `${nm} aspects it and passes on some light`);
      if (swap(m, id)) put(v, `parivartana with ${NAMES[m]}, himself subathuva`);
      else if (LORD[S(id)] === m) put(v * 0.5, `in the rasi of ${NAMES[m]}, himself subathuva`);
    }
    return out;
  };
  // Guru's link gives a waning Chandra light again (E-018).
  function relit() { const g = giver(4, 1), a = aspect(4, 1); return (joined(4, 1) ? g.v * joinHelp(D(4, 1)) : a ? g.v * aspectFull(a.d) : 0) >= 0.5; }
  const harms = (id) => {
    const out = [], put = (v, text, by) => { if (v >= 0.04) out.push({ v, text, by }); }, deg = (d) => `${Math.round(d)}°`;
    for (const m of [6, 2, 0]) {
      if (m === id) continue;
      const j = joined(m, id), a = m === 0 && (![2, 6].includes(id) || !status[0] || (kind(passes(0, id)) && !swallowed)) ? null : aspect(m, id); if (!a && !j) continue;
      // Surya, half a malefic, harms by aspect too, but mildly, and only without good light of his own (answer 231 of 2 Apr 2019: one case, so
      // half of what he does by joining). On Mangal and Shani only: Chandra he makes full, Guru gains strength
      // opposite him (D-020), Budha and Shukra are never there, and opposite a node he sits with the other one. In the second stage
      // only, when his own light is known.
      const lord8 = LORD[(L + 7) % 12] === m, w = MALEFIC[m] * (m !== 0 && (own(m) || exalted(m)) ? 1.15 : 1) * (lord8 && m !== 0 ? 1.25 : 1) * (m === 0 && swallowed ? 1 : PASS_HARM[passes(m, id)]); // D-045
      const nm = NAMES[m] + (lord8 && m !== 0 ? " (8th lord)" : "") + (m === 0 && swallowed ? " (close to Rahu)" : kind(passes(m, id)) ? ", himself subathuva," : "");
      if (j) { if (m !== 0 || id !== 1) put(w * joinHarm(D(m, id)), `${nm} joins it, ${deg(D(m, id))} away`, m); }
      else put(w * (m === 0 ? 0.5 : 1) * reach(m, a.k) * aspectFull(a.d), `${nm} aspects it (${ord(a.k)}, ${deg(a.d)} from exact)`, m);
    }
    if (id !== 7 && id !== 8 && joined(7, id)) put(rahuHarm(D(7, id)), `Rahu joins it, ${deg(D(7, id))} away`);
    if ((id === 0 || id === 1) && joined(8, id) && D(8, id) <= 14) put(0.6, `Ketu joins it, ${deg(D(8, id))} away: eclipse`); // E-006
    if (moon.harm > 0) { // he spoils the grahas close to him by joining, not by aspect (E-005)
      const what = moon.state === "dark" ? "dark Chandra, near the new moon" : "waning Chandra";
      if (id === 1) put(relit() ? moon.harm * 0.4 : moon.harm, `${what} (${tithi})${relit() ? ", but lit by Guru" : ""}`);
      else if (!relit() && joined(1, id) && D(1, id) <= 14) put(moon.harm * 1.1, `with a ${what.split(",")[0]}, ${deg(D(1, id))} away`, 1);
    }
    if (id !== 3 && budhaBad()) { // next below Surya in E-005's order
      const a = aspect(3, id), w = 0.4 * PASS_HARM[passes(3, id)];
      if (joined(3, id)) put(w * joinHarm(D(3, id)), `Budha, turned malefic, joins it, ${deg(D(3, id))} away`, 3);
      else if (a) put(w * aspectFull(a.d), `Budha, turned malefic, aspects it`, 3);
    }
    if (id <= 6) {
      const moonKendra = id !== 1 && moon.state === "bright" && [0, 3, 6, 9].includes((S(id) - S(1) + 12) % 12), lifted = Object.keys(EXALTED).map(Number).some((x) => x !== id && EXALTED[x] === S(id) && joined(x, id));
      if (neecha(id) && ![2, 6].includes(id) && !(id === 1 && moon.state === "bright")) { if (!moonKendra && !lifted) put(out.some((x) => /^(Shani|Mangal|Rahu)/.test(x.text)) ? 0.6 : 0.3, "neecha", "own"); } // E-018
      else if (ENEMY[id].includes(S(id))) put(out.length ? 0.25 : 0.1, "in an enemy's rasi", "own"); // by itself it leaves the graha its own nature (E-004)
      if ([2, 6].includes(id) && (own(id) || exalted(id)) && !sookshma(id) && sum(helps(id)) < CUT.some) put(0.4, "plain strength in own or exalted rasi makes a malefic harsher", "own"); // E-012, A-011
    }
    return out;
  };
  // Sookshma valu, for Shani and Mangal only (E-002, E-012, E-013, D-056); not when the two act on each other (E-014).
  function sookshma(id) {
    if (id !== 2 && id !== 6) return "";
    const o = id === 2 ? 6 : 2; if (joined(id, o) || (aspect(id, o) && aspect(o, id))) return "";
    const firm = own(id) || exalted(id), h = house(id);
    if (joined(id, 8) && !aspect(o, id)) return "with Ketu"; // lost when the other one so much as looks at him (D-052, D-054, D-055)
    if (!firm && h === (id === 6 ? 7 : 10)) return `dig bala in H${h} without own or exalted rasi`;
    if (firm && [6, 8, 12].includes(h)) return `${exalted(id) ? "exalted" : "in its own rasi"} but hidden in H${h}`;
    if (id === 6 && exalted(6) && P[6].retro) return "exalted and retrograde";
    return "";
  }
  const sum = (a) => a.reduce((s, x) => s + x.v, 0), out = [];
  const judge = (id) => {
    const help = helps(id), sk = sookshma(id), harm = harms(id);
    if (sk) help.push({ v: 0.3, text: `sookshma valu: ${sk}`, by: "own" });
    if (id === 1 && moon.state === "bright") help.push({ v: moon.give / 2, text: `bright Chandra (${tithi})` });
    if (id === 7) { // E-006: Rahu is good in these rasis and houses; E-016: he gives as his rasi lord does
      if ([0, 1, 3, 5, 9].includes(S(7))) help.push({ v: 0.3, text: `well placed in ${RASI[S(7)]}`, by: "own" });
      if ([3, 11].includes(house(7))) help.push({ v: 0.3, text: `well placed in H${house(7)}`, by: "own" });
    }
    if (id === 7 || id === 8) { const l = out[LORD[S(id)]]; if (Math.abs(l.net) >= CUT.some) (l.net > 0 ? help : harm).push({ v: Math.min(0.4, Math.abs(l.net) * 0.4), text: `its rasi lord ${NAMES[l.id]} is ${l.label.toLowerCase()}`, by: "own" }); }
    const h = sum(help), b = sum(harm), net = h - b;
    // light: the net without what the Real strength holds already (by "own": rasi, bhava, dig bala, a node's rasi lord)
    const lit = (a) => sum(a.filter((x) => x.by !== "own")), light = lit(help) - lit(harm);
    let grade = h < CUT.none && b < CUT.none ? "own" : statusOf(net);
    if (id > 6) grade = { strong: "good", severe: "harmful" }[grade] || grade; // the nodes are second class (E-004)
    return { id, grade, ...GRADES[grade], net, light, help: help.sort((x, y) => y.v - x.v), harm: harm.sort((x, y) => y.v - x.v), sookshma: sk };
  };
  const first = [0, 1, 2, 3, 4, 5, 6].map(judge); // stage 1: each by itself
  first.forEach((j) => { status[j.id] = (to) => statusOf(j.net - sum(j.help.filter((h) => h.by === to)) + sum(j.harm.filter((h) => h.by === to))); });
  for (let id = 0; id < 9; id++) out.push(judge(id)); // stage 2
  // The light on each house (D-048): Shani harms it by 30%, Shani with Mangal by 55%, with a node in it as well by 100%; a benefic
  // keeps it partly alive (D-044, D-055). Presence and aspect, whole rasi. A subathuva or sookshma malefic does little (D-043).
  out.houses = Array.from({ length: 12 }, (_, i) => {
    const s = (L + i) % 12, sees = (id) => (S(id) === s ? 1 : (ASPECTS[id] || (id > 6 ? [] : [7])).filter((k) => (S(id) + k - 1) % 12 === s).map((k) => reach(id, k))[0] || 0), why = [];
    const soft = (id) => PASS_HARM[statusOf(out[id].net)] * (out[id].sookshma ? 0.4 : 1), say = (id) => `${NAMES[id]} ${S(id) === s ? "in it" : "aspects it"}`;
    const sh = sees(6) * soft(6), ma = sees(2) * soft(2), node = S(7) === s ? 1 : S(8) === s && sh + ma > 0 ? 0.6 : 0;
    let harm = 0.3 * sh + 0.25 * ma + (node && sh && ma ? 0.45 * node * Math.min(1, sh, ma) : node === 1 ? 0.3 : 0), help = 0;
    if (S(1) === s && moon.harm > 0 && !relit()) { harm += 0.3 * moon.harm; why.push("a waning or dark Chandra in it"); }
    for (const [id, x] of [[6, sh], [2, ma], [7, node === 1 ? 1 : 0]]) if (x > 0.1) why.push(say(id));
    for (const [b, w] of [[4, 0.6], [5, 0.5], [1, 0.4], [3, 0.5]]) { const x = sees(b), g = x ? giver(b).v * PASS_GOOD[statusOf(out[b].net)] * (b === 4 && S(4) !== s && P[4].lon % 30 > 29 ? 0.25 : 1) : 0; if (g * w >= 0.05) { help += g * w; why.push(say(b)); } }
    const l = out[LORD[s]]; if (![2, 6].includes(l.id) && sees(l.id) && l.net > -CUT.some) { help += 0.2; why.push(`its lord ${NAMES[l.id]} looks after it`); }
    const net = help - Math.min(1, harm);
    return { house: i + 1, sign: s, help, harm: Math.min(1, harm), net, label: net >= 0.4 ? "Bright" : net >= 0.1 ? "Fairly bright" : net > -0.1 ? "Even" : net > -0.4 ? "Dimmed" : "Dark", why };
  });
  return out;
}
