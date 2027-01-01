import { advancedRajaYogas, PVR11 } from "./rajayogas.js?v=81";
import SwissEph from "./vendor/swisseph-wasm/src/swisseph.js";
import { Engine, PLANETS, RASIS, NAKSHATRAS } from "./engine.js?v=81";
import { grahaStrength, applyRealStrength, CONDITIONS } from "./strength.js?v=81";
import { subathuvam } from "./subathuvam.js?v=81";
import { genderize } from "./gender.js?v=81";
import { byTopic, natalItems, TOPIC_NAMES } from "./topics.js?v=81";
import { findYogas } from "./yogas.js?v=81";
import { vargaSign, VARGAS, PLANE, PLANE_ABOUT } from "./vargas.js?v=81";
import { vargaReadings, vargaTopicItems } from "./vargaread.js?v=81";
import { pvrItems, looksItems, RASI_GUNA, GUNA, RASI_DIRECTION, GRAHA_PVR, MOOD, moods, relations, COMPOUND } from "./pvr.js?v=81";
import { charaKarakas, karakasByGraha, karakaItems, sthiraKarakas } from "./karakas.js?v=81";
import { yogaReadings, combustRetro, periodOutlook, topicItems } from "./readings.js?v=81";
import { judgeGrahas } from "./conditions.js?v=81";
import { shadbala, BALA_NAMES, groupLeader } from "./shadbala.js?v=81";
import { topicVerdicts, standing, PVR34 } from "./verdicts.js?v=81";
import { arudhaReadings, bhavaArudhas } from "./arudhas.js?v=81";
import { argalaReadings } from "./argala.js?v=81";
import { avasthaReadings, AGE, SAYANAADI, MOODS, SOUNDS, CHESHTA, nameSound } from "./avasthas.js?v=81";
import { functionalAnalysis, functionalReadings, relativeLagnas, areaBaadhakas, functionalItems, baadhaka, baadhakaHarm, baadhakaSays, PVR13 } from "./functional.js?v=81";
import { AREAS } from "./vargaread.js?v=81";
import { dasaAnalysis, combine, PVR16, narayanaReading, rasiStrength, strengthSays } from "./dasas.js?v=81";
import { periodReading, strengthWord } from "./periods.js?v=81";
import { rasiDasaAnalysis, dasaSetAt, grahaHouses, grahaDasaScore, PVR19 } from "./rasidasas.js?v=81";
import { longevityItems, describeMaraka, SPAN_YEARS, PVR14 } from "./longevity.js?v=81";
import { transitNow, stretchTone, stretchText, stretchDues, AREAS4, toneOf, murthiOf, MURTHI_ABOUT, PVR25 } from "./transits.js?v=81";
import { jaimini, JAREAS } from "./jaimini.js?v=81";
import { chartAshtakavarga, savReadings, transitBindus, natalBav, muhurtaRasis, areaSav, ashtakavargaItems, savLevel, bavLevel, PVR12 } from "./ashtakavarga.js?v=81";

const $ = (s) => document.querySelector(s);
const SVGNS = "http://www.w3.org/2000/svg";
// South Indian chart: fixed sign positions [row, col]; Meena top-left, signs run clockwise.
const POS = { 11: [0, 0], 0: [0, 1], 1: [0, 2], 2: [0, 3], 3: [1, 3], 4: [2, 3], 5: [3, 3], 6: [3, 2], 7: [3, 1], 8: [3, 0], 9: [2, 0], 10: [1, 0] };
// Each rasi is tinted by its lord (a pale shade of the lord's colour) and carries a faint picture of its tattva.
const OWNER_FILL = ["#fde4cf", "#eceef1", "#fbdada", "#d8f0de", "#fff0c4", "#fadde8", "#dbe2f4"]; // Surya … Shani
const SIGN_OWNERS = [[4], [3], [0, 7], [2, 5], [8, 11], [1, 6], [9, 10]]; // rasis ruled by Surya … Shani (Rahu and Ketu: none)
const rasiFill = (sign) => OWNER_FILL[chart.rasis[sign].lord_id];
const ELEM_ICON = {
  Fire: { color: "#d9480f", d: "M12 2C14 7 19 9.5 19 15a7 7 0 0 1-14 0c0-4 3-6 4-9 1 3 2 4 3 5 1-3 .5-6 0-9z" },
  Water: { color: "#1971c2", d: "M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z" },
  Earth: { color: "#7a5c2e", d: "M1.5 20 9 7l4 6.5 3-4.5 6.5 11z" },
  Air: { color: "#3b8f94", d: "M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8", stroke: true },
};
// A tattva picture of size sz centred at (cx, cy).
function elemIcon(element, cx, cy, sz, opacity = 0.3) {
  const ic = ELEM_ICON[element], s = sz / 24;
  const p = el("path", Object.assign({ d: ic.d, transform: `translate(${cx - sz / 2},${cy - sz / 2}) scale(${s})`, opacity, "pointer-events": "none" },
    ic.stroke ? { fill: "none", stroke: ic.color, "stroke-width": 2.2, "stroke-linecap": "round" } : { fill: ic.color }));
  p.append(el("title", {}, element));
  return p;
}
const ELEM_IN = { Fire: "Agni", Earth: "Prithvi", Air: "Vayu", Water: "Jala" };
const PK_COLOR = { Dharma: "#b5482a", Artha: "#2b7a3d", Kama: "#b8338a", Moksha: "#3355a8" };
const DIG_COLOR = { Uchcha: "#1b6b2d", Neecha: "#c92a2a", Swakshetra: "#2442a0", Mitra: "#5c7f2f", Shatru: "#b35c00" };
const LAGNA_RED = "#b42318";

let engine = null, chart = null, yogaTexts = null;
let vargaNow = 9; // the divisional chart shown (Navamsa first)
let topicNow = null; // the tab chosen in Life areas; kept when the chart is redrawn
let dasaNow = "Vimsottari dasa"; // the tab chosen in Dasas
let padasOn = false; // the nakshatra pada tab of the divisional charts
let pinned = null, preview = null; // selection: {graha: id} | {sign: n}
const sel = () => preview || pinned;
const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");

// ------------------------------------------------------------------ start-up
// busy: shows a spinner beside the message (while the ephemeris loads or a chart is being worked out).
const status = (t, err, busy) => { const s = $("#status"); s.textContent = t; s.className = err ? "err" : busy ? "busy" : ""; s.setAttribute("aria-busy", busy ? "true" : "false"); };
async function start() {
  status($("#status").textContent, false, true);
  try {
    const swe = new SwissEph();
    const [tables, texts, ytexts] = await Promise.all([
      fetch("data/tables.json?v=81").then((r) => r.json()),
      fetch("data/predictions.json?v=81").then((r) => r.json()),
      fetch("data/yogas.json?v=81").then((r) => r.json()),
      swe.initSwissEph(),
    ]);
    engine = new Engine(swe, tables, texts);
    yogaTexts = ytexts;
    $("#go").disabled = $("#sample").disabled = false;
    status("Ready. Enter the birth details, or try the example.");
    if (location.hash.length > 1) fromHash();
  } catch (e) {
    status("Could not load the ephemeris: " + e.message, true);
  }
}

// ------------------------------------------------------------------ places
const placeCache = {}, placeByLabel = new Map();
const bucketOf = (q) => { const c = q[0].toLowerCase(); return c >= "a" && c <= "z" ? c : "_"; };
async function loadBucket(k) {
  if (!placeCache[k]) placeCache[k] = fetch(`data/places/${k}.json`).then((r) => r.json()).catch(() => []);
  return placeCache[k];
}
const labelOf = (p) => [p[0], p[1] && p[1] !== p[0] ? p[1] : null, p[2]].filter(Boolean).join(", ");
let searchSeq = 0;
$("#place").addEventListener("input", async (e) => {
  const raw = e.target.value.trim();
  if (placeByLabel.has(raw)) return pickPlace(raw);
  if (raw.length < 2) return;
  const seq = ++searchSeq;
  const rows = await loadBucket(bucketOf(raw));
  if (seq !== searchSeq) return;
  const [city, ...rest] = raw.toLowerCase().split(",").map((s) => s.trim());
  const extra = rest.join(" ");
  const hits = [];
  for (const p of rows) {
    const n = p[0].toLowerCase();
    if (!n.startsWith(city)) continue;
    if (extra && !(p[1] + " " + p[2]).toLowerCase().includes(extra)) continue;
    hits.push(p);
  }
  hits.sort((a, b) => (a[0].toLowerCase() === city ? 0 : 1) - (b[0].toLowerCase() === city ? 0 : 1) || a[0].length - b[0].length);
  const opts = hits.slice(0, 15).map((p) => {
    const label = labelOf(p);
    placeByLabel.set(label, p);
    const o = document.createElement("option"); o.value = label; return o;
  });
  $("#places").replaceChildren(...opts);
  const typed = $("#place").value.trim();   // the visitor may have finished typing a full name meanwhile
  if (placeByLabel.has(typed)) pickPlace(typed);
});
$("#place").addEventListener("change", (e) => { if (placeByLabel.has(e.target.value.trim())) pickPlace(e.target.value.trim()); });
function pickPlace(label) {
  const p = placeByLabel.get(label);
  $("#lat").value = p[3]; $("#lon").value = p[4]; $("#tz").value = p[5];
  status(`${label}: ${p[3]}, ${p[4]}, time zone ${p[5] >= 0 ? "+" : ""}${p[5]} h`);
}

// ------------------------------------------------------------------ form
function readForm() {
  const typed = $("#place").value.trim();
  if (placeByLabel.has(typed) && !$("#lat").value) pickPlace(typed);
  const lat = parseFloat($("#lat").value), lon = parseFloat($("#lon").value), tz = parseFloat($("#tz").value);
  if (!$("#date").value) throw new Error("Enter the date of birth.");
  if (![lat, lon, tz].every(Number.isFinite)) throw new Error("Pick a place from the list, or enter latitude, longitude and time zone.");
  if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || Math.abs(tz) > 14) throw new Error("Latitude, longitude or time zone is out of range.");
  let time = $("#time").value || "00:00:00";
  if (time.length === 5) time += ":00";
  return { name: $("#name").value.trim(), date: $("#date").value, time, place: $("#place").value.trim() || "Custom place",
    lat, lon, tz, ayanamsa: $("#ayan").value, sex: $("#sex").value, sound: $("#avssound").value };
}
let working = false;
$("#f").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (working) return;
  try {
    const input = readForm();
    const y = Number(input.date.slice(0, 4));
    if (y < 1800 || y > 2399) throw new Error("This site covers births from 1800 to 2399.");
    // Show the spinner first, and let the browser draw it before the (blocking) calculation starts.
    working = true; $("#go").disabled = $("#sample").disabled = true;
    status("Working out the chart and predictions…", false, true);
    $("#out").classList.add("busy");
    await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 30)));
    chart = engine.chart(input);
    // Yogas, Raja yogas and doshas (PyJHora's rules), combust and retrograde grahas, and the period outlook.
    chart.found = findYogas(chart, engine.tables);
    chart.yogaReadings = yogaReadings(chart.found, yogaTexts);
    chart.combustRetro = combustRetro(chart);
    chart.shadbala = shadbala(engine, chart); // PyJHora's shad_bala (shadbala.js); null if the Sun does not rise or set that day
    chart.judged = judgeGrahas(chart, engine.tables, { shadbala: chart.shadbala?.grahas }); // strength verdict per graha, for the "If ..." sentences (conditions.js)
    chart.light = subathuvam(chart); // good or harmful light, after Aditya Guruji (subathuvam.js)
    applyRealStrength(chart, chart.light); // the "Real strength" score, 0-100; chart.judged and the Life areas follow it
    chart.outlook = periodOutlook(chart, engine);
    chart.av = chartAshtakavarga(chart); // BAV, SAV, sodhana and pindas (ashtakavarga.js)
    chart.fa = functionalAnalysis(chart, engine.tables); // functional nature, yogakaraka, yogada, baadhakas (PVR ch. 13)
    chart.faRead = functionalReadings(chart, engine.tables, chart.fa);
    chart.avasthas = avasthaReadings(chart, engine.tables); // age, alertness, mood and Sayanaadi states (PVR ch. 15)
    chart.relatives = relativeLagnas(chart, engine.tables);
    chart.areaBaadhakas = areaBaadhakas(chart, AREAS);
    chart.avAreas = areaSav(chart, RASIS, (n) => bhavaArudhas(chart, engine.tables, n).A[0]); // each area by the SAV of the D1 and its varga (PVR §12.5)
    chart.chara = charaKarakas(chart.planets.map((p) => ((p.lon % 30) + 30) % 30)); // Surya..Rahu by degrees in rasi
    chart.sthira = sthiraKarakas(chart, engine.tables); // father, mother, younger siblings, maternal relatives, husband, wife, elder siblings
    chart.areas = vargaReadings(chart, engine.tables); // readings from the divisional charts, by area of life
    chart.dasas = dasaAnalysis(chart, engine.tables, engine); // Vimsottari variations, Ashtottari, Narayana dasas and their readings (PVR ch. 16-18)
    chart.rdasas = rasiDasaAnalysis(chart, engine.tables, engine, Date.now(), chart.dasas.lv); // Kendradi, Sudasa, Drig, Shoola dasas, Kalachakra (PVR ch. 19-24)
    // Transits now and through each bhukti of the outlook (PVR ch. 25-26, transits.js).
    // Every dasa calculation at a moment (rasidasas.js): used to confirm the changes the transits point to.
    const dasasAt = (jd, full = false) => dasaSetAt(chart, engine.tables, chart.dasas, chart.rdasas, jd, full);
    chart.dasasNow = dasasAt(chart.outlook.nowJd, true);
    chart.transits = transitNow(chart, engine.tables, engine, Date.now(), { arudhas: bhavaArudhas(chart, engine.tables).A, dasas: chart.dasasNow });
    { const O = chart.outlook, ctx = chart.transits.ctx;
      O.bhuktis.forEach((b) => { const a = Math.max(b.start, O.fromJd), e = Math.min(b.end, O.toJd); b.tt = stretchTone(ctx, engine, a, e, b.lords, 5);
        b.due = stretchDues(ctx, engine, a, e, (jd) => dasasAt(jd), 15); });
      const C2 = relations(chart.planets.map((p) => p.sign), engine.tables.planet_relations).comp;
      O.bhuktis.forEach((b) => { const [m, k] = b.lords; // the period weighed by the strength of its lords (periods.js)
        b.read = periodReading(chart, engine.tables, b, { rel: m === k ? 4 : C2[m][k] + C2[k][m], transit: b.tt ? toneOf(b.tt.score) : null, lv: chart.dasas.lv }); });
      O.weeks = Array.from({ length: 12 }, (_, i) => { const a = O.nowJd + 7 * i, e = a + 7, lords = chart.dasha.mahas.length ? dasaLordsNow(a) : [];
        return { from: engine.dateOf(a), to: engine.dateOf(e - 1), st: stretchTone(ctx, engine, a, e, lords, 1) }; });
      O.transits.forEach((t) => { if (t.startJd !== null) { const m = murthiOf(chart, engine, t.id, t.startJd + 1 - chart.input.tz / 24); if (m) t.murthi = m.murthi; } });
    }
    { // Every other dasa calculation (Ashtottari, Kendradi, Sudasa, Drig, Kalachakra, the longevity dasas, the Narayana
      // dasas of the vargas) and the transits join the combined view of the current period, at less weight.
      const D = chart.dasas, v = (t) => ({ good: 1.2, mixed: 0, hard: -1 }[t]), extra = [];
      chart.dasasNow.filter((d) => !/^(Vimsottari|Narayana)/.test(d.sys)).forEach((d) => extra.push([d.what, d.score, d.weight, d.id, d.rasi]));
      (D.areas || []).forEach((a) => extra.push([`Narayana dasa of the D${a.n} (${a.what})`, v(a.tone), 0.25]));
      extra.push(["Transits now (gochara of all nine grahas)", v(toneOf(chart.transits.reading.score)), 0.6]);
      D.combined = combine(D.vr, D.nr, D.areas, chart, extra);
    }
    pinned = preview = null;
    $("#out").hidden = false;
    renderAll();
    saveHash(input);
    status(`Calculated for ${input.place}. The link in the address bar reopens this chart (it stays in your browser).`);
  } catch (err) { status(err.message, true); }
  finally {
    if (working) { working = false; $("#go").disabled = $("#sample").disabled = false; $("#out").classList.remove("busy"); }
  }
});
// The link in the address bar: every input, and the Table 37 sound of the name when one was chosen.
function saveHash(input) {
  const q = new URLSearchParams({ n: input.name, d: input.date, t: input.time, p: input.place,
    la: input.lat, lo: input.lon, tz: input.tz, a: input.ayanamsa, s: input.sex });
  if (input.sound) q.set("ns", input.sound);
  history.replaceState(null, "", "#" + q.toString());
}
// The sound picker of the Avasthas panel: choosing a sound redoes only the avasthas and what reads them.
$("#avssound").append(...SOUNDS.slice(1).map((s, i) => { const o = document.createElement("option"); o.value = i + 1; o.textContent = `${i + 1}: ${s}`; return o; }));
$("#avssound").onchange = () => {
  if (!chart) return;
  chart.input.sound = $("#avssound").value;
  chart.avasthas = avasthaReadings(chart, engine.tables);
  renderAll(); saveHash(chart.input);
};
function fromHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  $("#name").value = q.get("n") || ""; $("#date").value = q.get("d") || ""; $("#time").value = q.get("t") || "";
  $("#place").value = q.get("p") || ""; $("#lat").value = q.get("la") || ""; $("#lon").value = q.get("lo") || "";
  $("#tz").value = q.get("tz") || ""; if (q.get("a")) $("#ayan").value = q.get("a");
  $("#sex").value = ["M", "F"].includes(q.get("s")) ? q.get("s") : "";
  $("#avssound").value = /^[1-5]$/.test(q.get("ns") || "") ? q.get("ns") : "";
  if ($("#date").value) $("#f").requestSubmit();
}
$("#sample").onclick = () => {
  $("#name").value = "India (Independence)"; $("#date").value = "1947-08-15"; $("#time").value = "00:00:00";
  $("#place").value = "New Delhi, India"; $("#lat").value = "28.6139"; $("#lon").value = "77.209"; $("#tz").value = "5.5";
  $("#ayan").value = "LAHIRI"; $("#sex").value = ""; $("#avssound").value = ""; $("#f").requestSubmit();
};
let resizeT;
addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(() => chart && drawChakra(), 150); });

// Vimsottari maha and bhukti lords at local Julian day jd.
function dasaLordsNow(jd) {
  const m = chart.dasha.mahas.find((x) => x.start <= jd && jd < x.end); if (!m) return [];
  const b = m.bhuktis.find((x) => x.start <= jd && jd < x.end); return [m.lord, b ? b.lord : null];
}
function renderAll() { drawPills(); drawChakra(); drawDetail(); drawWheel(); drawVargaTabs(); drawD9(); drawPadas(); drawGrid(); drawStrength(); drawShadbala(); drawAshtakavarga(); drawYogas(); drawTables(); drawFunctional(); drawAvasthas(); drawJaimini(); drawPredictions(); drawOutlook(); drawVimsNow(); drawLegend(); }
function refreshSelection() { drawPills(); drawChakra(); drawDetail(); drawWheel(); drawD9(); drawPadas(); drawGrid(); drawStrength(); drawShadbala(); }
function setPinned(s) {
  pinned = s && sameSel(s, pinned) ? null : s; preview = null; refreshSelection();
}

// ------------------------------------------------------------------ chakra
function el(tag, attrs = {}, text) {
  const e = document.createElementNS(SVGNS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  return e;
}
// What the current selection lights up: {focus:Set(sign), marks: Map(sign -> [{color,label}]), grahas:Set(id)}
function highlight() {
  const s = sel();
  if (!s) return null;
  const focus = new Set(), marks = new Map(), grahas = new Set();
  const mark = (sign, m) => { if (!marks.has(sign)) marks.set(sign, []); marks.get(sign).push(m); };
  if (s.graha !== undefined) {
    const p = chart.planets[s.graha];
    grahas.add(p.id); focus.add(p.sign);
    p.aspects.forEach((a) => { focus.add(a.sign); mark(a.sign, { color: p.color, label: ord(a.offset) }); });
  } else {
    focus.add(s.sign);
    chart.rasis[s.sign].aspected_by.forEach((a) => {
      const p = chart.planets[a.id];
      grahas.add(p.id); focus.add(p.sign);
      mark(s.sign, { color: p.color, label: `${p.short} ${ord(a.offset)}` });
    });
  }
  return { s, focus, marks, grahas };
}

// One set of listeners on the (stable) chakra container; the SVG inside is redrawn freely.
const targetOf = (e) => {
  const t = e.target.closest && e.target.closest("[data-graha],[data-sign]");
  if (!t) return null;
  return t.dataset.graha !== undefined ? { graha: Number(t.dataset.graha) } : { sign: Number(t.dataset.sign) };
};
const sameSel = (a, b) => (!a && !b) || (a && b && a.graha === b.graha && a.sign === b.sign);
function setPreview(s) { if (!sameSel(s, preview)) { preview = s; refreshSelection(); } }
$("#chakra").addEventListener("click", (e) => { const t = targetOf(e); if (t) setPinned(t); });
$("#chakra").addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") setPreview(targetOf(e)); });
$("#chakra").addEventListener("pointerleave", () => setPreview(null));
$("#wheel").addEventListener("click", (e) => { const t = targetOf(e); if (t) setPinned(t); });
$("#wheel").addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") setPreview(targetOf(e)); });
$("#wheel").addEventListener("pointerleave", () => setPreview(null));
for (const id of ["#d9", "#padas"]) {
  $(id).addEventListener("click", (e) => { const t = targetOf(e); if (t && t.graha !== undefined) setPinned(t); });
  $(id).addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { const t = targetOf(e); setPreview(t && t.graha !== undefined ? t : null); } });
  $(id).addEventListener("pointerleave", () => setPreview(null));
}


// ------------------------------------------------------------------ North Indian chart
// Fixed bhavas: H1 is the top diamond, then counter-clockwise. Each bhava shows its rasi number (1 = Mesha).
let chartStyle = localStorage.getItem("jadagam-style") === "N" ? "N" : "S";
function northHouses(W) {
  const u = W / 4, h = W / 2;
  const P = { TL: [0, 0], TR: [W, 0], BR: [W, W], BL: [0, W], T: [h, 0], R: [W, h], B: [h, W], L: [0, h], C: [h, h],
    q1: [u, u], q2: [3 * u, u], q3: [3 * u, 3 * u], q4: [u, 3 * u] };
  // [corner points, centre of the text block, max text width, max text height, rasi-number position]
  const k = W / 680;
  const H = [
    [["T", "q2", "C", "q1"], [340, 150], 190, 200, [340, 312]],
    [["TL", "T", "q1"], [170, 62], 150, 95, [170, 148]],
    [["TL", "q1", "L"], [62, 170], 100, 150, [148, 170]],
    [["L", "q1", "C", "q4"], [150, 340], 190, 200, [312, 340]],
    [["L", "q4", "BL"], [62, 510], 100, 150, [148, 510]],
    [["BL", "q4", "B"], [170, 610], 150, 95, [170, 532]],
    [["B", "q4", "C", "q3"], [340, 530], 190, 200, [340, 368]],
    [["B", "q3", "BR"], [510, 610], 150, 95, [510, 532]],
    [["BR", "q3", "R"], [618, 510], 100, 150, [532, 510]],
    [["R", "q3", "C", "q2"], [530, 340], 190, 200, [368, 340]],
    [["R", "q2", "TR"], [618, 170], 100, 150, [532, 170]],
    [["TR", "q2", "T"], [510, 62], 150, 95, [510, 148]],
  ];
  return H.map(([pts, c, mw, mh, num], i) => ({ house: i + 1, points: pts.map((n) => P[n].join(",")).join(" "),
    pts: pts.map((n) => P[n]), cx: c[0] * k, cy: c[1] * k, maxW: mw * k, maxH: mh * k, nx: num[0] * k, ny: num[1] * k }));
}
// rowsOf(sign) -> [{ label, extra, extraColor, color, id, size (1 = normal), title }]; hl from highlight() (or null); opts.signHit: rasis are tappable.
function drawNorth(svg, W, lagnaSign, rowsOf, hl, opts = {}) {
  const k = opts.k || 1;
  const houses = northHouses(W);
  for (const hs of houses) {
    const sign = (lagnaSign + hs.house - 1) % 12, r = chart.rasis[sign];
    const dim = hl && !hl.focus.has(sign);
    const g = el("g", Object.assign({ opacity: dim ? 0.32 : 1 }, opts.signHit ? { class: "hit", "data-sign": sign } : {}));
    g.append(el("polygon", { points: hs.points, fill: rasiFill(sign), stroke: "#8b8f99", "stroke-width": 1.2 }));
    { const f = rowsOf(sign).length ? 0.55 : 0, sz = Math.min(hs.maxW, hs.maxH) * (f ? 0.36 : 0.5); // away from the graha names, towards the outer edge
      g.append(elemIcon(r.element, hs.cx + (hs.cx - hs.nx) * f, hs.cy + (hs.cy - hs.ny) * f, sz, 0.24)); }
    const num = el("text", { x: hs.nx, y: hs.ny + 5 * k, "font-size": 15 * k, "font-weight": 700, "text-anchor": "middle", fill: "#55516a" }, String(sign + 1));
    num.append(el("title", {}, `${RASIS[sign]} · bhava ${hs.house}`));
    g.append(num);
    const rows = rowsOf(sign);
    if (rows.length) {
      const size = (rw) => rw.size || 1, long = (rw) => rw.label.length * size(rw) + (rw.extra ? rw.extra.length + 2 : 0);
      const longest = Math.max(...rows.map(long)), total = rows.reduce((a, rw) => a + size(rw), 0);
      const lh0 = hs.maxH / Math.max(total, 1);
      const fs = Math.min(14 * k, lh0 * 0.8, hs.maxW / (longest * 0.56));
      const lh = Math.min(fs * 1.3, lh0);
      let yTop = hs.cy - (total * lh) / 2;
      rows.forEach((rw) => {
        const f = fs * size(rw), ty = yTop + (lh * size(rw)) / 2 + f * 0.35;
        yTop += lh * size(rw);
        const on = hl && rw.id !== undefined && hl.grahas.has(rw.id);
        const t = el("text", { x: hs.cx, y: ty, "font-size": fs, "text-anchor": "middle" });
        const a = el("tspan", { "font-weight": 700, "font-size": f, fill: rw.color }, rw.label); t.append(a);
        if (rw.extra) t.append(el("tspan", { fill: rw.extraColor || "#222", "font-size": fs * 0.88, dx: fs * 0.3 }, rw.extra));
        if (on) g.append(el("rect", { x: hs.cx - (longest * fs * 0.56) / 2 - 4, y: ty - f * 0.95, width: longest * fs * 0.56 + 8, height: f * 1.3, rx: 4, fill: rw.color, opacity: 0.18 }));
        const tg = el("g", rw.id !== undefined ? { "data-graha": rw.id, class: "hit" } : {});
        if (rw.title) tg.append(el("title", {}, rw.title));
        tg.append(t); g.append(tg);
      });
    }
    svg.append(g);
  }
  if (hl) for (const hs of houses) {
    const sign = (lagnaSign + hs.house - 1) % 12;
    if (!hl.focus.has(sign)) continue;
    const isSource = hl.s.graha !== undefined ? chart.planets[hl.s.graha].sign === sign : sign === hl.s.sign;
    const color = hl.s.graha !== undefined ? chart.planets[hl.s.graha].color : "#2d2a3e";
    svg.append(el("polygon", { points: hs.points, fill: "none", stroke: color, "stroke-width": isSource ? 5 : 3,
      "stroke-dasharray": isSource ? "none" : "7 4", "stroke-linejoin": "round", "pointer-events": "none" }));
    (hl.marks.get(sign) || []).forEach((m, i) => {
      const bw = Math.max(34, m.label.length * 7.2) * k, bh = 17 * k;
      const dx = hs.nx - hs.cx, dy = hs.ny - hs.cy, len = Math.hypot(dx, dy) || 1;
      const bx = hs.nx - (dx / len) * 26 * k - bw / 2, by = hs.ny - (dy / len) * 26 * k - bh / 2 + i * (bh + 3);
      svg.append(el("rect", { x: bx, y: by, width: bw, height: bh, rx: bh / 2, fill: m.color, "pointer-events": "none" }));
      svg.append(el("text", { x: bx + bw / 2, y: by + bh * 0.72, "font-size": 11 * k, fill: "#fff", "font-weight": 700, "text-anchor": "middle", "pointer-events": "none" }, m.label));
    });
  }
}
function setChartStyle(st) {
  chartStyle = st === "N" ? "N" : "S";
  localStorage.setItem("jadagam-style", chartStyle);
  document.querySelectorAll(".stylebtn button[data-style]").forEach((b) => b.classList.toggle("on", b.dataset.style === chartStyle));
  if (chart) { drawChakra(); drawD9(); }
}
document.querySelectorAll(".stylebtn button[data-style]").forEach((b) => (b.onclick = () => setChartStyle(b.dataset.style)));
// Compact or detailed view, chosen by the radios in the form. Compact shows the
// charts, Graha condition and the predictions; detailed adds every other panel (drishti, shadbala, ashtakavarga, yogas,
// positions, relationships, functional nature, avasthas, bhavas). Every visit starts in compact view.
let viewMode = "basic";
localStorage.removeItem("jadagam-view");
function setView(v) {
  viewMode = v === "detailed" ? "detailed" : "basic";
  $("#out").classList.toggle("basic", viewMode === "basic");
  document.querySelectorAll(".viewpick input[type=radio]").forEach((r) => (r.checked = r.value === viewMode));
  const note = viewMode === "basic"
    ? "Compact: the charts, the strength of the grahas and the predictions. Detailed adds bhavas and drishti, the other graha tables, ashtakavarga, yogas, the Jaimini System and the source texts."
    : "Detailed: every panel.";
  document.querySelectorAll(".viewnote").forEach((n) => (n.textContent = note));
  // Compact view has only the Strength tab and the divisional charts: leave a tab that it hides.
  if (viewMode === "basic") { $("#gtabs button").click(); if (padasOn) { padasOn = false; drawVargaTabs(); } }
}
document.querySelectorAll(".viewpick input[type=radio]").forEach((r) => (r.onchange = () => r.checked && setView(r.value)));
// Panels with fixed tabs (Bhavas and drishti, Grahas): one tab at a time; the saved page and printout show them all.
document.querySelectorAll("#dtabs button, #gtabs button").forEach((b) => (b.onclick = () => {
  [...b.parentNode.children].forEach((c) => { c.classList.toggle("on", c === b); c.setAttribute("aria-selected", c === b); });
  [...b.parentNode.nextElementSibling.children].forEach((p) => p.classList.toggle("on", p.dataset.name === b.dataset.panel));
}));
setView(viewMode);
setChartStyle(chartStyle);

function drawChakraNorth() {
  const host = $("#chakra"), compact = host.clientWidth < 560, k = compact ? 1.5 : 1;
  const W = 680, i = chart.input;
  const cap = [
    [`${(i.name || "Rasi Chakra") + (i.sex === "M" ? " (M)" : i.sex === "F" ? " (F)" : "")} · ${i.date} ${i.time}`, 700],
    [i.place, 400],
    [`Lagna ${chart.lagna.rasi} ${chart.lagna.dms} · ${chart.lagna.nakshatra} pada ${chart.lagna.pada}`, 400],
    [`${i.ayanamsa} ${i.ayanamsa_value.toFixed(4)}° · numbers are rasis (1 = Mesha)`, 400],
  ];
  const cfs = compact ? 22 : 14, clh = cfs * 1.45;
  const svg = el("svg", { viewBox: `0 0 ${W} ${W + 16 + cap.length * clh}`, role: "img", "aria-label": "Rasi chakra, North Indian style" });
  const hl = highlight();
  drawNorth(svg, W, chart.lagna.sign, (sign) => {
    const rows = [];
    if (sign === chart.lagna.sign) rows.push({ label: compact ? "Lg" : "Lagna", extra: compact ? chart.lagna.dms.replace(/\d+″$/, "") : chart.lagna.dms, color: LAGNA_RED });
    chart.planets.filter((p) => p.sign === sign).sort((a, b) => a.deg - b.deg).forEach((p) => rows.push({
      label: (compact ? p.short : p.name) + (p.retro ? "ᴿ" : ""), id: p.id, color: p.color, size: sizeOf(p.id), title: `${p.name}: ${strengthText(p.id)}`,
      extra: p.dms.replace(/\d+″$/, "") + (p.dignity_short ? " " + p.dignity_short : ""),
    }));
    return rows;
  }, hl, { signHit: true, k });
  cap.forEach(([t, w], n) => svg.append(el("text", { x: W / 2, y: W + 8 + (n + 1) * clh - cfs * 0.3, "font-size": cfs, "font-weight": w, "text-anchor": "middle", fill: n ? "#55516a" : "#333" }, t)));
  host.replaceChildren(svg);
}
function drawD9North(n = vargaNow, host = $("#d9")) {
  const s = sel(), W = 680, [, vname] = VARGAS.find(([k]) => k === n);
  const vs = (b) => vargaSign(n, b.sign, b.lon % 30);
  const svg = el("svg", { viewBox: `0 0 ${W} ${W + 40}`, role: "img", "aria-label": `D${n} ${vname} chart, North Indian style` });
  const d9Lagna = vs(bodies()[0]), vargottama = [];
  const hl = s && s.graha !== undefined ? { s, focus: new Set(Array.from({ length: 12 }, (_, n) => n)), marks: new Map(), grahas: new Set([s.graha]) } : null;
  drawNorth(svg, W, d9Lagna, (sign) => bodies().filter((b) => vs(b) === sign).map((b) => {
    const varg = n === 9 && b.sign === sign; if (varg) vargottama.push(b.name);
    return { label: b.name + (b.retro ? "ᴿ" : ""), extra: varg ? "Vg" : "", extraColor: "#1b6b2d", color: b.color, id: b.id === "L" ? undefined : b.id };
  }), hl ? Object.assign(hl, { focus: new Set(Array.from({ length: 12 }, (_, n) => n)) }) : null, { k: 1 });
  // no outline in a varga: just highlight the graha's row
  svg.querySelectorAll("polygon[fill='none']").forEach((p) => p.remove());
  svg.append(el("text", { x: W / 2, y: W + 28, "font-size": 14, "text-anchor": "middle", fill: "#333" },
    `D${n} ${vname} · Lagna ${RASIS[d9Lagna]}` + (n === 9 ? ` · Vargottama: ${vargottama.length ? vargottama.join(", ") : "none"}` : "")));
  host.replaceChildren(svg);
}

// The size of a graha's name in the Rasi Chakra follows its real strength (Graha condition panel): 0% is 0.75 of the
// normal size, 50% normal, 100% 1.4 times.
const sizeOf = (id) => { const v = chart.real[id]?.score ?? 50; return v <= 50 ? 0.75 + v * 0.005 : 1 + (v - 50) * 0.008; };
const strengthText = (id) => { const r = chart.real[id]; return r ? `strength ${r.score}% (${r.verdict})` : ""; };
function drawChakra() {
  if (chartStyle === "N") return drawChakraNorth();
  const host = $("#chakra");
  const compact = host.clientWidth < 560;
  const S = 170, W = S * 4, k = compact ? 1.8 : 1; // bigger text on phones
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": "Rasi chakra" });
  const hl = highlight();
  for (const r of chart.rasis) {
    const [row, col] = POS[r.sign], x = col * S, y = row * S;
    const dim = hl && !hl.focus.has(r.sign);
    const g = el("g", { class: "hit", opacity: dim ? 0.32 : 1, "data-sign": r.sign });
    g.append(el("rect", { x, y, width: S, height: S, fill: rasiFill(r.sign), stroke: "#8b8f99" }));
    g.append(elemIcon(r.element, x + S / 2, y + S * 0.62, S * 0.5, 0.2));
    // Full rasi name; on phones shrink it just enough to fit beside the purushartha chip.
    const nameFs = compact ? Math.min(12 * k, (S - 30 * k - 18) / (r.name.length * 0.6)) : 12;
    g.append(el("text", { x: x + 6, y: y + 15 * k, "font-size": nameFs, "font-weight": 700, fill: "#333" }, r.name));
    if (!compact) g.append(el("text", { x: x + 6, y: y + 29, "font-size": 10, fill: "#666" }, `${r.element} · H${r.house}`));
    const chipW = compact ? 30 * k : 56;
    g.append(el("rect", { x: x + S - chipW - 5, y: y + 5, width: chipW, height: 15 * k, rx: 7 * k, fill: PK_COLOR[r.purushartha] }));
    g.append(el("text", { x: x + S - chipW / 2 - 5, y: y + 5 + 11 * k, "font-size": 10 * k, fill: "#fff", "text-anchor": "middle", "font-weight": 700 },
      compact ? `${r.purushartha[0]}${r.house}` : r.purushartha));
    if (r.sign === chart.lagna.sign) g.append(el("line", { x1: x, y1: y + Math.min(40 * k, 50), x2: x + Math.min(40 * k, 50), y2: y, stroke: LAGNA_RED, "stroke-width": 2.5 }));

    const rows = [];
    if (r.sign === chart.lagna.sign) rows.push({ label: compact ? "Lg" : "Lagna", deg: chart.lagna, color: LAGNA_RED });
    chart.planets.filter((p) => p.sign === r.sign).sort((a, b) => a.deg - b.deg)
      .forEach((p) => rows.push({ label: (compact ? p.short : p.name) + (p.retro ? "ᴿ" : ""), deg: p, color: p.color, p }));
    const top = y + (compact ? 56 : 50), avail = S - (compact ? 60 : 54);
    rows.forEach((rw) => (rw.size = rw.p ? sizeOf(rw.p.id) : 1));
    const lh = Math.min(22 * k, avail / Math.max(rows.reduce((a, rw) => a + rw.size, 0), 1));
    const fs = Math.min(12.5 * k, lh * 0.82);
    const col2 = Math.max(fs * (compact ? 1.75 : 5.9), ...rows.map((rw) => rw.label.length * fs * rw.size * (compact ? 0.74 : 0.62) + fs * 0.3)); // where the degrees start
    let used = 0;
    rows.forEach((rw) => {
      const f = fs * rw.size, h = lh * rw.size, ty = top + used + (h - lh) / 2 + f * 0.4;
      used += h;
      const on = hl && rw.p && hl.grahas.has(rw.p.id);
      if (on) g.append(el("rect", { x: x + 3, y: ty - f * 0.95, width: S - 6, height: f * 1.3, rx: 4, fill: rw.color, opacity: 0.16 }));
      const t = el("text", { x: x + 7, y: ty, "font-size": f, "font-weight": 700, fill: rw.color }, rw.label);
      g.append(t);
      const degTxt = compact ? rw.deg.dms.replace(/\d+″$/, "") : rw.deg.dms;
      g.append(el("text", { x: x + 7 + col2, y: ty, "font-size": fs * 0.92, fill: "#222" }, degTxt));
      if (rw.p && rw.p.dignity_short) {
        const d = el("text", { x: x + S - 6, y: ty, "font-size": fs * 0.85, "font-weight": 700, "text-anchor": "end", fill: DIG_COLOR[rw.p.dignity] }, rw.p.dignity_short);
        d.append(el("title", {}, `${rw.p.dignity} (${rw.p.dignity_en})`));
        g.append(d);
      }
      if (rw.p) {
        const hit = el("rect", { x, y: ty - f, width: S, height: h, fill: "transparent", "data-graha": rw.p.id });
        hit.append(el("title", {}, `${rw.p.name}: ${strengthText(rw.p.id)}`)); g.append(hit);
      }
    });
    svg.append(g);
  }
  // selection outlines and aspect badges on top
  if (hl) {
    for (const sign of hl.focus) {
      const [row, col] = POS[sign], x = col * S, y = row * S;
      const isSource = hl.s.graha !== undefined ? chart.planets[hl.s.graha].sign === sign : sign === hl.s.sign;
      const color = hl.s.graha !== undefined ? chart.planets[hl.s.graha].color : "#2d2a3e";
      svg.append(el("rect", { x: x + 2, y: y + 2, width: S - 4, height: S - 4, fill: "none", stroke: color,
        "stroke-width": isSource ? 5 : 3, "stroke-dasharray": isSource ? "none" : "7 4", "pointer-events": "none" }));
      (hl.marks.get(sign) || []).forEach((m, i) => {
        const bw = Math.max(34, m.label.length * 7.2) * k, bh = 17 * k;
        const bx = x + S - bw - 5, by = y + S - (i + 1) * (bh + 3) - 2;
        svg.append(el("rect", { x: bx, y: by, width: bw, height: bh, rx: bh / 2, fill: m.color, "pointer-events": "none" }));
        svg.append(el("text", { x: bx + bw / 2, y: by + bh * 0.72, "font-size": 11 * k, fill: "#fff", "font-weight": 700, "text-anchor": "middle", "pointer-events": "none" }, m.label));
      });
    }
  }
  // centre panel
  svg.append(el("rect", { x: S, y: S, width: 2 * S, height: 2 * S, fill: "#fff", stroke: "#8b8f99" }));
  const i = chart.input, cx = 2 * S;
  const lines = [
    [(i.name || "Rasi Chakra") + (i.sex === "M" ? " (M)" : i.sex === "F" ? " (F)" : ""), 17, 700], [`${i.date}  ${i.time}`, 13, 400], [i.place, 12, 400],
    [`${i.lat.toFixed(3)}, ${i.lon.toFixed(3)} · UTC${i.tz >= 0 ? "+" : ""}${i.tz}`, 11, 400],
    [`Lagna ${chart.lagna.rasi} ${chart.lagna.dms}`, 13, 700], [`${chart.lagna.nakshatra} pada ${chart.lagna.pada}`, 12, 400],
    [`${i.ayanamsa} ${i.ayanamsa_value.toFixed(4)}°`, 11, 400],
  ];
  lines.forEach(([t, f, w], n) => svg.append(el("text", { x: cx, y: S + (compact ? 52 : 70) + n * (compact ? 35 : 26), "font-size": f * (compact ? 1.5 : 1), "font-weight": w, "text-anchor": "middle", fill: "#333" }, t)));
  svg.append(el("text", { x: cx, y: 3 * S - 14, "font-size": 10.5 * (compact ? 1.45 : 1), "text-anchor": "middle", fill: "#8a86a3" },
    hl ? "Tap the same item again to clear" : "Tap a graha or a rasi to see drishti"));
  host.replaceChildren(svg);
}

function drawPills() {
  const box = $("#pills"); box.innerHTML = "";
  const s = sel();
  chart.planets.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "pill" + (s && s.graha === p.id ? " on" : ""); b.style.color = p.color;
    b.innerHTML = `<span class="dot" style="background:${p.color}"></span>`;
    b.append(document.createTextNode(p.name));
    b.onclick = () => setPinned({ graha: p.id });
    box.append(b);
  });
  if (pinned) {
    const c = document.createElement("button"); c.type = "button"; c.className = "pill clear"; c.textContent = "Clear";
    c.onclick = () => setPinned(null); box.append(c);
  }
}

function drawDetail() {
  const box = $("#detail"), s = sel();
  const L = (sign) => { const r = chart.rasis[sign]; return `${r.name} (H${r.house}, ${r.purushartha})`; };
  if (!s) {
    box.innerHTML = `<h3>Drishti</h3><p class="hint">Tap a graha (or its name in the chakra) to light up the bhavas it aspects.
      Tap a rasi to see how its lord is placed, its nakshatras and which grahas aspect it. On a computer, hovering works too.</p>`;
    return;
  }
  box.innerHTML = "";
  const h = document.createElement("h3"), ul = document.createElement("ul"), p = document.createElement("p");
  const li = (t) => { const x = document.createElement("li"); x.textContent = t; ul.append(x); };
  const lines = []; // [bold label, text] paragraphs between the summary and the drishti list
  if (s.graha !== undefined) {
    const g = chart.planets[s.graha];
    h.textContent = `${g.name}${g.retro ? " (retrograde)" : ""}`; h.style.color = g.color;
    p.textContent = `In ${L(g.sign)} at ${g.dms} · ${g.nakshatra} pada ${g.pada}` + (g.dignity ? ` · ${g.dignity} (${g.dignity_en})` : "") + ` · nakshatra lord ${starLordOf(g)} · ${strengthText(g.id)}`;
    g.aspects.forEach((a) => {
      const r = chart.rasis[a.sign];
      const there = r.grahas.length ? ` — falls on ${r.grahas.join(", ")}` : "";
      li(`${ord(a.offset)} aspect → ${L(a.sign)}, ${r.element}${there}`);
    });
  } else {
    const r = chart.rasis[s.sign];
    h.textContent = `${r.name} · bhava ${r.house}`;
    const inside = [...(r.sign === chart.lagna.sign ? ["Lagna"] : []), ...r.grahas];
    p.textContent = `${r.element} (${ELEM_IN[r.element]}) · ${r.purushartha}` +
      ` · ${inside.length ? "contains " + inside.join(", ") : "no grahas"}`;
    lines.push(["Rasi lord: ", lordText(r)]);
    const co = { 7: 8, 10: 7 }[r.sign];
    if (co !== undefined) lines.push(["Co-lord: ", lordText(r, co)]);
    lines.push([`Nakshatras in ${r.name}: `, nakshatrasIn(r.sign)]);
    if (r.aspected_by.length) r.aspected_by.forEach((a) => li(`${a.name}: ${ord(a.offset)} aspect from ${L(chart.planets[a.id].sign)}`));
    else li("No graha aspects this rasi.");
  }
  box.append(h, p, ...lines.map(([b, t]) => { const q = document.createElement("p"), x = document.createElement("b"); x.textContent = b; q.append(x, t); return q; }));
  if (s.graha === undefined) { const q = document.createElement("p"), b = document.createElement("b"); b.textContent = "Drishti on this rasi:"; q.append(b); box.append(q); }
  box.append(ul);
}
const starLordOf = (p) => nkLord(Math.floor(p.lon / (360 / 27))).name;
// How a lord of rasi r is placed: where, counted from its rasi, dignity, nakshatra, company and strength.
function lordText(r, id = r.lord_id) {
  const g = chart.planets[id], at = chart.rasis[g.sign], n = ((g.sign - r.sign + 12) % 12) + 1;
  const mates = at.grahas.filter((x) => x !== g.name);
  return `${g.name}${g.retro ? " (retrograde)" : ""} is ${n === 1 ? "in this rasi itself" : `in ${at.name} (H${at.house}), the ${ord(n)} from here`}, at ${g.dms}` +
    (g.dignity ? `, ${g.dignity} (${g.dignity_en})` : "") + `; in ${g.nakshatra} pada ${g.pada}, whose lord is ${starLordOf(g)}` +
    (mates.length ? `; with ${mates.join(", ")}` : "") + `; ${strengthText(id)}.`;
}
// The nine padas of a rasi: "Ashwini 1–4, Bharani 1–4, Krittika 1".
function nakshatrasIn(sign) {
  const by = new Map();
  for (let q = sign * 9; q < sign * 9 + 9; q++) { const n = Math.floor(q / 4); by.set(n, [...(by.get(n) || []), (q % 4) + 1]); }
  return [...by].map(([n, a]) => `${NAKSHATRAS[n]} ${a.length > 1 ? `${a[0]}–${a[a.length - 1]}` : a[0]}`).join(", ") + " (padas).";
}

function drawLegend() {
  const L = $("#legend"); L.innerHTML = "";
  const lords = [[0, "Simha"], [1, "Kataka"], [2, "Mesha, Vrischika"], [3, "Mithuna, Kanya"], [4, "Dhanus, Meena"], [5, "Vrishabha, Tula"], [6, "Makara, Kumbha"]];
  lords.forEach(([id, signs]) => L.insertAdjacentHTML("beforeend", `<span title="${signs}"><span class="sw" style="background:${OWNER_FILL[id]}"></span>${chart.planets[id].name}'s rasis</span>`));
  Object.entries(ELEM_ICON).forEach(([t, ic]) => L.insertAdjacentHTML("beforeend", `<span><svg class="ei" viewBox="0 0 24 24" width="15" height="15"><path d="${ic.d}" ${ic.stroke ? `fill="none" stroke="${ic.color}" stroke-width="2.2" stroke-linecap="round"` : `fill="${ic.color}"`}/></svg>${t} (${ELEM_IN[t]})</span>`));
  Object.entries(PK_COLOR).forEach(([t, c]) => L.insertAdjacentHTML("beforeend", `<span><span class="sw" style="background:${c}"></span>${t}</span>`));
  L.insertAdjacentHTML("beforeend", `<span>Uc Uchcha · Ni Neecha · Sw Swakshetra (own) · Mi Mitra · Sh Shatru · ᴿ retrograde · red diagonal = Lagna · H = bhava from Lagna. The larger a graha's name, the stronger it is (Real strength in the Grahas section). Rasis are tinted by their lord; the faint picture is the tattva. Purusharthas run from Mesha: Mesha, Simha, Dhanus Dharma; Vrishabha, Kanya, Makara Artha; Mithuna, Tula, Kumbha Kama; Kataka, Vrischika, Meena Moksha. On phones the purushartha chip shows its first letter and the bhava number (D1 = Dharma, H1).</span>`);
}

// ------------------------------------------------------------------ drishti grid
function drawGrid() {
  const t = $("#agrid"), s = sel();
  const byHouse = [...chart.rasis].sort((a, b) => a.house - b.house);
  t.innerHTML = "";
  const head = document.createElement("thead"), hr = document.createElement("tr");
  hr.innerHTML = `<th class="gh">Graha (bhava)</th>`;
  byHouse.forEach((r) => {
    const th = document.createElement("th");
    th.innerHTML = `H${r.house}<small></small>`; th.querySelector("small").textContent = r.name;
    th.style.borderBottom = `3px solid ${PK_COLOR[r.purushartha]}`;
    th.title = `${r.name} · ${r.purushartha} · ${r.element}`;
    if (s && s.sign === r.sign) th.classList.add("sel");
    th.style.cursor = "pointer"; th.onclick = () => setPinned({ sign: r.sign });
    hr.append(th);
  });
  head.append(hr); t.append(head);
  const body = document.createElement("tbody");
  chart.planets.forEach((p) => {
    const tr = document.createElement("tr");
    if (s && s.graha === p.id) tr.classList.add("sel");
    const th = document.createElement("td"); th.className = "gh";
    const st = chart.real[p.id];
    th.innerHTML = `<b></b> <span class="note"></span><span class="gs"><i><u style="width:${st.score}%;background:${scoreColor(st.score)}"></u></i>${st.score}%</span>`;
    th.title = `${p.name}: ${strengthText(p.id)}`;
    th.querySelector("b").textContent = p.name; th.querySelector("b").style.color = p.color;
    th.querySelector(".note").textContent = `H${p.house}`;
    th.onclick = () => setPinned({ graha: p.id });
    tr.append(th);
    byHouse.forEach((r) => {
      const td = document.createElement("td");
      const a = p.aspects.find((x) => x.sign === r.sign);
      if (r.sign === p.sign) { td.classList.add("own"); td.innerHTML = `<span class="me" style="color:${p.color}">${p.short}</span>`; td.title = `${p.name} sits in H${r.house}`; }
      if (a) { td.innerHTML = `<span class="a" style="background:${p.color};transform:scale(${Math.min(1.25, sizeOf(p.id)).toFixed(2)})">${a.offset}</span>`; td.title = `${p.name}: ${ord(a.offset)} aspect on H${r.house} ${r.name} · ${strengthText(p.id)}`; }
      if (s && s.sign === r.sign) td.classList.add("sel");
      td.onclick = () => setPinned(a || r.sign === p.sign ? { graha: p.id } : { sign: r.sign });
      tr.append(td);
    });
    body.append(tr);
  });
  t.append(body);
  const foot = document.createElement("tfoot"), fr = document.createElement("tr");
  fr.innerHTML = `<td class="gh">Aspects received</td>`;
  byHouse.forEach((r) => { const td = document.createElement("td"); td.textContent = r.aspected_by.length || "–"; fr.append(td); });
  foot.append(fr); t.append(foot);
}

// ------------------------------------------------------------------ graha condition (book rules)
function drawStrength() {
  $("#hlight p").textContent = "After Aditya Guruji (D-048): Shani harms a house by about a third, Shani with Mangal by about half, with Rahu in it as well wholly; benefics keep it alive. The light on houses is for information only. "
    + chart.light.houses.map((h) => `H${h.house}${h.house === 1 ? " (Lagna)" : ""}, ${RASIS[h.sign]}: ${h.label.toLowerCase()}${h.why.length ? ` (${h.why.join(", ")})` : ""}`).join("; ") + ".";
  const t = $("#sgrid"), s = sel(), rows = grahaStrength(chart);
  const real = chart.real;
  drawRings(rows, s, real);
  t.innerHTML = "<thead><tr><th>Graha</th><th>Rasi · degree</th><th>Condition</th><th>Real strength</th><th class='lcol'>Subathuvam</th><th>Why</th><th>K.N. Rao's result</th></tr></thead>";
  const body = document.createElement("tbody");
  rows.forEach((r) => {
    const p = chart.planets.find((x) => x.id === r.id), tr = document.createElement("tr");
    if (s && s.graha === p.id) tr.classList.add("sel");
    tr.onclick = () => setPinned({ graha: p.id });
    const g = td(""); g.innerHTML = "<b></b>"; g.firstChild.textContent = p.name + (p.retro ? " ᴿ" : ""); g.firstChild.style.color = p.color;
    tr.append(g, td(`${p.rasi} ${p.dms}`));
    const rs = real[p.id], realTd = (r) => {
      const c = td("", "score"); if (!rs) return c;
      c.innerHTML = `<div class="bar"><i style="width:${rs.score}%;background:${scoreColor(rs.score)}"></i></div><b></b> <span class="badge"></span><small></small>`;
      c.querySelector("b").textContent = rs.score + "%";
      const bd = c.querySelector(".badge"); bd.textContent = rs.verdict + (rs.severe ? ", severely afflicted" : rs.afflicted ? ", afflicted" : rs.wellDisposed ? ", well disposed" : "");
      Object.assign(bd.style, rs.afflicted ? { background: "#ffe3e3", color: "#a51d1d" } : rs.verdict === "strong" ? { background: "#d3f9d8", color: "#2b8a3e" } : { background: "#f1f3f5", color: "#495057" });
      const cut = r.covered ? r.deductions.filter((d) => d.points).map((d) => `−${d.points} ${d.label}`).join(" · ") || "no deduction" : "";
      const first = document.createElement("small"); c.querySelector("small").before(first);
      first.textContent = r.covered ? `K.N. Rao: 100%, ${cut} = ${rs.start}%` : `Start: ${rs.start}% by dignity`;
      c.querySelector("small:last-of-type").textContent = "Birth chart: " + (rs.adds.map((d) => `${d.points > 0 ? "+" : "−"}${Math.abs(d.points)} ${d.label}`).join(" · ") || "no change");
      if (rs.note) { const n = document.createElement("div"); n.className = "note"; n.textContent = rs.note; c.append(n); }
      return c; };
    // Good or harmful light. A column of its own on wide screens, under the Real strength on phones.
    const lt = chart.light[p.id], lightBox = (cls) => {
      const d = document.createElement("div"); d.className = "light " + cls;
      const b = document.createElement("span"); b.className = "badge"; b.textContent = lt.label; b.style.background = lt.bg; b.style.color = lt.color; d.append(b);
      if (lt.sookshma) { const k = document.createElement("span"); k.className = "badge sk"; k.textContent = "Sookshma valu"; k.title = lt.sookshma; d.append(" ", k); }
      const line = document.createElement("small"); line.textContent = `${rs ? rs.verdict : ""} ${/harmful/i.test(lt.label) === (rs?.verdict === "weak") ? "and" : "but"} ${lt.label.toLowerCase()}`;
      if (rs && !["own", "mixed"].includes(lt.grade)) d.append(line);
      const det = document.createElement("details"), sm = document.createElement("summary"); sm.textContent = "Reasons"; det.append(sm); det.onclick = (e) => e.stopPropagation();
      [["For", lt.help], ["Against", lt.harm]].forEach(([w, l]) => { const q = document.createElement("div"), h = document.createElement("b"); h.textContent = w + ": "; q.append(h, l.map((x) => x.text).join("; ") || "nothing"); det.append(q); });
      if (p.id > 6) { const q = document.createElement("div"); q.textContent = p.id === 7 ? "Rahu is judged by his company." : "Ketu is neutral unless another graha acts on him."; det.append(q); }
      d.append(det); return d; };
    const lightTd = () => { const c = td("", "lcol"); c.append(lightBox("wide")); return c; };
    const realCell = () => { const c = realTd(r); c.append(lightBox("phone")); return c; };
    if (!r.covered) {
      const c = td("Not scored by K.N. Rao", "muted"); tr.append(c, realCell(), lightTd());
      const c2 = td("", "muted"); c2.colSpan = 2; tr.append(c2); body.append(tr); return;
    }
    const C = CONDITIONS[r.key];
    const cond = td(""); cond.innerHTML = '<span class="badge"></span>';
    Object.assign(cond.firstChild.style, { background: C.bg, color: C.color }); cond.firstChild.textContent = C.label;
    const why = td(r.why);
    const book = td(C.result);
    r.notes.forEach((n) => { const d = document.createElement("div"); d.className = "note"; d.textContent = n; book.append(d); });
    tr.append(cond, realCell(), lightTd(), why, book); body.append(tr);
  });
  t.append(body);
  const scored = rows.filter((r) => r.covered);
  const ravg = Math.round(scored.reduce((a, r) => a + real[r.id].score, 0) / scored.length);
  const foot = document.createElement("tfoot"); foot.innerHTML = `<tr><td colspan="3"><b>Average of the 7 grahas</b></td><td class="score"><b>${ravg}%</b></td><td colspan="2"><small>The real strength starts from K.N. Rao's score for the rasi placement and combustion, then adds the rest of the birth chart: the bhava from the Lagna, combustion beyond 3°, the nakshatra lord, the navamsa and vargottama, shadbala, and the subathuvam or papathuvam it receives from the grahas joining or aspecting it (at most 16 points either way). After Aditya Guruji, neecha bhanga grows with the number of ways it is met, parivartana counts as the own rasi, Shukra is hidden only in H3 and H8, malefics are at home in H6, and a pushkara navamsa adds a little, and Rahu and Ketu give first for the grahas joined to them and their rasi lord, the nakshatra lord last; the points are this site's own.</small></td></tr>`;
  t.append(foot);
}

// ------------------------------------------------------------------ shadbala (shadbala.js, PyJHora's shad_bala)
function drawShadbala() {
  const t = $("#bgrid"), b = chart.shadbala, s = sel();
  t.innerHTML = "";
  if (!b) { t.innerHTML = "<tbody><tr><td>Shadbala needs sunrise and sunset, and the Sun does not rise or set on this day at this place.</td></tr></tbody>"; return; }
  const parts = [["Sthana", "sthana", "position: uchcha, saptavargaja, ojayugma, kendradi, drekkana"], ["Dig", "dig", "direction"],
    ["Kaala", "kaala", "time: day or night, paksha, tribhaga, year, month, weekday and hora lords, ayana, yuddha"],
    ["Cheshta", "cheshta", "motion"], ["Naisargika", "naisargika", "natural"], ["Drik", "drik", "aspects"]];
  const head = document.createElement("thead"), hr = document.createElement("tr");
  ["Graha", ...parts.map(([n]) => n), "Total", "Rupas", "Required", "Ratio"].forEach((h, i) => {
    const th = document.createElement("th"); th.textContent = h; if (i >= 1 && i <= 6) th.title = parts[i - 1][2]; hr.append(th); });
  head.append(hr); t.append(head);
  const body = document.createElement("tbody"), best = Math.max(...b.ratio);
  b.grahas.forEach((g) => {
    const p = chart.planets[g.id], tr = document.createElement("tr");
    if (s && s.graha === p.id) tr.classList.add("sel");
    tr.onclick = () => setPinned({ graha: p.id });
    const n = td(""); n.innerHTML = "<b></b>"; n.firstChild.textContent = BALA_NAMES[g.id] + (p.retro ? " ᴿ" : ""); n.firstChild.style.color = p.color;
    tr.append(n, ...parts.map(([, k]) => td(g[k].toFixed(2))), td(g.total.toFixed(2)), td(g.rupas.toFixed(2)), td(String(g.required)));
    const r = td("", "score"), col = g.ratio >= 1.2 ? "#2b8a3e" : g.ratio >= 1 ? "#d69e00" : "#c92a2a";
    r.innerHTML = `<div class="bar"><i style="width:${Math.min(100, (g.ratio / Math.max(1.5, best)) * 100)}%;background:${col}"></i></div><b></b><small></small>`;
    r.querySelector("b").textContent = g.ratio.toFixed(2);
    r.querySelector("small").textContent = g.ratio >= 1 ? (g.ratio === best ? "above the required; the strongest" : "above the required") : "below the required";
    tr.append(r); body.append(tr);
  });
  t.append(body);
}

// ------------------------------------------------------------------ navamsa (D9) and nakshatra-pada chakras
const NK_SHORT = ["Ashw", "Bhar", "Krit", "Rohi", "Mrig", "Ardr", "Puna", "Push", "Ashl", "Magh", "PPha", "UPha", "Hast", "Chit",
  "Swat", "Vish", "Anur", "Jyes", "Mool", "PAsh", "UAsh", "Shra", "Dhan", "Shat", "PBha", "UBha", "Reva"];
// Bodies placed in a chakra: Lagna first, then the 9 grahas.
const bodies = () => [{ id: "L", name: "Lagna", short: "Lg", color: LAGNA_RED, lon: chart.lagna.lon, sign: chart.lagna.sign, retro: false },
  ...chart.planets];
function chakraFrame(svg, S, signLabel) {
  for (let sign = 0; sign < 12; sign++) {
    const [row, col] = POS[sign], x = col * S, y = row * S;
    const g = el("g", {});
    g.append(el("rect", { x, y, width: S, height: S, fill: rasiFill(sign), stroke: "#8b8f99" }));
    g.append(elemIcon(chart.rasis[sign].element, x + S / 2, y + S * 0.6, S * 0.5, 0.2));
    if (signLabel) g.append(el("text", { x: x + 6, y: y + 18, "font-size": 15, "font-weight": 700, fill: "#333" }, signLabel(sign)));
    svg.append(g);
  }
  svg.append(el("rect", { x: S, y: S, width: 2 * S, height: 2 * S, fill: "#fff", stroke: "#8b8f99" }));
}
// A divisional chart (vargas.js: PyJHora's default method for each). Vg (vargottama) is shown in the Navamsa.
function drawD9(n = vargaNow, host = $("#d9")) {
  if (chartStyle === "N") return drawD9North(n, host);
  const s = sel(), S = 170, W = S * 4, [, vname] = VARGAS.find(([k]) => k === n);
  const vs = (b) => vargaSign(n, b.sign, b.lon % 30);
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": `D${n} ${vname} chart` });
  chakraFrame(svg, S, (sign) => RASIS[sign]);
  const d9Lagna = vs(bodies()[0]);
  const vargottama = [];
  for (let sign = 0; sign < 12; sign++) {
    const [row, col] = POS[sign], x = col * S, y = row * S;
    if (sign === d9Lagna) svg.append(el("line", { x1: x + S - 40, y1: y, x2: x + S, y2: y + 40, stroke: LAGNA_RED, "stroke-width": 2.5 }));
    const here = bodies().filter((b) => vs(b) === sign);
    const lh = Math.min(30, (S - 36) / Math.max(here.length, 1)), fs = Math.min(20, lh * 0.78);
    here.forEach((b, i) => {
      const ty = y + 34 + i * lh + fs * 0.9, varg = n === 9 && b.sign === sign;
      if (varg) vargottama.push(b.name);
      const on = s && s.graha === b.id;
      const g = el("g", b.id === "L" ? {} : { "data-graha": b.id, class: "hit" });
      g.append(el("rect", { x: x + 3, y: ty - fs, width: S - 6, height: fs * 1.3, rx: 4, fill: on ? b.color : "transparent", opacity: on ? 0.18 : 1 }));
      g.append(el("text", { x: x + 8, y: ty, "font-size": fs, "font-weight": 700, fill: b.color }, b.name + (b.retro ? "ᴿ" : "")));
      if (varg) {
        const v = el("text", { x: x + S - 8, y: ty, "font-size": fs * 0.8, "font-weight": 700, "text-anchor": "end", fill: "#1b6b2d" }, "Vg");
        v.append(el("title", {}, "Vargottama: same rasi in the rasi chart and the navamsa"));
        g.append(v);
      }
      svg.append(g);
    });
  }
  // Centre: the chart's name and Lagna (what it is read for is shown above the chart and in the saved page).
  const lines = [[`D${n} ${vname}`, 24, 700], [`Lagna in ${RASIS[d9Lagna]}`, 17, 600]];
  if (n === 9) lines.push(["Vargottama (Vg):", 15, 600], [vargottama.length ? vargottama.join(", ") : "none", 15, 400]);
  const top = S + (2 * S - lines.length * 34) / 2 + 24;
  lines.forEach(([t, f, w], i) => svg.append(el("text", { x: 2 * S, y: top + i * 34, "font-size": f, "font-weight": w, "text-anchor": "middle", fill: "#333" }, t)));
  host.replaceChildren(svg);
}
// On phones a tab row scrolls sideways: bring the chosen tab into view (without moving the page).
function centreTab(bar) {
  const on = bar.querySelector(".on");
  if (on && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
}
$("#vtabs").closest("details").addEventListener("toggle", () => centreTab($("#vtabs")));
// Tabs for the divisional charts: one chart at a time on screen.
function drawVargaTabs() {
  const bar = $("#vtabs"); bar.replaceChildren();
  VARGAS.forEach(([n, name, about]) => {
    const b = document.createElement("button"); b.type = "button"; b.textContent = "D" + n; b.title = `${name}: ${about}`;
    b.setAttribute("role", "tab"); b.setAttribute("aria-selected", !padasOn && n === vargaNow);
    b.classList.toggle("on", !padasOn && n === vargaNow);
    b.onclick = () => { vargaNow = n; padasOn = false; drawVargaTabs(); drawD9(); };
    bar.append(b);
  });
  const pb = document.createElement("button"); pb.type = "button"; pb.className = "detail-only" + (padasOn ? " on" : ""); pb.textContent = "Nakshatra padas";
  pb.setAttribute("role", "tab"); pb.setAttribute("aria-selected", padasOn);
  pb.onclick = () => { padasOn = true; drawVargaTabs(); };
  bar.append(pb);
  [...$("#vpanels").children].forEach((p) => p.classList.toggle("on", p.dataset.name === (padasOn ? "vpadas" : "vcharts")));
  centreTab(bar);
  const [, name, about] = VARGAS.find(([k]) => k === vargaNow);
  $("#vname").textContent = `D${vargaNow} ${name}: read for ${about}. It works on the ${PLANE(vargaNow)} plane — ${PLANE_ABOUT[PLANE(vargaNow)]}. (P.V.R. Narasimha Rao, §6.3–6.4)`;
}
// Every divisional chart, one after another, for the saved page and the printout.
function allVargas() {
  const f = document.createDocumentFragment();
  VARGAS.forEach(([n, name, about]) => {
    const h = document.createElement("h3"); h.className = "thead vhead"; h.textContent = `D${n} ${name} — ${about}`;
    const d = document.createElement("div"); d.className = "vchart"; drawD9(n, d);
    f.append(h, d);
  });
  return f;
}
// Vimsottari lord of each nakshatra: Ketu, Shukra, Surya, Chandra, Mangal, Rahu, Guru, Shani, Budha, repeating.
const NK_LORD = [8, 5, 0, 1, 2, 7, 4, 6, 3];
const nkLord = (nk) => PLANETS[NK_LORD[nk % 9]];
// Rasi chakra drawn as padas: each rasi holds 9 padas (2¼ nakshatras), shown as a 3×3 grid read
// left to right, top to bottom; every body sits in the pada it occupies.
function drawPadas() {
  const host = $("#padas"), s = sel(), S = 210, W = S * 4, cell = (S - 26) / 3;
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": "Nakshatra pada chakra" });
  chakraFrame(svg, S, (sign) => RASIS[sign]);
  const all = bodies();
  for (let sign = 0; sign < 12; sign++) {
    const [row, col] = POS[sign], x = col * S, y = row * S;
    if (sign === chart.lagna.sign) svg.append(el("line", { x1: x + S - 34, y1: y, x2: x + S, y2: y + 34, stroke: LAGNA_RED, "stroke-width": 2.5 }));
    for (let i = 0; i < 9; i++) {
      const gp = sign * 9 + i, nk = Math.floor(gp / 4), pada = (gp % 4) + 1;
      const cx = x + 4 + (i % 3) * (cell + 1), cy = y + 24 + Math.floor(i / 3) * (cell + 1);
      const here = all.filter((b) => Math.floor(b.lon / (10 / 3)) === gp);
      svg.append(el("rect", { x: cx, y: cy, width: cell, height: cell, rx: 3, fill: nk % 2 ? "#ffffffc0" : "#ffffff70", stroke: here.length ? "#5c5873" : "#00000018" }));
      const lab = el("text", { x: cx + 3, y: cy + 12, "font-size": 10.5, fill: "#55516a" }, `${NK_SHORT[nk]} ${pada}`);
      lab.append(el("title", {}, `${NAKSHATRAS[nk]} pada ${pada} · lord ${nkLord(nk).name} · navamsa ${RASIS[gp % 12]}`));
      svg.append(lab);
      here.forEach((b, j) => {
        const on = s && s.graha === b.id, bx = cx + 5 + (j % 2) * (cell / 2 - 2), by = cy + 30 + Math.floor(j / 2) * 17;
        const g = el("g", b.id === "L" ? {} : { "data-graha": b.id, class: "hit" });
        if (on) g.append(el("rect", { x: bx - 3, y: by - 13, width: cell / 2 - 2, height: 17, rx: 4, fill: b.color, opacity: 0.2 }));
        g.append(el("text", { x: bx, y: by, "font-size": 14, "font-weight": 700, fill: b.color }, b.short + (b.retro ? "ᴿ" : "")));
        g.append(el("title", {}, `${b.name}: ${NAKSHATRAS[nk]} pada ${pada} (${RASIS[sign]})`));
        svg.append(g);
      });
    }
  }
  // centre: each body's nakshatra and pada
  const cx = 2 * S;
  svg.append(el("text", { x: cx, y: S + 30, "font-size": 18, "font-weight": 700, "text-anchor": "middle", fill: "#333" }, "Nakshatra padas"));
  const cG = S + 16, cN = S + 128, cP = S + 300, cL = 3 * S - 16; // columns: graha, nakshatra, pada, lord
  [["Graha", cG, "start"], ["Nakshatra", cN, "start"], ["Pada", cP, "middle"], ["Lord", cL, "end"]].forEach(([t, x, a]) =>
    svg.append(el("text", { x, y: S + 56, "font-size": 12, "font-weight": 700, "text-anchor": a, fill: "#8a86a3" }, t)));
  svg.append(el("line", { x1: S + 12, y1: S + 62, x2: 3 * S - 12, y2: S + 62, stroke: "#e4e1d8" }));
  all.forEach((b, n) => {
    const gp = Math.floor(b.lon / (10 / 3)), nk = Math.floor(gp / 4), on = s && s.graha === b.id, lord = nkLord(nk);
    const g = el("g", b.id === "L" ? {} : { "data-graha": b.id, class: "hit" });
    const ty = S + 84 + n * 31;
    if (on) g.append(el("rect", { x: S + 10, y: ty - 19, width: 2 * S - 20, height: 26, rx: 5, fill: b.color, opacity: 0.16 }));
    g.append(el("text", { x: cG, y: ty, "font-size": 14.5, "font-weight": 700, fill: b.color }, b.name + (b.retro ? "ᴿ" : "")));
    g.append(el("text", { x: cN, y: ty, "font-size": 14.5, fill: "#333" }, NAKSHATRAS[nk]));
    g.append(el("text", { x: cP, y: ty, "font-size": 14.5, "text-anchor": "middle", fill: "#333" }, String((gp % 4) + 1)));
    g.append(el("text", { x: cL, y: ty, "font-size": 14.5, "font-weight": 600, "text-anchor": "end", fill: lord.color }, lord.name));
    g.append(el("title", {}, `${b.name}: ${NAKSHATRAS[nk]} pada ${(gp % 4) + 1}, nakshatra lord ${lord.name}`));
    svg.append(g);
  });
  host.replaceChildren(svg);
}

// ------------------------------------------------------------------ strength rings & drishti wheel
const scoreColor = (v) => (v >= 70 ? "#2b8a3e" : v >= 45 ? "#d69e00" : "#c92a2a");
// One ring per graha: the filled arc is its score out of 100%.
function drawRings(rows, s, real = {}) {
  const box = $("#srings"); box.innerHTML = "";
  const R = 34, C = 2 * Math.PI * R;
  rows.filter((r) => r.covered).forEach((r) => {
    const p = chart.planets.find((x) => x.id === r.id), Cn = CONDITIONS[r.key];
    r = { ...r, score: real[r.id]?.score ?? r.score };
    const b = document.createElement("button");
    b.type = "button"; b.className = "ring" + (s && s.graha === p.id ? " on" : "");
    b.title = `${p.name}: real strength ${r.score}% · ${Cn.label}. ${r.why}` + (r.deductions.length > 1 ? ` · ${r.deductions.slice(1).map((d) => `−${d.points} ${d.label}`).join(", ")}` : "");
    const svg = el("svg", { viewBox: "0 0 84 84", width: 84, height: 84, role: "img", "aria-label": `${p.name} ${r.score} percent` });
    svg.append(el("circle", { cx: 42, cy: 42, r: R, fill: "none", stroke: "#eeebe3", "stroke-width": 8 }));
    if (r.score > 0) svg.append(el("circle", { cx: 42, cy: 42, r: R, fill: "none", stroke: scoreColor(r.score), "stroke-width": 8,
      "stroke-linecap": "round", "stroke-dasharray": `${(C * r.score) / 100} ${C}`, transform: "rotate(-90 42 42)" }));
    svg.append(el("text", { x: 42, y: 47, "text-anchor": "middle", "font-size": 17, "font-weight": 700, fill: "#2a2733" }, `${r.score}%`));
    const name = document.createElement("div"); name.className = "rn";
    name.innerHTML = "<i></i><span></span>"; name.firstChild.style.background = p.color; name.lastChild.textContent = p.name + (p.retro ? " ᴿ" : "");
    const cond = document.createElement("div"); cond.className = "rc"; cond.textContent = Cn.label;
    b.append(svg, name, cond);
    b.onclick = () => setPinned({ graha: p.id });
    box.append(b);
  });
}

// Circular drishti wheel: 12 bhavas round the edge (H1 at the top, clockwise); each graha sits in its
// bhava with a ring showing its strength; a curve runs from it to every bhava it aspects, thicker for
// a stronger graha.
// Places for n markers inside one bhava's 30° slice: rows from the rim inward, each marker wholly inside the slice, so
// markers never overlap, within a bhava or across two. The markers shrink only when they do not all fit.
// Returns [{ r, off (degrees from the middle of the bhava), m (marker size, 1 = full) }].
function wheelSpots(n, half = 15) { // half: half the bhava's width in degrees
  if (n === 1) return [{ r: 138, off: 0, m: 1 }];
  const deg = 180 / Math.PI;
  for (const m of [1, 0.78, 0.62, 0.5]) {
    const R = 19 * m, out = []; // 19: the marker with its strength ring
    for (let r = 167 - R; r > 50 && R / r < Math.sin(half / deg) && out.length < n; r -= 2 * R + 1 + 9 * m) { // + 9m: room for the lordship label
      const own = Math.asin(R / r) * deg, room0 = half - own, room = 1 + Math.floor((2 * room0) / (2 * own * 1.01));
      const k = Math.min(room, n - out.length);
      for (let i = 0; i < k; i++) out.push({ r, off: k > 1 ? -room0 + (2 * room0 * i) / (k - 1) : 0, m });
    }
    if (out.length === n || m === 0.5) return out;
  }
}
function drawWheel() {
  const host = $("#wheel"), s = sel(), strength = chart.real; // the Real strength of the Graha condition panel, Rahu and Ketu included
  const W = 460, c = W / 2, R0 = 172, R1 = 218, RT = 168;
  // A bhava holding three or more grahas is widened (each graha past two adds 40% of a plain bhava) and the others
  // narrowed to make room, so its grahas keep their full size; with no crowded bhava every bhava is 30°.
  const cnt = Array(13).fill(0); chart.planets.forEach((p) => cnt[p.house]++);
  const wt = (h) => 1 + 0.4 * Math.max(0, cnt[h] - 2), tot = Array.from({ length: 12 }, (_, i) => wt(i + 1)).reduce((a, b) => a + b, 0);
  const span = [0], mid = [0];
  for (let h = 1; h <= 12; h++) { span[h] = (360 * wt(h)) / tot; mid[h] = h === 1 ? -90 : mid[h - 1] + (span[h - 1] + span[h]) / 2; }
  const rad = (h, off = 0) => ((mid[h] + off) * Math.PI) / 180;
  const pt = (r, a) => [c + r * Math.cos(a), c + r * Math.sin(a)];
  const svg = el("svg", { viewBox: `0 0 ${W} ${W}`, role: "img", "aria-label": "Drishti wheel" });
  const byHouse = {}; chart.rasis.forEach((r) => (byHouse[r.house] = r));
  const lordOfH = (id) => (SIGN_OWNERS[id] || []).map((sg) => ((sg - chart.lagna.sign + 12) % 12) + 1).sort((a, b) => a - b); // bhavas the graha rules
  const lordText = (id) => { const hs = lordOfH(id); return hs.length ? `lord of ${hs.map((h) => "H" + h).join(" and ")}` : "rules no bhava"; };
  // Which grahas / bhavas the selection lights up.
  let litG = null, litH = null;
  if (s && s.graha !== undefined) { const p = chart.planets.find((x) => x.id === s.graha); litG = new Set([p.id]); litH = new Set([p.house, ...p.aspects.map((a) => a.house)]); }
  if (s && s.sign !== undefined) { const r = chart.rasis[s.sign]; litH = new Set([r.house]); litG = new Set([...r.aspected_by.map((a) => a.id), ...chart.planets.filter((p) => p.sign === s.sign).map((p) => p.id)]); }
  // Bhava ring
  for (let h = 1; h <= 12; h++) {
    const r = byHouse[h], a0 = rad(h, -span[h] / 2), a1 = rad(h, span[h] / 2);
    const [x0, y0] = pt(R1, a0), [x1, y1] = pt(R1, a1), [x2, y2] = pt(R0, a1), [x3, y3] = pt(R0, a0);
    const g = el("g", { "data-sign": r.sign, class: "hit", opacity: litH && !litH.has(h) ? 0.4 : 1 });
    g.append(el("path", { d: `M${x0},${y0} A${R1},${R1} 0 0 1 ${x1},${y1} L${x2},${y2} A${R0},${R0} 0 0 0 ${x3},${y3} Z`,
      fill: rasiFill(r.sign), stroke: litH && litH.has(h) && s.sign === r.sign ? "#2a2733" : "#fff", "stroke-width": litH && s.sign === r.sign ? 2.5 : 1.5 }));
    const [lx, ly] = pt((R0 + R1) / 2, rad(h));
    g.append(el("text", { x: lx, y: ly - 3, "text-anchor": "middle", "font-size": 13, "font-weight": 700, fill: PK_COLOR[r.purushartha] }, `H${h}`));
    g.append(el("text", { x: lx, y: ly + 10, "text-anchor": "middle", "font-size": 10, fill: "#55516a" }, r.name));
    svg.append(g);
  }
  svg.append(el("circle", { cx: c, cy: c, r: R0 - 1, fill: "#fff", stroke: "#eeebe3" }));
  // Graha positions inside their bhava, spread if several share it.
  const pos = {};
  for (let h = 1; h <= 12; h++) {
    const here = chart.planets.filter((p) => p.house === h), n = here.length;
    const spots = wheelSpots(n, span[h] / 2);
    here.forEach((p, i) => { const q = spots[i]; pos[p.id] = { a: rad(h, q.off), r: q.r, xy: pt(q.r, rad(h, q.off)), m: q.m }; });
  }
  // Aspect curves (drawn under the markers).
  const curves = el("g", { fill: "none" });
  chart.planets.forEach((p, gi) => {
    const st = strength[p.id], w = 1.2 + (3.3 * st.score) / 100;
    const on = !litG || litG.has(p.id);
    p.aspects.forEach((a) => {
      if (s && s.sign !== undefined && on && a.sign !== s.sign) return; // rasi selected: only curves into it
      const [x0, y0] = pos[p.id].xy, [x1, y1] = pt(RT, rad(a.house, (gi - 4) * 2.2));
      const [qx, qy] = [c + (x0 + x1 - 2 * c) * 0.18, c + (y0 + y1 - 2 * c) * 0.18];
      const path = el("path", { d: `M${x0},${y0} Q${qx},${qy} ${x1},${y1}`, stroke: p.color, "stroke-width": w,
        "stroke-linecap": "round", opacity: on ? (litG ? 0.9 : 0.5) : 0.06 });
      path.append(el("title", {}, `${p.name} → ${ord(a.offset)} aspect on H${a.house} ${byHouse[a.house].name} · ${strengthText(p.id)}`));
      curves.append(path);
      curves.append(el("circle", { cx: x1, cy: y1, r: on && litG ? 3.5 : 2.5, fill: p.color, opacity: on ? 0.95 : 0.1 }));
    });
  });
  svg.append(curves);
  // Graha markers with a strength ring.
  chart.planets.forEach((p) => {
    const { xy: [x, y], m } = pos[p.id], st = strength[p.id], on = !litG || litG.has(p.id);
    const g = el("g", { "data-graha": p.id, class: "hit", opacity: on ? 1 : 0.3 });
    g.append(el("circle", { cx: x, cy: y, r: 17 * m, fill: "#fff", stroke: "#eeebe3", "stroke-width": 4 * m }));
    if (st.score > 0) {
      const C = 2 * Math.PI * 17 * m;
      g.append(el("circle", { cx: x, cy: y, r: 17 * m, fill: "none", stroke: scoreColor(st.score), "stroke-width": 4 * m,
        "stroke-dasharray": `${(C * st.score) / 100} ${C}`, transform: `rotate(-90 ${x} ${y})` }));
    }
    g.append(el("circle", { cx: x, cy: y, r: 12.5 * m, fill: p.color }));
    g.append(el("text", { x, y: y + 4 * m, "text-anchor": "middle", "font-size": 10.5 * m, "font-weight": 700, fill: "#fff" }, p.short));
    g.append(el("title", {}, `${p.name} in H${p.house} ${p.rasi}${p.dignity_en ? `, ${p.dignity_en}` : ""}, ${lordText(p.id)} · ${strengthText(p.id)}`));
    svg.append(g);
  });
  // The bhavas each graha rules, just inside its marker towards the centre, drawn above all markers with a white halo
  // so they stay readable in a crowded bhava; in the graha's colour, so it is clear whose label it is in a crowded bhava.
  chart.planets.forEach((p) => {
    const hs = lordOfH(p.id); if (!hs.length) return;
    const { m, r, a } = pos[p.id], f = Math.max(7.5, 9 * m), [lx, ly] = pt(r - 17 * m - f * 0.75, a), on = !litG || litG.has(p.id);
    const t = el("text", { x: lx, y: ly + f * 0.35, "text-anchor": "middle", "font-size": f, "font-weight": 700, fill: p.color, opacity: on ? 1 : 0.3,
      stroke: "#fff", "stroke-width": 2.5, "paint-order": "stroke", "stroke-linejoin": "round", "pointer-events": "none" });
    t.textContent = hs.map((h) => "L" + h).join("·");
    svg.append(t);
  });
  // Centre text
  const lines = [];
  if (s && s.graha !== undefined) {
    const p = chart.planets.find((x) => x.id === s.graha), st = strength[p.id];
    lines.push([p.name, 17, 700, p.color], [`Strength ${st.score}% (${st.verdict})`, 12.5, 600, scoreColor(st.score)],
      [`In H${p.house} ${p.rasi}`, 11.5, 400, "#55516a"], [lordText(p.id)[0].toUpperCase() + lordText(p.id).slice(1), 11.5, 400, "#55516a"], ["Sees " + p.aspects.map((a) => `H${a.house}`).join(", "), 11.5, 400, "#55516a"]);
  } else if (s && s.sign !== undefined) {
    const r = chart.rasis[s.sign];
    lines.push([`H${r.house} ${r.name}`, 16, 700, "#2a2733"], [r.aspected_by.length ? "Seen by " + r.aspected_by.map((a) => a.name).join(", ") : "No graha aspects it", 11.5, 400, "#55516a"],
      [r.grahas.length ? "Holds " + r.grahas.join(", ") : "No graha in it", 11.5, 400, "#55516a"]);
  } else lines.push(["Drishti wheel", 15, 700, "#2a2733"], ["Tap a graha or a bhava", 11.5, 400, "#55516a"]);
  lines.forEach(([t, f, w, col], i) => svg.append(el("text", { x: c, y: c - (lines.length - 1) * 9 + i * 19, "text-anchor": "middle", "font-size": f, "font-weight": w, fill: col }, t)));
  host.innerHTML = ""; host.append(svg);
}

// ------------------------------------------------------------------ tables
const td = (text, cls) => { const c = document.createElement("td"); if (cls) c.className = cls; c.textContent = text; return c; };
function drawTables() {
  const pt = $("#ptable");
  pt.innerHTML = "<tr><th>Graha</th><th>Rasi</th><th>Degree in rasi</th><th>Nakshatra · pada</th><th>Bhava</th><th>Chara karaka</th><th>Dignity</th><th>Mood</th><th>Aspects (bhava)</th><th>Cabinet</th><th>Sex</th><th>Tattva</th><th>Deity</th><th>Taste</th></tr>";
  const lag = document.createElement("tr");
  lag.append(td("Lagna", "pk"), td(chart.lagna.rasi), td(chart.lagna.dms), td(`${chart.lagna.nakshatra} · ${chart.lagna.pada}`), td("1"), td(""), td(""), td(""), td(""), td(""), td(""), td(""), td(""), td(""));
  lag.firstChild.style.color = LAGNA_RED; pt.append(lag);
  const ck = karakasByGraha(chart.chara);
  chart.planets.forEach((p) => {
    const tr = document.createElement("tr");
    const n = td(p.name + (p.retro ? " (R)" : ""), "pk"); n.style.color = p.color;
    const dg = document.createElement("td");
    if (p.dignity) {
      dg.innerHTML = `<span class="badge b-${p.dignity}"></span> <span class="note"></span>`;
      dg.firstChild.textContent = p.dignity;
      dg.lastChild.textContent = p.dignity_en + (p.moolatrikona_sign ? " · moolatrikona sign" : "");
    }
    const md = moods(p, engine.tables.strength_codes).map((k) => MOOD[k]).join("; ");
    tr.append(n, td(p.rasi), td(p.dms), td(`${p.nakshatra} · ${p.pada}`), td(String(p.house)), td((ck[p.id] || []).join(", ") || "—"), dg, td(md),
      td(p.aspects.map((a) => `${ord(a.offset)} → H${a.house} ${RASIS[a.sign]}`).join(", ")),
      td(GRAHA_PVR[p.id].cabinet), td(GRAHA_PVR[p.id].sex), td(GRAHA_PVR[p.id].tattva), td(GRAHA_PVR[p.id].deity), td(GRAHA_PVR[p.id].taste));
    pt.append(tr);
  });
  // Compound relationships (natural + temporary), ch. 3 Table 8.
  const R = relations(chart.planets.map((p) => p.sign), engine.tables.planet_relations), rt = $("#rtable");
  const head = document.createElement("tr"); head.append(td("Graha → towards", "pk"));
  chart.planets.forEach((p) => { const h = document.createElement("th"); h.textContent = p.name; head.append(h); });
  rt.replaceChildren(head);
  chart.planets.forEach((p, i) => {
    const tr = document.createElement("tr"), n = td(p.name, "pk"); n.style.color = p.color; tr.append(n);
    chart.planets.forEach((_, j) => {
      const c = R.comp[i][j];
      tr.append(c === null ? td("—") : td(COMPOUND[c].split(" ")[0], "rel r" + c));
      if (c !== null) tr.lastChild.title = `${p.name} sees ${chart.planets[j].name} as ${COMPOUND[c]} (${R.temp[i][j] ? "temporary friend" : "temporary enemy"})`;
    });
    rt.append(tr);
  });
  const ht = $("#htable");
  ht.innerHTML = "<tr><th>Bhava</th><th>Rasi</th><th>Tattva</th><th>Purushartha</th><th>Guna</th><th>Direction</th><th>Rasi lord</th><th>Grahas in bhava</th><th>Aspected by</th></tr>";
  [...chart.rasis].sort((a, b) => a.house - b.house).forEach((r) => {
    const tr = document.createElement("tr");
    const inH = [...(r.sign === chart.lagna.sign ? ["Lagna"] : []), ...r.grahas];
    tr.append(td(String(r.house)), td(r.name), td(`${r.element} (${ELEM_IN[r.element]})`), td(r.purushartha, "pk pk-" + r.purushartha),
      td(GUNA[RASI_GUNA[r.sign]].adj), td(RASI_DIRECTION(r.sign)), td(r.lord), td(inH.join(", ")), td(r.aspected_by.map((a) => `${a.name} (${ord(a.offset)})`).join(", ")));
    ht.append(tr);
  });
}

// ------------------------------------------------------------------ predictions
function drawPredictions() {
  const pr = chart.predictions, cur = chart.dasha.current;
  const now = $("#current"); now.innerHTML = "";
  if (cur) {
    const d = document.createElement("div"); d.className = "now";
    d.textContent = `Running now: ${cur.maha} mahadasa (until ${cur.maha_end})` + (cur.bhukti ? ` · ${cur.bhukti} bhukti (until ${cur.bhukti_end})` : "");
    now.append(d);
  }
  const sex = chart.input.sex || "";
  const adj = (t) => genderize(t, sex).text;
  const section = (items) => {
    const f = document.createDocumentFragment();
    items.forEach((it) => { const h = document.createElement("h4"); h.textContent = it.heading; const p = document.createElement("p"); p.textContent = adj(it.text); f.append(h, p); });
    return f;
  };
  const caution = () => {
    const f = document.createDocumentFragment();
    const p = document.createElement("p"); p.className = "note"; p.textContent = pr.caution; f.append(p);
    const g = document.createElement("p"); g.className = "note sexnote";
    g.textContent = sex === "M" ? "Readings for a male chart: sentences meant only for a female are hidden, and “wife or husband” reads “wife”."
      : sex === "F" ? "Readings for a female chart: sentences meant only for a male are hidden, and wife/husband, he/she and man/woman are adjusted, as the original texts are written for a male."
      : "Sex not specified: readings are shown as written (mostly worded for a male). Choose Male or Female above to adjust them.";
    f.append(g); return f;
  };
  // "By topic": every natal reading sentence regrouped under the topic it talks about.
  const topicView = () => {
    const items = [...looksItems(chart, { vargaSign, groupLeader }), ...natalItems(chart, engine.tables), ...topicItems(chart.yogaReadings, chart.combustRetro), ...vargaTopicItems(chart.areas), ...pvrItems(chart), ...karakaItems(chart.chara, chart.sthira), ...(chart.arudhas || (chart.arudhas = arudhaReadings(chart, engine.tables))).items, ...(chart.argalas || (chart.argalas = argalaReadings(chart, engine.tables))).items, ...rajaTopicItems(chart), ...ashtakavargaItems(chart.av, chart.avAreas, RASIS), ...functionalItems(chart.faRead, chart.relatives, chart.areaBaadhakas), ...chart.avasthas.items, ...(chart.dasas ? longevityItems(chart.dasas.lv) : [])];
    const f = document.createDocumentFragment(), groups = byTopic(items, adj);
    const V = topicVerdicts(chart, engine.tables); // one weighed verdict, and remedies, per topic
    const intro = document.createElement("p"); intro.className = "note";
    intro.textContent = "The Janma rasi, Grahas in bhavas and Bhava lords readings, the yogas and doshas found in the chart, the readings for combust and retrograde grahas, and the summaries from the divisional charts, regrouped sentence by sentence; pick a topic from the tabs. Appearance gathers what the texts say about looks and build; Personality gathers character traits (temperament, habits, virtues and faults). A sentence goes under every topic it mentions (by keywords such as “brother”, “vehicle”, “abroad”); one with no such word goes under the topic of the bhava or yoga it came from. The small grey label says which reading it came from. Dasa readings stay in their own tab, as they describe periods." + (chart.judged ? ` The sentences of the form “If the 7th lord is weak, …” in the Grahas in bhavas and Bhava lords readings are checked against this chart: when the condition holds, the sentence is given as a conclusion with its reasons in brackets; when it does not, it is left out (${chart.dropped} left out here). Conditions the birth chart alone cannot settle (a dasa running, marriage, other combinations) stay as written. A graha is judged by its dignity, its bhava (kendras and trikonas strengthen, dusthanas weaken), its nakshatra lord, the navamsa, combustion, a provisional sthana bala (uchcha, kendradi and ojayugma bala) and the benefics and malefics joining or aspecting it; following PVR Narasimha Rao, a weak lord of the 6th, 8th or 12th is good and a strong one brings trouble.` : "");
    // One topic at a time, chosen from a row of tabs; the download and the printout show every topic.
    const nav = document.createElement("div"); nav.className = "tabs topictabs no-export"; nav.setAttribute("role", "tablist");
    const panels = document.createElement("div"); panels.className = "tpanels";
    f.append(nav, panels);
    // Each area of life read from the divisional charts goes under its topic (Property under Housing); Spiritual life has a tab of its own.
    const areaOf = new Map(chart.areas.map((x) => [x.topic === "Other" ? x.name : x.topic, x]));
    const shown = [...TOPIC_NAMES.filter((name) => name !== "Other"), ...[...areaOf.keys()].filter((n) => !TOPIC_NAMES.includes(n)), "Other"]
      .filter((name) => groups.get(name)?.length || areaOf.has(name));
    if (!["Overall", "Timeline", ...(chart.dasas ? ["Longevity"] : [])].includes(topicNow) && !shown.includes(topicNow)) topicNow = "Overall";
    // The Overall tab: every topic's verdict alone (label and graded score), without the analysis behind it.
    const tabFor = new Map();
    const overall = document.createElement("div"); overall.className = "tpanel overall"; overall.setAttribute("role", "tabpanel");
    const oh = document.createElement("h3"); oh.className = "thead"; oh.textContent = "Overall";
    const on = document.createElement("p"); on.className = "note"; on.textContent = "The verdict for each topic, graded against the reference charts (0 is an ordinary chart). Pick a topic's tab, or its name here, for the readings behind it.";
    overall.append(oh, on);
    shown.forEach((name) => {
      const v = V.get(name); if (!v) return;
      const p = document.createElement("p"); p.className = "verdict v-" + v.band;
      const a = document.createElement("a"); a.href = "#"; a.textContent = name; a.onclick = (ev) => { ev.preventDefault(); tabFor.get(name)?.click(); };
      const b0 = document.createElement("b"); b0.textContent = v.label;
      p.append(a, ": ", b0, " " + v.head);
      if (v.level) { const t = document.createElement("span"); t.className = "flag flag-" + v.level; t.textContent = v.level; p.append(" ", t); }
      overall.append(p);
    });
    panels.append(overall);
    const ob = document.createElement("button"); ob.type = "button"; ob.setAttribute("role", "tab"); ob.textContent = "Overall";
    const choose = (name, btn, panel) => {
      topicNow = name;
      [...nav.children].forEach((c) => { c.classList.toggle("on", c === btn); c.setAttribute("aria-selected", c === btn); });
      [...panels.children].forEach((c) => c.classList.toggle("on", c === panel));
    };
    ob.onclick = () => choose("Overall", ob, overall); nav.append(ob);
    if (topicNow === "Overall") ob.onclick();
    // The Timeline tab: every area, mahadasa by mahadasa.
    const tl = document.createElement("div"); tl.className = "tpanel"; tl.setAttribute("role", "tabpanel");
    const th = document.createElement("h3"); th.className = "thead"; th.textContent = "Life timeline";
    tl.append(th, timelineView()); panels.append(tl);
    const tb = document.createElement("button"); tb.type = "button"; tb.setAttribute("role", "tab"); tb.textContent = "Timeline";
    tb.onclick = () => choose("Timeline", tb, tl); nav.append(tb);
    if (topicNow === "Timeline") tb.onclick();
    const part = (title, ...nodes) => {
      const d = document.createElement("details"); d.className = "lpart"; d.open = true;
      const s = document.createElement("summary"); s.textContent = title; d.append(s, ...nodes); return d;
    };
    shown.forEach((name) => {
      const ar = areaOf.get(name);
      // The area's own summary heads its reading here, so it is not repeated among the texts.
      const list = (groups.get(name) || []).filter((e) => !(ar && e.sources.every((s) => s.startsWith(ar.name + ": D1"))));
      const panel = document.createElement("div"); panel.className = "tpanel"; panel.setAttribute("role", "tabpanel");
      const h = document.createElement("h3"); h.className = "thead"; h.textContent = name;
      const v = V.get(name);
      if (v) {
        const p = document.createElement("p"); p.className = "verdict v-" + v.band;
        const b0 = document.createElement("b"); b0.textContent = v.label;
        // Compact view: the verdict and what it means for the readings; detailed view adds the factors for and against.
        p.append("Verdict for " + name + ": ", b0, " " + v.head + " ");
        if (v.analysis) { const an = document.createElement("span"); an.className = "detail-only"; an.textContent = v.analysis + " "; p.append(an); }
        p.append(v.conclusion.trim() + " ");
        const s0 = document.createElement("span"); s0.className = "src detail-only"; s0.textContent = v.source; p.append(s0);
        panel.append(h, p);
        if (v.seriousText) { const q = document.createElement("p"); q.className = v.level; q.textContent = v.seriousText; panel.append(q); }
      } else panel.append(h);
      if (ar) panel.append(part((ar.name === name ? "" : ar.name + ": ") + `your life in this area, from D1 and ${ar.vargas.map((x) => "D" + x.n).join(", ")}`.replace(/^y/, ar.name === name ? "Y" : "y"), areaView(ar)));
      const ul = document.createElement("ul"); let kept = 0;
      const WORD = { outweighed: "outweighed by the verdict", partly: "comes only in part", agrees: "agrees with the verdict" };
      list.forEach((e) => {
        const li = document.createElement("li"); li.textContent = e.text + " ";
        const st = e.neutral ? "" : standing(e.text, v); // a description (of the look) is not for or against the verdict
        if (st === "outweighed") li.classList.add("detail-only"); else kept++; // compact view leaves out what the verdict outweighs
        if (st && st !== "agrees") { li.classList.add("st-" + st); const t = document.createElement("span"); t.className = "stand"; t.textContent = WORD[st]; li.append(t, " "); }
        const src = document.createElement("span"); src.className = "src"; src.textContent = e.sources.join(" · ");
        li.append(src); ul.append(li);
      });
      if (list.length) panel.append(part("What the texts say", ul));
      if (v && (v.remedies.length || v.precautions.length)) {
        const box = document.createElement("div"); box.className = "remedies";
        const h4 = document.createElement("h4"); h4.textContent = "Remedies and precautions";
        const note = document.createElement("p"); note.className = "note";
        note.textContent = `Following ${PVR34}, retold in our own words: commonsense care in the difficult periods; gems only for the grahas that are functional benefics in this chart; good deeds, grain given in charity and fasting on the graha's weekday; and worship of the lord of the Lagna of the divisional chart for this area. The prayers are the traditional Navagraha stotra shlokas.`;
        const rl = document.createElement("ul");
        [...v.precautions, ...v.remedies].forEach((t) => { const li = document.createElement("li"); li.textContent = t; rl.append(li); });
        box.append(h4, note, rl); panel.append(box);
      }
      panels.append(panel);
      const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab");
      b.append(name + " ");
      const n = document.createElement("span"); n.className = "count detail-only"; n.textContent = list.length;
      const n2 = document.createElement("span"); n2.className = "count compact-only"; n2.textContent = kept;
      b.append(n, n2); tabFor.set(name, b);
      if (!list.length) { n.remove(); n2.remove(); }
      b.onclick = () => choose(name, b, panel); nav.append(b);
      if (name === topicNow) b.onclick();
      if (name === "Health" && chart.dasas) { // Longevity, next to Health
        const lp = document.createElement("div"); lp.className = "tpanel"; lp.setAttribute("role", "tabpanel");
        const lh = document.createElement("h3"); lh.className = "thead"; lh.textContent = "Longevity";
        lp.append(lh, longevityView()); panels.append(lp);
        const lb = document.createElement("button"); lb.type = "button"; lb.setAttribute("role", "tab"); lb.textContent = "Longevity";
        lb.onclick = () => choose("Longevity", lb, lp); nav.append(lb);
        if (topicNow === "Longevity") lb.onclick();
      }
    });
    const rules = document.createElement("details"); rules.className = "lpart";
    const rs = document.createElement("summary"); rs.textContent = "How these readings are made";
    rules.append(rs, intro, ...[AREA_NOTE, AREA_RULES].map((t) => { const p = document.createElement("p"); p.className = "note"; p.textContent = t; return p; }));
    f.append(rules);
    return f;
  };
  const tabs = [
    ...pr.janma.map((j, n) => [n === 0 ? "Janma rasi (B.V. Raman)" : "Janma rasi (2)", () => {
      const f = document.createDocumentFragment(); const s = document.createElement("p"); s.className = "note";
      s.textContent = `Chandra in ${chart.planets[1].rasi}. ${j.source}`; f.append(s, section(j.sections)); return f;
    }]),
    ["Grahas in bhavas", () => section(pr.planetsInHouses)],
    ["Bhava lords", () => section(pr.lords)],
  ];
  const dasas = [
    ["Vimsottari dasa", () => {
      const f = document.createDocumentFragment();
      const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
      const rel2 = relations(chart.planets.map((p) => p.sign), engine.tables.planet_relations).comp;
      f.append(mk("p", "note", "Each bhukti carries a tone and its classical results sorted for this chart by the Real strength and nature of its two lords and how they regard each other, as in Current Vimsottari Dasa. The transits are worked out, and counted, only for the periods shown there."), roleKey());
      pr.dasha.forEach((m, i) => {
        const md = chart.dasha.mahas[i];
        const isCur = cur && cur.maha === md.name && md.end_date === cur.maha_end;
        const det = document.createElement("details"); det.className = "maha" + (isCur ? " cur" : ""); det.open = isCur;
        const sm = document.createElement("summary"); sm.textContent = m.heading; sm.append(roleTags([md.lord]));
        const body = document.createElement("div"); body.className = "body";
        const p = document.createElement("p"); p.textContent = adj(m.text); body.append(p);
        body.append(mk("p", "", `Strength of the mahadasa lord: ${md.name}: ${strengthSays(chart, md.lord)}.`));
        m.bhuktis.forEach((b, j) => {
          const bd = md.bhuktis[j], div = document.createElement("div");
          div.className = "bk" + (isCur && cur.bhukti === bd.name && cur.bhukti_end === bd.end_date ? " cur" : "");
          const lords = [md.lord, bd.lord], same = chart.outlook.bhuktis.find((x) => x.lords[0] === lords[0] && x.lords[1] === lords[1] && x.start_date === bd.start_date);
          const per = { lords, start: bd.start, end: bd.end, text: b.text };
          const X = same ? same.read : bd.end <= chart.jd ? null : periodReading(chart, engine.tables, per, { rel: md.lord === bd.lord ? 4 : rel2[md.lord][bd.lord] + rel2[bd.lord][md.lord], lv: chart.dasas.lv });
          if (X) {
            const h = mk("h4", "", b.heading + " "); h.append(mk("span", "dtone t-" + X.tone, TONE_WORD[X.tone]), roleTags(lords)); div.append(h);
            vimsSorted(div, per, X, adj, mk);
            const w = mk("details", "lpart"); w.append(mk("summary", "", "The text as written"), mk("p", "", adj(b.text))); div.append(w);
          } else div.append(section([b]));
          body.append(div);
        });
        det.append(sm, body); f.append(det);
      });
      return f;
    }],
  ];
  if (chart.dasas) dasas.push(["Narayana dasa", () => narayanaTable()], ["Ashtottari dasa", () => ashtottariTable()]);
  if (chart.rdasas) dasas.push(["Kendradi, Sudasa, Drig", () => kendradiTables()], ["Shoola dasas", () => shoolaTables()], ["Kalachakra dasa", () => kalachakraTable()]);
  predTabs = tabs; dasaTabs = dasas; predCaution = caution;
  $("#topics").replaceChildren(caution(), topicView());
  const row = (bar, list, onPick, first) => {
    bar.replaceChildren(...list.map(([name, fn]) => {
      const b = document.createElement("button"); b.type = "button"; b.textContent = name; b.setAttribute("role", "tab");
      b.onclick = () => { [...bar.children].forEach((c) => { c.classList.toggle("on", c === b); c.setAttribute("aria-selected", c === b); }); onPick(name, fn); centreTab(bar); };
      return b;
    }));
    ([...bar.children].find((b) => b.textContent === first) || bar.firstChild).click();
  };
  row($("#ptabs"), tabs, (_, fn) => $("#pbody").replaceChildren(caution(), fn()));
  row($("#ktabs"), dasas, (name, fn) => { dasaNow = name; $("#kbody").replaceChildren(caution(), fn()); }, dasaNow);
}

// ------------------------------------------------------------------ yogas and doshas
function drawYogas() {
  const box = $("#yogas"), Y = chart.yogaReadings, sex = chart.input.sex || "";
  const adj = (t) => genderize(t, sex).text;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const f = document.createDocumentFragment();
  f.append(mk("p", "note", "Classical combinations in the rasi chart (D1), found with PyJHora's own rules and texts (B.V. Raman, P.V.R. Narasimha Rao). Benefics and malefics follow PyJHora: Guru and Shukra are benefics, Chandra when waxing, Budha when alone or with more benefics. Results are general in nature; the strength of the grahas involved decides how much of a yoga is felt."));
  const card = (name, rules, result, extra) => {
    const d = mk("div", "yoga");
    d.append(mk("h4", "", name));
    rules.forEach((r) => d.append(mk("p", "rule", "Rule: " + r)));
    if (extra) d.append(mk("p", "rule", extra));
    if (result) d.append(mk("p", "", adj(result)));
    return d;
  };
  f.append(mk("h3", "ysub", `Yogas present (${Y.yogas.length})`));
  if (!Y.yogas.length) f.append(mk("p", "muted", "None of the yogas checked is present."));
  Y.yogas.forEach((y) => f.append(card(y.name, y.rules, y.result)));
  f.append(mk("h3", "ysub", `Raja yogas (${Y.raja.length})`));
  if (!Y.raja.length) f.append(mk("p", "muted", "No Dharma Karmadhipati, Vipareetha or Neecha Bhanga Raja yoga: no lord of a kendra is associated (together in one rasi, or exchanging rasis) with a lord of a trikona in the way these yogas need."));
  Y.raja.forEach((r) => f.append(card(r.name, [r.rule], r.result, `Formed by ${r.pairs.join("; ")} (a kendra lord and a trikona lord that are together or exchange rasis).`)));
  // The further Raja yogas and the Raja sambandha yogas of PVR §11.7.3 and §11.8 (rajayogas.js), with today's reading.
  const RY = chart.rajaAdv || (chart.rajaAdv = advancedRajaYogas(chart, engine.tables));
  const ryCard = (y) => card(y.name, [y.rule], y.result + (y.partial ? " Only one of the two conditions holds here, so the results come in part." : ""),
    y.grahas.length ? `Formed by ${y.grahas.join(", ")}; these grahas are ${y.strength === "moderate" ? "of moderate strength" : y.strength} in this chart, so the yoga works in that measure.` : "");
  const raj = RY.items.filter((y) => y.group === "raja"), sam = RY.items.filter((y) => y.group === "sambandha");
  f.append(mk("h3", "ysub", `More Raja yogas (${raj.length})`));
  f.append(mk("p", "note", `From ${PVR11}, §11.7.3, as the book gives them (PyJHora does not have them). Karakas are the chara karakas (eight, Rahu included); HL is the Hora Lagna and GL the Ghatika Lagna, the points that move from Surya at sunrise by half a rasi and by 1¼ rasis for every hour since sunrise (2 and 5 ghatis to a rasi).`));
  if (!raj.length) f.append(mk("p", "muted", "None of these is present."));
  raj.forEach((y) => f.append(ryCard(y)));
  f.append(mk("p", RY.alA7.apart ? "muted" : "note", RY.alA7.text));
  if (RY.modern.raja) f.append(mk("p", "note", RY.modern.raja));
  f.append(mk("h3", "ysub", `Raja sambandha yogas (${sam.length})`));
  f.append(mk("p", "note", `From ${PVR11}, §11.8: yogas of association with those in power — ministers, advisers and the like.`));
  if (!sam.length) f.append(mk("p", "muted", "None of these is present."));
  sam.forEach((y) => f.append(ryCard(y)));
  if (RY.modern.sambandha) f.append(mk("p", "note", RY.modern.sambandha));
  const present = Y.doshas.filter((d) => d.present), absent = Y.doshas.filter((d) => !d.present);
  f.append(mk("h3", "ysub", `Doshas (${present.length} of ${Y.doshas.length})`));
  present.forEach((d) => {
    const div = mk("div", "yoga dosha");
    div.append(mk("h4", "", d.name));
    d.paras.forEach((t) => div.append(mk("p", t.startsWith("• ") ? "rule" : "", adj(t))));
    f.append(div);
  });
  if (absent.length) f.append(mk("p", "muted", "Not present: " + absent.map((d) => d.name).join(", ") + "."));
  const cr = chart.combustRetro;
  f.append(mk("h3", "ysub", "Combust and retrograde grahas"));
  if (!cr.length) f.append(mk("p", "muted", "No graha is combust or retrograde."));
  cr.forEach((c) => {
    const div = mk("div", "yoga");
    div.append(mk("h4", "", `${c.name}: ${[c.combust && "combust (asta)", c.retro && "retrograde (vakri)"].filter(Boolean).join(" and ")}`));
    div.append(mk("p", "", adj(c.text)));
    f.append(div);
  });
  f.append(mk("p", "note", "Combustion here uses the classical limits from Surya (Chandra 12°, Mangal 17°, Budha 14° or 12° when retrograde, Guru 11°, Shukra 10° or 8° when retrograde, Shani 15°). The Real strength takes 10 off a combust graha: within 3° by K.N. Rao's rule, and up to these limits by the classical one. By Aditya Guruji's exceptions Budha loses nothing beyond the 3°, Shukra loses half, and a graha in parivartana, in bright Chandra's adhi yoga, joined or aspected by Guru, or exalted in the navamsa loses nothing, however close (vargottama gives back half). These combust and retrograde readings are this site's short summary of the classical view, not PyJHora texts."));
  f.append(mk("p", "muted", "Also checked, not present: " + Y.absent.join(", ") + "."));
  box.replaceChildren(f);
}

// The Career readings of the further Raja and Raja sambandha yogas: what they mean today, in the person's field.
function rajaTopicItems(chart) {
  const RY = chart.rajaAdv || (chart.rajaAdv = advancedRajaYogas(chart, engine.tables));
  return ["raja", "sambandha"].filter((g) => RY.modern[g]).map((g) => ({ topic: "Career", source: PVR11 + (g === "raja" ? ", §11.7" : ", §11.8"), text: RY.modern[g] }));
}

// ------------------------------------------------------------------ readings from the divisional charts
const LEAN = { strong: ["Strong support", "#1b6b2d", "#d3f9d8"], good: ["Supported", "#2b7a3d", "#e6f6dc"],
  mixed: ["Mixed", "#7a6a12", "#fbf6d8"], weak: ["Needs effort", "#9a4b00", "#fff0e0"], challenging: ["Challenging", "#a51d1d", "#ffe3e3"] };
const AREA_NOTE = "For each area of life, the rasi chart is read first, then the divisional chart for that area, then the strength of the grahas involved, the dasa periods and the transits, as Parashari practice advises: a divisional chart is never read on its own. Each step is shown, with every factor counted. This is the site's own synthesis of standard rules, not a PyJHora feature, and it is general in nature.";
const AREA_RULES = "Rules used: a bhava is helped when its lord sits in a kendra or trikona and weakened in a dusthana (6, 8, 12); in the rasi chart the lord and the karakas count by their Real strength (61% is neutral), which already holds their placement and combustion, so these count once — a natural karaka as much as the bhava lord (BPHS reads them together), a chara or sthira karaka half; in the divisional charts by dignity, from exalted to debilitated (PyJHora's table); benefics in or aspecting a bhava help, malefics hurt except in the 3rd, 6th and 11th; vargottama strengthens and combustion weakens; the natal lords and karakas are also judged in the divisional chart, which qualifies but never replaces the rasi chart; a dasa brings up the matters of the bhavas its lord owns or occupies, or of which it is karaka; Guru's transit over or aspecting a bhava supports it, Shani's brings pressure. Higher divisional charts (D24, D30) change with a few minutes of birth time.";
// The reading of one area of life from the rasi chart and its divisional chart (vargaread.js), for its tab in Life areas.
function areaView(a) {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const [label, color, bg] = LEAN[a.lean[0]];
  const panel = mk("div", "area");
  const top = mk("div", "areatop");
  const badge = mk("span", "lean", label); badge.style.color = color; badge.style.background = bg;
  top.append(badge, mk("span", "charts", `Read from D1 + ${a.vargas.map((v) => "D" + v.n).join(" + ")}, with the dasa and transits · confidence ${a.confidence}`));
  panel.append(top, mk("p", "areasum", a.summary));
  if (a.life) {
    const lb = mk("div", "life");
    lb.append(mk("h4", "", `Your life in this area (age ${a.life.age} now)`));
    lb.append(mk("h5", "", "In general"));
    const gl = mk("ul", "lifelist"); a.life.general.forEach((t) => gl.append(mk("li", "", t))); lb.append(gl);
    if (a.life.event) lb.append(mk("p", "lifeevent", "★ " + a.life.event.text));
    if (a.childCount) lb.append(mk("p", "lifeevent", a.childCount.text));
    if (a.life.present) { lb.append(mk("h5", "", "Now")); lb.append(mk("p", "lifenow", a.life.present)); }
    const part = (title, ls) => {
      if (!ls.length) return;
      lb.append(mk("h5", "", title));
      ls.forEach((l) => {
        const d = mk("details", "maha t-" + l.tone + (l.status === "now" ? " nowmaha" : ""));
        if (l.status === "now") d.open = true;
        const sm = mk("summary"); sm.append(mk("b", "", l.head), document.createTextNode(" — " + l.bits.join(" ")));
        const ul = mk("ul", "bhuktis");
        l.bhuktis.forEach((b) => ul.append(mk("li", "b-" + b.tone + (b.status === "now" ? " bnow" : ""), b.text)));
        d.append(sm, mk("p", "muted", "Bhukti by bhukti:"), ul);
        lb.append(d);
      });
    };
    part("Earlier", a.life.past);
    part("This mahadasa", a.life.now);
    part("Coming years", a.life.future);
    lb.append(mk("p", "muted", "Tap a mahadasa to see every bhukti in it. Predicted from the Vimsottari dasa periods: each period gives the results of the bhavas its lords own, occupy or signify, as strong as those lords are in the rasi chart and the divisional chart. A bhukti whose lords are not linked to this area is quiet for it. Ages are counted from birth; the main event (★) is placed in the earliest strong period of the usual age window. A few minutes' error in the birth time can shift the dates."));
    panel.append(lb);
  }
  if (a.note) panel.append(mk("p", "muted", a.note));
  // The working: every step, closed by default for those who want to dig further.
  const work = mk("details", "work"); work.append(mk("summary", "", "How this was worked out (the chart factors, step by step)"));
  if (!a.agree) work.append(mk("p", "muted", "The rasi chart and the divisional chart point in different directions here, so the result is less certain."));
  const step = (title, lines) => { work.append(mk("h4", "", title)); const ul = mk("ul", "steps"); lines.forEach((t) => ul.append(mk("li", "", t))); work.append(ul); };
  step("1. The promise in the rasi chart (D1)", [...a.d1.flatMap((h) => h.lines), ...a.kar.map((t) => "Karaka: " + t)]);
  a.vargas.forEach((v, i) => step(`${i + 2}. The ${v.name}`, [...v.lines, ...v.houses.flatMap((h) => h.lines), ...v.carried]));
  let k = a.vargas.length + 2;
  if (a.ind) step(`${k++}. Rasi indications (P.V.R. Narasimha Rao)`, a.ind.lines);
  if (a.direction) step(`${k++}. Direction (P.V.R. Narasimha Rao)`, a.direction.lines);
  if (a.abroad) step(`${k++}. Living abroad (P.V.R. Narasimha Rao)`, a.abroad.lines);
  if (a.diet) step(`${k++}. Tastes and diet (P.V.R. Narasimha Rao)`, a.diet);
  if (a.childCount) step(`${k++}. Number of children — an indication only`, a.childCount.lines);
  if (a.childSex) step(`${k++}. Sex of the first child — an indication only (P.V.R. Narasimha Rao)`, a.childSex.lines);
  step(`${k}. Dasa periods (now and the coming year)`, a.dasa.length ? a.dasa.map((b) => `${b.maha}–${b.bhukti}, ${b.start_date} to ${b.end_date}${b.status === "now" ? " (running now)" : ""}: ${b.active ? "brings these matters up — " + b.why.join("; ") : "not directly linked to these bhavas"}.`) : ["No dasa period in this window."]);
  step(`${k + 1}. Transits of Guru and Shani (now and the coming year)`, a.transits.length ? a.transits.map((t) => `${t.name} in ${t.rasi} (H${t.fromLagna} from Lagna), ${t.start_date ? "from " + t.start_date : "now"}${t.end_date ? " to " + t.end_date : ""}: ${t.fromLagna === t.on[0] ? "over" : "aspects"} ${t.on.map((h) => "H" + h).join(", ")} — ${t.id === 4 ? "support" : "pressure and responsibility; steady effort pays"}.`) : ["Neither Guru nor Shani transits or aspects these bhavas in this window."]);
  const det = mk("details", "factors"); det.append(mk("summary", "", `Factors counted (rasi chart ${a.s1 >= 0 ? "+" : ""}${a.s1.toFixed(1)}, divisional ${a.sv >= 0 ? "+" : ""}${a.sv.toFixed(1)}, overall ${a.total >= 0 ? "+" : ""}${a.total.toFixed(1)})`));
  const ul = mk("ul", "steps");
  a.factors.forEach((x) => { const li = mk("li", x.score > 0 ? "plus" : x.score < 0 ? "minus" : "zero", `${x.score > 0 ? "+" : x.score < 0 ? "−" : "·"}${Math.abs(x.score).toFixed(2)}  ${x.text}`); ul.append(li); });
  det.append(ul, mk("p", "muted", "Scores per bhava read: the rasi chart counts fully and the divisional chart at 0.7. Overall 2.5 or more = strong support, 0.75 or more = supported, above −0.75 = mixed, above −2.5 = needs effort, lower = challenging."));
  work.append(det);
  panel.append(work);
  return panel;
}

// ------------------------------------------------------------------ life timeline: every area, mahadasa by mahadasa
const TONE = { good: ["Good", "#1b6b2d", "#d3f9d8"], mixed: ["Mixed", "#7a6a12", "#fbf6d8"], hard: ["Hard", "#a51d1d", "#ffe3e3"] };
function timelineView() {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const areas = chart.areas.filter((a) => a.life), nowJd = Date.now() / 86400000 + 2440587.5 + chart.input.tz / 24;
  const f = document.createDocumentFragment();
  f.append(mk("p", "note", `Each row is a mahadasa with the ages it covers; each column is an area of life. A coloured cell is the prediction for that area in that period (good, mixed or hard); ★ marks a period when the area is in focus throughout. Tap a cell to read the prediction. "—" means the area is not yet active at that age.`));
  const wrap = mk("div", "gridwrap"), t = mk("table", "timeline"), head = mk("tr");
  head.append(mk("th", "", "Period"), ...areas.map((a) => mk("th", "", a.name)));
  t.append(head);
  const out = mk("p", "lifeevent tlout", "Tap a cell to read the prediction for that area and period.");
  chart.dasha.mahas.forEach((m) => {
    const age0 = Math.max(0, (m.start - chart.jd) / 365.2425), age1 = (m.end - chart.jd) / 365.2425;
    if (age1 <= 0 || age0 > 90) return;
    const tr = mk("tr", m.start <= nowJd && nowJd < m.end ? "nowrow" : "");
    tr.append(mk("td", "pk", `${m.name} · ages ${Math.floor(age0)}–${Math.floor(age1)} (${m.start < chart.jd ? "birth" : m.start_date.slice(0, 4)}–${m.end_date.slice(0, 4)})${m.start <= nowJd && nowJd < m.end ? " · now" : ""}`));
    areas.forEach((a) => {
      const l = a.life.byMaha[m.start_date.slice(0, 4) + m.name];
      if (!l) { tr.append(mk("td", "muted", "—")); return; }
      const [label, color, bg] = TONE[l.tone], c = mk("td", "tcell", label + (l.focus ? " ★" : ""));
      c.style.color = color; c.style.background = bg; c.tabIndex = 0; c.title = l.text;
      c.onclick = c.onkeydown = (e) => { if (e.type === "keydown" && e.key !== "Enter") return; out.textContent = `${a.name} — ${l.text}`; };
      tr.append(c);
    });
    t.append(tr);
  });
  wrap.append(t); f.append(wrap, out);
  return f;
}

// ------------------------------------------------------------------ the last 6 months and the coming year
function drawOutlook() {
  const NAMES9 = chart.planets.map((p) => p.name), REL = relations(chart.planets.map((p) => p.sign), engine.tables.planet_relations);
  const O = chart.outlook, sex = chart.input.sex || "", box = $("#outlook");
  const adj = (t) => genderize(t, sex).text;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const tag = (st) => mk("span", "when " + st, { past: "past", now: "running now", coming: "coming" }[st]);
  const f = document.createDocumentFragment();
  f.append(mk("p", "note", `From ${O.from} to ${O.to} (today is ${O.today}). Two classical tools together: the dasas running now, weighed by the Real strength of the grahas that rule them, and the transits (gochara) of the grahas, counted from your Janma rasi, ${O.janma}, and the other natal references of ${PVR25}. Both are general indications; the book warns that transits only time what the dasas promise. The Vimsottari periods of this time, one by one, are in Current Vimsottari Dasa below.`));
  if (chart.dasas) f.append(dasaReadingsView(mk, adj));
  f.append(transitNowView(mk, tag, O));
  f.append(mk("h3", "ysub", "Transits of Shani, Guru, Rahu and Ketu, rasi by rasi"));
  const tl = mk("div", "olist");
  O.transits.forEach((t) => {
    const d = mk("div", "oitem " + t.status);
    const h = mk("h4", "", `${t.name} in ${t.rasi} · ${t.fromMoon}${({ 1: "st", 2: "nd", 3: "rd" }[t.fromMoon] || "th")} from Janma rasi (H${t.fromLagna} from Lagna) `);
    h.append(tag(t.status), roleTags([t.id], false));
    const tb = transitBindus(chart.av, t.id, t.sign);
    d.append(h, mk("p", "dates", `${t.start_date ? "From " + t.start_date : "Since before " + O.from} ${t.end_date ? "to " + t.end_date : "until after " + O.to}`), mk("p", "", t.text),
      mk("p", "note", `${tb.text} In the birth chart ${t.name} is ${chart.real[t.id].verdict} (${chart.real[t.id].score}%): ${chart.real[t.id].score >= 70 ? "it gives the good of this transit fully" : chart.real[t.id].score >= 45 ? "it gives the good of this transit in fair measure" : "the good of this transit comes only in part, and a hard one asks for more care"}.`));
    if (t.murthi) { const M = MURTHI_ABOUT[t.murthi]; d.append(mk("p", "note", `Murthi: when ${t.name} entered ${t.rasi}, transit Chandra stood in a house that makes it a ${t.murthi} (${M[0]}) murthi for you, ${M[1]}. ${M[2] > 0 ? "It gives its results more fully" : "Even a good transit then gives less, and a hard one is felt more"} (§26.2).`)); }
    tl.append(d);
  });
  f.append(tl);
  f.append(mk("p", "note", `Transit readings: the site's short summary of the usual rules for the slow grahas (Shani in the 12th, 1st and 2nd from the Janma rasi is Sade Sati), weighed by ashtakavarga (P.V.R. Narasimha Rao, ch. 12 and §25.5) and by the murthi at entry (§26.2).`));
  box.replaceChildren(f);
}

// ------------------------------------------------------------------ the Vimsottari periods of the outlook, by the strength of their lords (periods.js)
const BHAVA_MATTERS = [, "self and health", "money and family", "effort and siblings", "home and mother", "children and learning", "rivals, debts and illness", "marriage and partners", "sudden changes", "fortune and father", "work and standing", "gains and friends", "expenses, travel and retreat"];
// ------------------------------------------------------------------ labels: the baadhaka and maraka grahas (functional.js Table 31, longevity.js ch. 14)
// They only name the role a graha or rasi has in this chart; the labels change no tone. The Vimsottari reading alone marks
// down a baadhaka lord that is able to harm (functional.js baadhakaHarm).
function grahaRoles(id) {
  const b = baadhaka(chart.lagna.sign), out = [], mk = chart.dasas.lv.marakas.find((m) => m.id === id);
  if (b.lords.includes(id)) out.push(["baadhaka lord", `lord of the baadhaka sthana, H${b.k} (${RASIS[b.sthaana]})`]);
  else if (chart.planets[id].sign === b.sthaana) out.push(["in the baadhaka sthana", `sits in the baadhaka sthana, H${b.k} (${RASIS[b.sthaana]})`]);
  if (mk) out.push(["maraka", mk.why]);
  return out;
}
function roleTags(ids, named = true) { // one label per graha that has a role
  const f = document.createDocumentFragment();
  [...new Set(ids)].forEach((id) => { const r = grahaRoles(id); if (!r.length) return;
    const s = document.createElement("span"); s.className = "role"; s.textContent = (named ? chart.planets[id].name + ": " : "") + r.map((x) => x[0]).join(", "); s.title = r.map((x) => x[1]).join("; "); f.append(" ", s); });
  return f;
}
function rasiRoleTag(r) { // the same for the rasi of a rasi dasa
  const b = baadhaka(chart.lagna.sign), h = ((r - chart.lagna.sign + 12) % 12) + 1, w = [r === b.sthaana && "baadhaka sthana", (h === 2 || h === 7) && "maraka sthana"].filter(Boolean), f = document.createDocumentFragment();
  if (w.length) { const s = document.createElement("span"); s.className = "role"; s.textContent = `${w.join(", ")} (H${h})`; f.append(" ", s); }
  return f;
}
function roleKey() { // what the labels mean, with this chart's grahas
  const b = baadhaka(chart.lagna.sign), nm = (l) => l.map((i) => chart.planets[i].name).join(", "), occ = chart.planets.filter((p) => p.sign === b.sthaana && !b.lords.includes(p.id)).map((p) => p.id);
  const d = document.createElement("details"), s = document.createElement("summary"), p = document.createElement("p"); d.className = "lpart rolekey"; s.textContent = "Baadhaka and maraka labels"; p.className = "note";
  p.textContent = `The Lagna, ${RASIS[chart.lagna.sign]}, is a ${["movable", "fixed", "dual"][chart.lagna.sign % 3]} rasi, so its baadhaka sthana is H${b.k}, ${RASIS[b.sthaana]}: baadhaka lord ${nm(b.lords)}${occ.length ? `, with ${nm(occ)} in it` : ""}. Marakas: ${chart.dasas.lv.marakas.map(describeMaraka).join("; ")}. ${b.lords.map((i) => { const h = baadhakaHarm(chart, i); return `${chart.planets[i].name} is ${baadhakaSays(h)}`; }).join("; ")}. This follows the astrologer Aditya Guruji: a baadhaka lord harms only rarely, when it is strong and no malefic joins or aspects it, and then only the Vimsottari tone is marked down. A maraka concerns health and longevity: at most a reminder to take ordinary care of health, never a prediction of death. The labels themselves change no tone: over 49 known lives the periods and transits of these grahas did not match hard events better than chance, and only four of those charts had a baadhaka lord able to harm, too few to test this rule.`;
  d.append(s, p); return d;
}

// One Vimsottari period with its reading X (periods.js): the strength of its lords, and its results sorted by it.
function vimsSorted(d, b, X, adj, mk) {
  const R = chart.real, [mi, bi] = b.lords, NAMES9 = chart.planets.map((p) => p.name);
  const list = (title, cls, items) => { const d = mk("div", "pres " + cls); d.append(mk("h5", "", title)); const u = mk("ul"); items.forEach((t) => u.append(mk("li", "", adj(t)))); d.append(u); return d; };
  const say = (i, role) => `${NAMES9[i]}, the ${role}, is ${R[i].verdict} at ${R[i].score}%${R[i].severe ? " and severely afflicted" : R[i].afflicted ? " and afflicted" : R[i].wellDisposed ? " and well disposed" : ""}`;
  d.append(mk("p", "", (mi === bi ? `${say(mi, "lord of both the mahadasa and the bhukti")}. ` : `${say(mi, "mahadasa lord")}; ${say(bi, "bhukti lord")}. Together: ${X.S}%, ${X.word}. `)
    + { good: { strong: "A supportive period with strong lords: its good results come fully, and the hard ones are mild.", middling: "A supportive period: its good results come in good measure, and the hard ones are milder.", weak: "A supportive period, but its lords are weak: the good results come in part and need effort." },
      mixed: { strong: "A mixed period with strong lords: the good results have the upper hand, and the hard ones can be handled.", middling: X.lean === "good" ? "A mixed period, leaning a little to the good results." : "A mixed period: good and hard results both come, each in part.", weak: "A mixed period with weak lords: the hard results are felt more, and the good ones come only in part." },
      hard: { strong: "A testing period, but its lords are strong: both good and hard results come, with the strength to get through the hard ones.", middling: "A testing period: the hard results are more likely, and the good ones come in part.", weak: "A testing period with weak lords: the hard results are felt more, and little of the good comes. A time for care and remedies." } }[X.tone][X.word]));
  const g = X.split.good, hd = X.split.hard, row = mk("div", "presrow");
  const G = { good: "More likely", hard: "Less likely, or only in part", "": "Good results, in part" }[X.lean], H = { good: "Less likely, or milder", hard: "More likely: take care", "": "Hard results, in part" }[X.lean];
  const lg = g.length ? list(G, "good", g) : null, lh = hd.length ? list(H, "hard", hd) : null;
  row.append(...(X.lean === "hard" ? [lh, lg] : [lg, lh]).filter(Boolean)); d.append(row);
  const matters = (i) => `${NAMES9[i]} (${R[i].verdict}): ${grahaHouses(chart, i).sort((x, y) => x - y).map((n) => `${BHAVA_MATTERS[n]} (H${n})`).join(", ")}`;
  d.append(mk("p", "", `${g.length ? "" : "The classical text names only hard results here; what goes well comes through the lords' own bhavas. "}${hd.length ? "" : "The classical text names only good results here; any strain comes through the lords' own bhavas. "}Matters the lords bring up in this chart — ${(mi === bi ? [mi] : [mi, bi]).map(matters).join("; ")}.`));
  if (X.split.other.length) d.append(mk("p", "note", `Also in this period: ${adj(X.split.other.join(", "))}.`));
}
function drawVimsNow() {
  const O = chart.outlook, sex = chart.input.sex || "", box = $("#vims");
  const NAMES9 = chart.planets.map((p) => p.name), REL = relations(chart.planets.map((p) => p.sign), engine.tables.planet_relations);
  const adj = (t) => genderize(t, sex).text;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const f = document.createDocumentFragment();
  f.append(mk("p", "note", `The bhuktis from ${O.from} to ${O.to}. PyJHora's classical text for a period is the same list of good and hard results for everyone; here it is sorted for this chart by the strength and nature of the two lords, how they regard each other, and the transits. A strong lord gives its good results fully; a weak one gives little of them. These are tendencies, not events that must happen.`));
  f.append(roleKey());
  const ul = mk("div", "olist");
  O.bhuktis.forEach((b) => {
    const X = b.read, [mi, bi] = b.lords;
    const d = mk("div", "oitem " + b.status), h = mk("h4", "", `${b.maha} mahadasa · ${b.bhukti} bhukti `);
    h.append(mk("span", "when " + b.status, { past: "past", now: "running now", coming: "coming" }[b.status]));
    if (X) h.append(" ", mk("span", "dtone t-" + X.tone, TONE_WORD[X.tone]));
    h.append(roleTags(b.lords));
    d.append(h, mk("p", "dates", `${b.start_date} to ${b.end_date}`));
    if (X) {
      vimsSorted(d, b, X, adj, mk);
    } else d.append(mk("p", "", adj(b.text)));
    if (b.tt) {
      const tone = toneOf(b.tt.score), p = mk("p", "", `Transits ${b.status === "past" ? "during" : b.status === "now" ? "in" : "through"} this period${b.status === "now" ? " (the part in this window)" : ""}: `);
      p.append(mk("span", "dtone t-" + tone, TONE_WORD[tone]), document.createTextNode(" " + stretchText(b.tt)));
      d.append(p, areaLine(mk, b.tt.dom));
      if (b.due && b.due.length) d.append(dueList(mk, b.due, true));
    }
    const why = mk("details", "lpart"); why.append(mk("summary", "", "Why, and the text as written"));
    if (X) { why.append(mk("p", "", X.maha.text)); if (mi !== bi) why.append(mk("p", "", X.bhukti.text)); if (X.fromMaha) why.append(mk("p", "", X.fromMaha)); }
    const fn = functionalNote(mi, bi); if (fn) why.append(mk("p", "note", fn));
    if (mi !== bi) {
      const c = REL.comp[mi][bi], c2 = REL.comp[bi][mi];
      why.append(mk("p", "note", `In this chart ${b.maha} counts ${b.bhukti} as ${COMPOUND[c]}, and ${b.bhukti} counts ${b.maha} as ${COMPOUND[c2]}. ${c + c2 >= 6 ? "The two lords work together well, which helps the period." : c + c2 <= 2 ? "The two lords are at odds, so the period can bring friction between their matters." : "The two lords are neither close nor hostile."} (Compound relationships after P.V.R. Narasimha Rao; reading them for the dasa and bhukti lords is the site's application.)`));
    }
    why.append(mk("p", "note", "PyJHora's text: " + adj(b.text)));
    d.append(why); ul.append(d);
  });
  f.append(ul, mk("p", "note", "The mahadasa lord is judged from Surya and the bhukti lord from Chandra (Rath's tripod), each with its Real strength from the Grahas section. In the reference charts about a third of the periods are supportive and one in seven testing, before the transits are added. Weighing the classical text this way is this site's own step."));
  box.replaceChildren(f);
}

// ------------------------------------------------------------------ now and the coming weeks by transits (PVR ch. 25-26, transits.js)
const TT_WORD = { good: "supportive", mixed: "mixed", hard: "testing" };
// The four areas of life (material, health, relationships, spiritual) with their transit tones.
function areaLine(mk, dom) {
  const p = mk("p", "note", "By area: ");
  ["m", "h", "r", "s"].forEach((k, i) => { const t = toneOf(dom[k], k); p.append(document.createTextNode((i ? " · " : "") + AREAS4[k] + " "), mk("span", "dtone t-" + t, TT_WORD[t])); });
  return p;
}
// Changes that may be due, with the dasas that confirm them.
function dueList(mk, due, dated) {
  const box = mk("div", "");
  const order = { likely: 0, possible: 1, "transit only": 2 }, list2 = [...due].sort((a, b) => order[a.level] - order[b.level]);
  box.append(mk("p", "", "Changes the transits point to" + (dated ? " in this period" : " now") + ":"));
  const ul = mk("ul", "dvotes");
  list2.forEach((e) => {
    const li = mk("li", "", `${e.what}${dated ? ` (${e.from_date === e.to_date ? "around " + e.from_date : e.from_date + " to " + e.to_date})` : ""}: `);
    li.append(mk("span", "dtone t-" + (e.level === "likely" ? (e.kind === "gain" ? "good" : "hard") : "mixed"), e.level));
    li.append(document.createTextNode(` — ${e.hits.join("; ")}.${e.support.length ? ` Dasas that bring up these houses: ${e.support.join(", ")}.` : " No dasa brings up these houses now, so it may pass as a mood rather than an event."}`));
    ul.append(li);
  });
  box.append(ul);
  return box;
}
function transitNowView(mk, tag, O) {
  const T = chart.transits, R = T.reading, f = document.createDocumentFragment(), N9 = chart.planets.map((p) => p.name);
  const tt = (t) => mk("span", "dtone t-" + t, TT_WORD[t]);
  const ord = (n) => n + ({ 1: "st", 2: "nd", 3: "rd" }[n] || "th");
  f.append(mk("h3", "ysub", `Now (${T.date})`));
  const top = mk("div", "oitem now t-" + toneOf(R.score)), h = mk("h4", "", "Transits today, all together ");
  h.append(tt(toneOf(R.score)));
  const lords = T.lords.filter((x) => x !== null && x !== undefined).map((i) => N9[i]);
  top.append(h, mk("p", "", `Weighed graha by graha (slow grahas count most${lords.length ? `, and the dasa lords ${lords.join(" and ")} more still, as the book stresses the dasa lord's transit` : ""}). ${R.inRekha.length} of 7 grahas are in kakshyas with a rekha (${R.inRekha.map((i) => N9[i]).join(", ") || "none"})${R.inRekha.length >= 5 ? ": good days for fine timing" : R.inRekha.length <= 2 ? ": a poor day by kakshyas" : ""}.`));
  top.append(areaLine(mk, R.dom));
  { const ids = N9.map((_, i) => i).filter((i) => grahaRoles(i).length), p = mk("p", "", "Baadhaka and maraka grahas today: ");
    ids.forEach((i, k) => { p.append(k ? "; " : "", `${N9[i]} in ${RASIS[R.grahas[i].sign]}, ${ord(((R.grahas[i].sign - chart.planets[1].sign + 12) % 12) + 1)} from Janma rasi`, roleTags([i], false)); });
    if (ids.length) { p.append("."); top.append(p, roleKey()); } }
  if (T.due.length) top.append(dueList(mk, T.due, false));
  f.append(top);
  // coming weeks
  f.append(mk("h3", "ysub", "The coming 12 weeks by transits"));
  const wk = mk("table", "darea"), wh = mk("tr");
  ["Week", "Tone", "Dasa lords' transits"].forEach((x) => wh.append(mk("th", "", x)));
  wk.append(wh);
  O.weeks.forEach((w) => {
    const tr = mk("tr"), td = mk("td"); td.append(tt(toneOf(w.st.score)));
    tr.append(mk("td", "", `${w.from} to ${w.to}`), td, mk("td", "", w.st.lordInfo.map((l) => `${N9[l.id]} ${l.houses.map(ord).join("/")} from Janma rasi${l.goodShare >= 0.7 ? " (good)" : l.vedhaShare > 0.3 ? " (good but obstructed)" : l.goodShare <= 0.2 ? " (hard)" : ""}`).join("; ")));
    wk.append(tr);
  });
  const w2 = mk("div", "gridwrap"); w2.append(wk); f.append(w2);
  return f;
}

// ------------------------------------------------------------------ dasa readings (PVR ch. 16-18, dasas.js)
const TONE_WORD = { good: "supportive", mixed: "mixed", hard: "testing" };
function dasaReadingsView(mk, adj) {
  const D = chart.dasas, f = document.createDocumentFragment(), C = D.combined;
  const toneTag = (t) => mk("span", "dtone t-" + t, TONE_WORD[t] || t);
  // 1. All the dasas together
  f.append(mk("h3", "ysub", "This period, all the dasas together"));
  const top = mk("div", "oitem now dcomb t-" + C.tone);
  const h = mk("h4", "", C.head + " "); h.append(toneTag(C.tone));
  top.append(h, mk("p", "", `Read through Vimsottari (by Rath's tripod) and the Narayana dasa of the rasi chart, with every other dasa calculation (Ashtottari, Kendradi, Sudasa, Drig, Kalachakra, the Niryaana Shoola and Shoola dasas, the Narayana dasas of the vargas) and today's transits at less weight: ${C.spread}.`));
  const ul = mk("ul", "dvotes");
  C.votes.forEach(([what, sc, , id, r]) => { const li = mk("li", "", what + ": "); li.append(toneTag(sc >= 1 ? "good" : sc <= -0.5 ? "hard" : "mixed"));
    if (id !== undefined) li.append(mk("span", "muted", ` ${what.includes(chart.planets[id].name) ? "" : chart.planets[id].name + " "}${chart.real[id].score}%, ${chart.real[id].verdict}`), roleTags([id], false));
    else if (r !== undefined) li.append(mk("span", "muted", " (" + rasiStrength(chart, engine.tables, r).text.replace(/[()]/g, "") + ")")); ul.append(li); });
  top.append(ul);
  { // The strength of the grahas whose periods run now, by the weight of each period.
    const run = C.votes.filter((v) => v[3] !== undefined), w = run.reduce((s, v) => s + v[2], 0);
    if (w) {
      const S = Math.round(run.reduce((s, v) => s + chart.real[v[3]].score * v[2], 0) / w), ids = [...new Set(run.map((v) => v[3]))], nm = (l) => l.map((i) => chart.planets[i].name).join(", ");
      const st = ids.filter((i) => chart.real[i].score >= 70), wk = ids.filter((i) => chart.real[i].score < 45);
      top.append(mk("p", "", `Strength of the grahas ruling this time: ${S}% together, ${strengthWord(S)}. ${st.length ? `What ${nm(st)} promise${st.length > 1 ? "" : "s"} comes fully. ` : ""}${wk.length ? `${nm(wk)} ${wk.length > 1 ? "are" : "is"} weak, so the good ${wk.length > 1 ? "they promise" : "it promises"} comes only in part and needs more effort. ` : ""}${S >= 70 ? "The good side of this period can be used with confidence, and its troubles are borne well." : S >= 45 ? "Good and hard results both come in fair measure." : "Take on less, and give more care to health, money and relationships than the tones alone suggest."}`));
    }
  }
  if (C.byArea.length) {
    top.append(mk("p", "note", "By area of life: the Vimsottari reading of the area (Life story, from the rasi chart and the area's divisional chart) with the Narayana dasa of that divisional chart (§18.5)."));
    const tb = mk("table", "darea"), hr = mk("tr");
    ["Area", "Vimsottari", `Narayana of the varga`, "Together"].forEach((x) => hr.append(mk("th", "", x)));
    tb.append(hr);
    C.byArea.forEach((a) => {
      const area = (chart.areas || []).find((x) => x.key === a.key), tr = mk("tr");
      tr.append(mk("td", "", area ? area.name : a.what));
      const td1 = mk("td"); if (a.vimsottari) td1.append(toneTag(a.vimsottari)); else td1.textContent = "quiet";
      const td2 = mk("td"); td2.append(toneTag(a.narayana), mk("span", "muted", ` D${a.n}`));
      const td3 = mk("td"); td3.append(toneTag(a.tone)); if (!a.agree) td3.append(mk("span", "muted", " (they differ)"));
      tr.append(td1, td2, td3); tb.append(tr);
    });
    top.append(tb);
  }
  if (D.health.notes.length) top.append(mk("p", "", `Health: ${D.health.notes.join("; ")}. ${D.health.sensitive ? "Several markers meet now, so this is a time to look after health with extra care, keep check-ups and do the remedies." : "A time to look after health a little more; on its own it means little."}`));
  top.append(mk("p", "note", `Each dasa system is read by ${PVR16}'s rules, retold in our own words; putting them side by side and weighing them (Vimsottari mahadasa and Narayana dasa counted fully, antardasas a little less, the Vimsottari pratyantardasa least) is this site's own step. The Narayana dasa is judged by the Real strength of its lord and of the grahas in the rasi; in Kendradi dasa, Sudasa, Kalachakra dasa and the Narayana dasas of the vargas that strength counts a little, which is also the site's step; for Drigdasa it is only shown. In the Shoola dasas a strong maraka or malefic asks for more care, and a weak one never makes the warning milder. When the systems disagree, both kinds of results tend to show, each in its own matters.`));
  f.append(top);
  // 2. Vimsottari by Rath's tripod
  const V = D.vr, ch = D.choice;
  if (V) {
    f.append(mk("h3", "ysub", "Vimsottari dasa by Rath's tripod of life (§16.5.3)"));
    const box = mk("div", "olist");
    const which = `from the birth star, as everywhere on this site${ch.general === 5 ? `. For general results the book would start this chart from the 5th (utpanna) star, ${ch.stars[5].name}: ${ch.generalWhy}` : ""}`;
    box.append(mk("p", "note", `This reading uses the Vimsottari dasa ${which}. For questions of longevity the book starts it from the ${ch.longevity === 1 ? "birth star" : ch.longevity + "th star (" + ch.stars[ch.longevity].name + ")"} here (the strongest of the rasis of Chandra and the 4th and 8th stars, where marakas and malefics aspecting a rasi add to it; scores ${ch.longevityWhy}). The mahadasa is judged from Surya, the antardasa from Chandra (and from the mahadasa lord), the pratyantardasa from the Lagna; Ravi yogas give their results in the mahadasa, Chandra yogas in the antardasa, raja yogas mostly in the pratyantardasa.`));
    const item = (label, x, extra) => {
      const d = mk("div", "oitem now");
      const hh = mk("h4", "", `${label}: ${x.name} `); hh.append(toneTag(x.read.tone), roleTags([x.lord], false));
      d.append(hh, mk("p", "dates", x.start_date ? `${x.start_date} to ${x.end_date}` : `until ${engine.dateOf(x.end)}`), mk("p", "", x.read.text));
      if (extra) d.append(mk("p", "", extra));
      return d;
    };
    box.append(item("Mahadasa", V.maha), item("Antardasa", V.bhukti, V.bhukti.fromMaha));
    if (V.pd) box.append(item("Pratyantardasa", V.pd));
    if (V.marakaNow) box.append(mk("p", "note", `Both ${V.maha.name} and ${V.bhukti.name} are marakas in this chart (lords of H2 or H7, or malefics in them). The book uses such periods only with the longevity variation and many other checks; this is not a prediction of death, only a time to look after health.`));
    f.append(box);
  }
  return f;
}
// Longevity tools (PVR ch. 14, with the ayur dasas of ch. 22-23): the Longevity tab of Life areas.
function longevityView() {
  const LV = chart.dasas.lv, RD = chart.rdasas;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const d = mk("div", "oitem");
  const pr = LV.pairs.map((p) => `${p.what}: ${RASIS[p.a]} and ${p.b == null ? "?" : RASIS[p.b]}, ${p.span || "?"} life`).join("; ");
  d.append(mk("p", "", `Marakas: ${LV.marakas.map(describeMaraka).join("; ")}${LV.maybe.length ? `; also possibly ${LV.maybe.map(describeMaraka).join("; ")}` : ""}. Maraka sthanas: ${RASIS[LV.sthanas[0]]} (H2) and ${RASIS[LV.sthanas[1]]} (H7).`),
    mk("p", "", `Aditya Guruji takes the marakas by the kind of Lagna: for a ${LV.byKind.kind} Lagna the lords of H${LV.byKind.houses.join(" and H")}, here ${LV.byKind.ids.map((id) => `${chart.planets[id].name} (Real strength ${chart.real[id].score}%, ${chart.light[id].label.toLowerCase()})`).join(" and ")}. By his rule such a graha with good light first gives great good; their periods call for care with health.`),
    mk("p", "", `Rudra: ${chart.planets[LV.rudra].name} (${LV.rudraWhy})${LV.rudras.length > 1 ? `, and also ${chart.planets[LV.rudras[1]].name}, the weaker, which is afflicted` : ""}; the Trishoola rasis are ${LV.trishoola.map((x) => RASIS[x]).join(", ")}.${LV.mahesh != null ? ` Maheswara, who shows the soul's way to liberation: ${chart.planets[LV.mahesh].name} (${LV.maheshWhy}).` : ""}`),
    mk("p", "", `Method of three pairs: ${pr}. Together: ${LV.three.span ? `${LV.three.span} life (${SPAN_YEARS[LV.three.span]}${LV.three.years ? `; Parasara's full span for this case ${LV.three.years} years` : ""}), as ${LV.three.how}` : "not known"}. The eighth lord method (from ${RASIS[LV.eighth.ref]}, the stronger of the Lagna and the 7th; its 8th lord ${chart.planets[LV.eighth.lord].name} is in the ${LV.eighth.house}${({ 1: "st", 2: "nd", 3: "rd" }[LV.eighth.house] || "th")} from it) gives ${LV.eighth.span} life.`),
    mk("p", "note", `After ${PVR14}, in our own words. The book stresses that these methods are not infallible (in its own exercise one method failed) and that this knowledge must never be used to frighten anyone: an ethical reading only advises care before sensitive periods and suggests remedies.`));
  const AY = RD && RD.ayur;
  if (AY) {
    const ns = RD.nsNow, sd = RD.sdNow;
    const careNs = AY.ns.mahas.filter((m) => m.key).map((m) => `${m.name} (${m.start_date.slice(0, 4)}–${m.end_date.slice(0, 4)})`);
    const careSd = AY.marked.filter((m) => !m.spared).map((m) => `${m.name} (${m.start_date.slice(0, 4)}–${m.end_date.slice(0, 4)})`);
    d.append(mk("p", "", `The book's ayur dasas (ch. 22–23): Niryaana Shoola dasa runs from ${RASIS[AY.ns.seed]} (the stronger of H2 and H8), now ${ns ? `${ns.name} (${ns.start_date} to ${ns.end_date})${ns.why.length ? ", " + ns.why.join(", ") : ""}` : "past its 96 years"}; Shoola dasa runs from ${RASIS[AY.sd.seed]}, now ${sd ? `${sd.name} (${sd.start_date} to ${sd.end_date})${sd.why.length ? ", " + sd.why.join(", ") : ""}` : "past its 108 years"}.`),
      mk("p", "", AY.span ? `In the ${AY.span}-life span of the three pairs, the periods that most call for care with health are, by Niryaana Shoola dasa, ${careNs.length ? careNs.join(", ") : "none (no Trishoola dasa falls in the span)"}, and by Shoola dasa ${careSd.length ? careSd.join(", ") : "none"}.` : "The span by three pairs is not known, so no period is singled out."),
      mk("p", "note", "These dasas are what the book uses to time the end of life. The site shows them only as periods for extra care, check-ups and remedies: the book itself calls its methods the tip of an iceberg, its examples need judgement to choose among several candidates, and none of this can tell anyone when a life will end. See the Shoola dasas tab of the Dasas section for all the periods."));
  }
  return d;
}
function narayanaTable() {
  const D = chart.dasas, f = document.createDocumentFragment(), now = D.t;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  f.append(mk("p", "note", `Narayana dasa of the rasi chart (${PVR16.replace("ch. 16–18", "ch. 18")}; calculated as PyJHora does). It starts from ${RASIS[D.nd.seed]}; the dasa years come from where each rasi's lord sits, and the second cycle gives each rasi the rest of its 12 years. Each dasa has 12 equal antardasas. The tone of a dasa comes from the book's rules for the dasa lagna, the Real strength of its lord (the key to the dasa) and, at half that weight, of the grahas in the rasi. Tap a dasa to see them.`));
  f.append(roleKey());
  D.nd.mahas.forEach((m) => {
    if (m.years === 0) return;
    const cur = m.start <= now && now < m.end;
    const det = mk("details", "maha" + (cur ? " cur" : "")); det.open = cur;
    det.append(mk("summary", "", `${m.name} dasa, ${m.years} years (${m.start_date} – ${m.end_date})${m.cycle === 2 ? ", second cycle" : ""} `));
    const X = narayanaReading(chart, engine.tables, D.nd, (m.start + m.end) / 2);
    det.firstChild.append(mk("span", "dtone t-" + X.tone, TONE_WORD[X.tone]), rasiRoleTag(m.rasi));
    const body = mk("div", "body");
    body.append(mk("p", "", `Strength: ${X.strength.text}. ${X.rules.lord !== X.strength.lord ? `The dasa lagna is ${RASIS[X.DL]}, whose lord ${chart.planets[X.rules.lord].name} is at ${chart.real[X.rules.lord].score}% (${chart.real[X.rules.lord].verdict}). ` : ""}${X.rules.lordText}`));
    if (X.rules.good.length) body.append(mk("p", "", `For it: ${X.rules.good.join("; ")}.`));
    if (X.rules.bad.length) body.append(mk("p", "", `Against it: ${X.rules.bad.join("; ")}.`));
    m.antars.forEach((a) => body.append(mk("p", a.start <= now && now < a.end ? "bk cur" : "bk", `${a.name}: ${a.start_date} – ${a.end_date}${a.start <= now && now < a.end ? "  ← running now" : ""}`)));
    det.append(body); f.append(det);
  });
  return f;
}
// A rasi dasa as tappable mahadasas with their antardasas; note(m) adds a line to a dasa's heading.
function rasiDasaList(mahas, now, note = () => "") {
  const f = document.createDocumentFragment();
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  mahas.forEach((m) => {
    const cur = m.start <= now && now < m.end;
    const det = mk("details", "maha" + (cur ? " cur" : "")); det.open = cur;
    const yrs = m.left != null ? `${m.left.toFixed(2)} of ${m.years} years left at birth` : `${+m.years.toFixed(2)} years`;
    det.append(mk("summary", "", `${m.name} dasa, ${yrs} (${m.start_date} – ${m.end_date})${m.cycle === 2 ? ", second cycle" : ""}${note(m) ? " · " + note(m) : ""} `));
    if (m.tone) det.firstChild.append(mk("span", "dtone t-" + m.tone, TONE_WORD[m.tone]), rasiRoleTag(m.rasi)); // the Shoola dasas say it in their own notes
    const body = mk("div", "body");
    body.append(mk("p", "", `Strength: ${rasiStrength(chart, engine.tables, m.rasi).text}.`));
    if (m.facts && m.facts.good.length) body.append(mk("p", "", `For it: ${m.facts.good.join("; ")}.`));
    if (m.facts && m.facts.bad.length) body.append(mk("p", "", `Against it: ${m.facts.bad.join("; ")}.`));
    if (m.heavy && m.why.length) body.append(mk("p", "", "A strong maraka or malefic is among them, so this period asks for a little more care with health."));
    m.antars.forEach((a) => body.append(mk("p", a.start <= now && now < a.end ? "bk cur" : "bk", `${a.name}: ${a.start_date} – ${a.end_date}${a.start <= now && now < a.end ? "  ← running now" : ""}`)));
    det.append(body); f.append(det);
  });
  return f;
}
function kendradiTables() {
  const RD = chart.rdasas, f = document.createDocumentFragment(), now = RD.t;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const dir = (d) => (d === 1 ? "forward" : "backward");
  f.append(mk("h3", "ysub", "Lagna Kendradi rasi dasa (ch. 19)"),
    mk("p", "note", `From ${RASIS[RD.kd.seed]}, the stronger of the Lagna and the 7th (rule ${RD.kd.rule} of §15.5.2), going ${dir(RD.kd.dir)}: first the kendras from it, then the panapharas, then the apoklimas. The book ties this order to Lakshmi, so the dasa shows periods of prosperity. Dasa years as in Narayana dasa. The book gives no antardasa rule here; the site uses Narayana dasa's, and a second cycle of the remaining years as in Narayana dasa.`),
    rasiDasaList(RD.kd.mahas, now));
  f.append(mk("h3", "ysub", "Sudasa (ch. 20)"),
    mk("p", "note", `From Sree Lagna (${RASIS[RD.su.SL.sign]} ${RD.su.SL.deg.toFixed(2)}°: the Lagna moved on by as much of the zodiac as Chandra has run of its nakshatra), going ${dir(RD.su.dir)} through the kendras, panapharas and apoklimas from it. Only the part of the first dasa that Sree Lagna has still to cross in its rasi is left at birth. The book counts Sudasa the better dasa for money, power and status: dasas of the rasis holding, opposite or aspecting the hora lagna bring wealth, those of the ghatika lagna power, upachayas from the arudha lagna rising status, and the 8th and 12th from it setbacks. Antardasas and the second cycle as above.`),
    rasiDasaList(RD.su.mahas, now));
  f.append(mk("h3", "ysub", "Drigdasa (ch. 21)"),
    mk("p", "note", "Three groups: the 9th, 10th and 11th houses, each followed by the three rasis it aspects, taken forward from an odd-footed house and backward from an even-footed one. It shows the growth of spiritual vision: the dasas of the arudha lagna (renunciation, where the chart has yogas for it) and of rasis aspecting it (outer activities), of the Lagna and the 7th (inner awakening), of rasis holding or aspecting A5 (mantra practice), of the rasi of A8 (yogic practice) and of the rasi of Ketu (steps toward liberation). Dasa years as in Narayana dasa; antardasas and the second cycle as above."),
    rasiDasaList(RD.dg.mahas, now));
  return f;
}
function shoolaTables() {
  const RD = chart.rdasas, AY = RD.ayur, f = document.createDocumentFragment(), now = RD.t;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  f.append(mk("p", "note", `The book's two ayur (longevity) dasas (${PVR19.replace("ch. 19–24", "ch. 22–23")}), in our own words. The book uses them to time the end of life and warns that what it teaches is only the beginning of the subject. The site marks the rasis its rules single out only as periods for extra care with health, never as a date of death; the longevity span is the method of three pairs (${AY.span || "not known"} life here).`));
  f.append(mk("h3", "ysub", "Niryaana Shoola dasa (ch. 22)"),
    mk("p", "note", `From ${RASIS[AY.ns.seed]}, the stronger of H2 and H8 (rule ${AY.ns.rule} of §15.5.2), going ${AY.ns.dir === 1 ? "forward" : "backward"}${chart.planets[6].sign === AY.ns.seed ? " (Shani in it makes it forward)" : ""}; movable rasis 7 years, fixed 8, dual 9. It follows the movement of life (praana): the dasas of the Trishoola rasis (${AY.lv.trishoola.map((r) => RASIS[r]).join(", ")}, the trines from Rudra) and of strong maraka rasis are the sensitive ones, chiefly the Trishoola dasa that falls in the longevity span. Antardasas by Narayana dasa's rule, as the author suggests.`),
    rasiDasaList(AY.ns.mahas, now, (m) => [m.why.join(", "), m.inSpan && m.why.length ? "in the span" : ""].filter(Boolean).join("; ")));
  f.append(mk("h3", "ysub", "Shoola dasa (ch. 23)"),
    mk("p", "note", `From ${RASIS[AY.sd.seed]}, the stronger of the Lagna and the 7th, always forward, 9 years each; 12 antardasas of 9 months from the stronger of the dasa rasi and its 7th. It shows Shiva's steady force and brings illness, suffering and the troubles of relatives. The sensitive dasas, after the author's own findings: the arudha lagna (${RASIS[AY.AL]}) and its trines, and the 3rd and 8th from it when malefics or marakas join or aspect them; a rasi with or aspected by the atma karaka or Guru is usually spared. Short life looks to dasas 1–4, middle to 5–8, long to 9–12.`),
    rasiDasaList(AY.sd.mahas, now, (m) => [m.why.join(", "), m.spared, m.inSpan && m.why.length ? "in the span" : ""].filter(Boolean).join("; ")));
  f.append(mk("h3", "ysub", "Shoola dasas of relatives (§23.5)"),
    mk("p", "note", "For a relative, Shoola dasa starts from the stronger of the house that stands for them and its 7th; its dasas of the trines from the relative's sthira karaka and from the arudha of that house are the times when the relative's health needs care. Shown with the same caution as above."));
  AY.relatives.forEach((x) => {
    const hard = x.d.mahas.filter((m) => m.why.length).map((m) => `${m.name} ${m.start_date.slice(0, 4)}–${m.end_date.slice(0, 4)}`);
    f.append(mk("p", "", `${x.name} Shoola dasa (the ${x.who}, from H${x.house}: ${RASIS[x.d.seed]} first): sensitive dasas ${hard.length ? hard.join(", ") : "none"} (trines from ${chart.planets[x.karaka].name} in ${RASIS[chart.planets[x.karaka].sign]} and from A${x.house} in ${RASIS[x.A]}).`));
  });
  return f;
}
function kalachakraTable() {
  const RD = chart.rdasas, K = RD.kc, f = document.createDocumentFragment(), now = RD.t;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const STAR = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
  f.append(mk("p", "note", `Kalachakra dasa (${PVR19.replace("ch. 19–24", "ch. 24")}), which Parasara called the most respected dasa. Chandra is in ${STAR[K.nak]} pada ${K.pada + 1}, a ${K.savya ? "savya (zodiacal)" : "apasavya (anti-zodiacal)"} star; its nine rasis are ${K.seq.map((r) => RASIS[r]).join(", ")} (paramayush ${K.param} years). Chandra had run ${(K.done * 100).toFixed(1)}% of the pada, so that share of the ${K.param} years was over at birth and ${RASIS[K.seq[K.first]]} dasa had ${K.left.toFixed(2)} years left. Years by the rasi's lord: Simha 5, Kataka 21, Mangal's rasis 7, Budha's 9, Guru's 10, Shukra's 16, Shani's 4. Each dasa has nine antardasas from its own rasi onward, in proportion to their years. Deha rasi ${RASIS[K.deha]}, jeeva rasi ${RASIS[K.jeeva]}. The book prefers 360-day years for this nakshatra dasa; the site uses solar years, as for its other dasas.`));
  f.append(rasiDasaList(K.mahas, now, (m) => (m.gati ? { lion: "lion's leap", monkey: "monkey's leap", frog: "frog's leap" }[m.gati] : "")));
  f.append(mk("p", "note", "Reading (§24.3): a dasa gives the natural results of its rasi, of the houses and grahas in it in the divisional chart of the matter (D10 for career, D24 for learning and so on) and of its lord; rasis with 30 or more SAV rekhas in that chart give their best. A dasa reached by a leap (lion, monkey or frog) brings the special results the book lists for it."));
  return f;
}
function ashtottariTable() {
  const D = chart.dasas, A = D.ash, f = document.createDocumentFragment(), now = D.t;
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  f.append(mk("p", "note", `Ashtottari dasa (${PVR16.replace("ch. 16–18", "ch. 17")}): 108 years, from the arc of the zodiac that holds Chandra; ${A.balance.name} dasa had ${A.balance.years.toFixed(2)} years left at birth. The antardasas begin with the next lord and end with the dasa lord, as the book gives them (PyJHora's default starts with the dasa lord). The tone of a period comes from the Real strength of its lord and from its functional nature for this Lagna; the antardasa is judged by its own lord. The book gives no results for each pair of lords here, so there are none to sort.`), roleKey());
  const tone = (id) => { const s = grahaDasaScore(chart, engine.tables, id), t = s >= 1 ? "good" : s <= -0.5 ? "hard" : "mixed"; return mk("span", "dtone t-" + t, TONE_WORD[t]); };
  A.mahas.forEach((m) => {
    const cur = m.start <= now && now < m.end;
    const det = mk("details", "maha" + (cur ? " cur" : "")); det.open = cur;
    det.append(mk("summary", "", `${m.name} mahadasa, ${m.years} years (${m.start_date} – ${m.end_date}) `));
    det.firstChild.append(tone(m.lord), roleTags([m.lord], false));
    const body = mk("div", "body");
    body.append(mk("p", "", `${m.name}: ${strengthSays(chart, m.lord)}. ${functionalNote(m.lord, m.lord) || ""}`));
    m.antars.forEach((a) => { const p = mk("p", a.start <= now && now < a.end ? "bk cur" : "bk", `${m.name}–${a.name}: ${a.start_date} – ${a.end_date} · ${a.name} ${chart.real[a.lord].score}%, ${chart.real[a.lord].verdict} `);
      p.append(tone(a.lord), roleTags([a.lord], false)); if (a.start <= now && now < a.end) p.append("  ← running now"); body.append(p); });
    det.append(body); f.append(det);
  });
  return f;
}

// ------------------------------------------------------------------ ashtakavarga
// After P.V.R. Narasimha Rao ch. 12 (ashtakavarga.js): a grid, chakras as in the book's Chart 11, the prastara and the
// sodhita BAV with the pindas, for the rasi chart or any divisional chart; the readings are from the rasi chart.
let avView = "grid", avVarga = 1, avGraha = 0;
document.querySelectorAll("#avtabs button").forEach((b) => (b.onclick = () => {
  document.querySelectorAll("#avtabs button").forEach((c) => { c.classList.toggle("on", c === b); c.setAttribute("aria-selected", c === b); });
  avView = b.dataset.av; drawAshtakavarga();
}));
$("#avvarga").append(...VARGAS.map(([n, nm]) => { const o = document.createElement("option"); o.value = n; o.textContent = `D${n} ${nm}`; return o; }));
$("#avvarga").onchange = (e) => { avVarga = Number(e.target.value); drawAshtakavarga(); };
const savColor = (v) => ({ strong: "#2b8a3e", average: "#d69e00", weak: "#c92a2a" }[savLevel(v)]);
const bavShade = (v) => `rgba(59,53,96,${(v / 8 * 0.42).toFixed(3)})`;
const SI_CELL = { 11: [1, 1], 0: [1, 2], 1: [1, 3], 2: [1, 4], 3: [2, 4], 4: [3, 4], 5: [4, 4], 6: [4, 3], 7: [4, 2], 8: [4, 1], 9: [3, 1], 10: [2, 1] };
function drawAshtakavarga() {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const av = avVarga === 1 ? chart.av : chartAshtakavarga(chart, avVarga);
  const bh = Array.from({ length: 12 }, (_, i) => (av.lagna + i) % 12);
  const G = [...chart.planets.slice(0, 7).map((p) => ({ name: p.name, short: p.short, color: p.color, sign: av.signs[p.id] })),
    { name: "Lagna", short: "Lg", color: LAGNA_RED, sign: av.lagna }];
  const here = (sg) => G.filter((g) => g.sign === sg);
  $("#avname").textContent = avVarga === 1 ? "Rasi chart (D1)." : `D${avVarga} ${VARGAS.find((v) => v[0] === avVarga)[1]}: ${VARGAS.find((v) => v[0] === avVarga)[2]}. Its Lagna is ${RASIS[av.lagna]}; the bhavas below are counted from it.`;
  const host = $("#avview"), f = document.createDocumentFragment();
  const head = (first, extra) => {
    const th = mk("thead"), hr = mk("tr");
    hr.append(mk("th", "gh", first));
    bh.forEach((sg, i) => { const c = mk("th", "", `H${i + 1}`); c.append(mk("small", "", RASIS[sg])); hr.append(c); });
    if (extra) hr.append(mk("th", "", extra));
    th.append(hr); return th;
  };
  const nameCell = (g) => { const td = mk("td", "gh"), b = mk("b", "", g.name); b.style.color = g.color; td.append(b); return td; };
  if (avView === "grid" || avView === "sodhita") {
    const rows = avView === "grid" ? av.bav : av.sodhita, t = mk("table", "agrid avgrid"), body = mk("tbody");
    t.append(head("Graha", "Total"));
    rows.forEach((row, g) => {
      const tr = mk("tr", g === 7 ? "lg" : ""); tr.append(nameCell(G[g]));
      bh.forEach((sg, i) => {
        const v = row[sg], on = G[g].sign === sg, td = mk("td", on ? "occ" : "", String(v));
        td.style.background = bavShade(v); if (v / 8 * 0.42 > 0.25) td.style.color = "#fff";
        td.title = `${G[g].name}: ${v} rekha${v === 1 ? "" : "s"} in H${i + 1} ${RASIS[sg]}${on ? ` (${G[g].name} is here)` : ""}`;
        tr.append(td);
      });
      tr.append(mk("td", "", String(row.reduce((x, y) => x + y, 0)))); body.append(tr);
    });
    if (avView === "grid") {
      const tr = mk("tr", "sav"), th = mk("td", "gh", "SAV"); th.style.color = "inherit"; tr.append(th);
      bh.forEach((sg, i) => { const v = av.sav[sg], td = mk("td", "", String(v)); td.style.background = savColor(v); td.title = `SAV ${v} in H${i + 1} ${RASIS[sg]}: ${savLevel(v)}`; tr.append(td); });
      const tot = mk("td", "", "337"); tot.style.background = "#3b3560"; tr.append(tot); body.append(tr);
    }
    t.append(body);
    const w = mk("div", "gridwrap"); w.append(t); f.append(w);
    if (avView === "sodhita") {
      const pt = mk("table", "avpt"), r0 = mk("tr");
      ["", ...G.map((g) => g.name)].forEach((x) => r0.append(mk("th", "", x))); pt.append(r0);
      [["Rasi pinda", av.rasi], ["Graha pinda", av.graha], ["Sodhya pinda", av.sodhya]].forEach(([n, v]) => {
        const tr = mk("tr"); tr.append(mk("th", "", n)); v.forEach((x) => tr.append(mk("td", "", String(x)))); pt.append(tr);
      });
      const w2 = mk("div", "gridwrap"); w2.append(pt);
      f.append(w2, mk("p", "note", "The SoAV and the sodhya pindas are used for timing events in transit (PVR §12.7). The book gives the pindas of the seven grahas; PyJHora also works one out for the Lagna, the same way."));
    }
  } else if (avView === "chakra") {
    // South Indian layout, as the book draws its Chart 11: the SAV, then one chakra per BAV.
    const chakra = (title, sub, val, color, marks, big) => {
      const c = mk("div", "avck" + (big ? " big" : ""));
      for (let sg = 0; sg < 12; sg++) {
        const v = val(sg), d = mk("div", "", String(v)), [r, col] = SI_CELL[sg];
        d.style.gridRow = r; d.style.gridColumn = col; d.prepend(mk("small", "", RASIS[sg].slice(0, 3)));
        color(d, v); d.title = `${title}: ${v} in ${RASIS[sg]}`;
        const m = marks(sg); if (m.length) { const i = mk("i"); m.forEach((g, k) => { const s = mk("span", "", (k ? " " : "") + g.short); s.style.color = g.color; i.append(s); }); d.append(i); }
        c.append(d);
      }
      const mid = mk("div", "mid", title); mid.append(mk("span", "", sub)); c.append(mid);
      return c;
    };
    const box = mk("div", "avchakras");
    box.append(chakra("SAV", `${avVarga === 1 ? "D1" : "D" + avVarga} · 337`, (sg) => av.sav[sg], (d, v) => { d.style.background = savColor(v); d.style.color = "#fff"; d.querySelector("small").style.color = "#fff"; }, here, true));
    G.forEach((g, k) => box.append(chakra(`${g.name}'s BAV`, `total ${av.bav[k].reduce((x, y) => x + y, 0)}`, (sg) => av.bav[k][sg],
      (d, v) => { d.style.background = bavShade(v); if (v / 8 * 0.42 > 0.25) { d.style.color = "#fff"; d.querySelector("small").style.color = "#eee"; } },
      (sg) => (g.sign === sg ? [g] : []))));
    f.append(box, mk("p", "note", "Each chakra is laid out South Indian style, Meena at top left and Mesha next to it. The small letters show where the graha (or, in the SAV, every graha and the Lagna) sits."));
  } else {
    // Prastara: which of the eight references give the chosen graha a rekha in each rasi (book, Table 27).
    const bar = mk("div", "tabs subtabs");
    G.forEach((g, k) => { const b = mk("button", k === avGraha ? "on" : "", g.name); b.type = "button"; b.onclick = () => { avGraha = k; drawAshtakavarga(); }; bar.append(b); });
    const t = mk("table", "agrid avgrid avpav"), body = mk("tbody");
    t.append(head(`From (${G[avGraha].name}'s PAV)`));
    G.forEach((ref, r) => {
      const tr = mk("tr"); tr.append(nameCell(ref));
      bh.forEach((sg, i) => { const on = av.prastara[avGraha][r][sg] === 1, td = mk("td", on ? "on" : "", on ? "●" : "·"); td.title = `${G[avGraha].name} ${on ? "is" : "is not"} benefic in H${i + 1} ${RASIS[sg]} from ${ref.name} (${ref.name} in ${RASIS[ref.sign]})`; tr.append(td); });
      body.append(tr);
    });
    const tr = mk("tr", "sav"), th = mk("td", "gh", "BAV"); th.style.color = "inherit"; tr.append(th);
    bh.forEach((sg) => { const v = av.bav[avGraha][sg], td = mk("td", "", String(v)); td.style.background = { favourable: "#2b8a3e", neutral: "#d69e00", unfavourable: "#c92a2a" }[bavLevel(v)]; tr.append(td); });
    body.append(tr); t.append(body);
    const w = mk("div", "gridwrap"); w.append(t);
    f.append(bar, w, mk("p", "note", "A dot means the graha is benefic in that rasi counted from that reference; each column adds up to the BAV below it. The prastara lets a transit be judged by its exact references, for example Guru benefic from Shukra or the Dara karaka for marriage (PVR §12.6)."));
  }
  host.replaceChildren(f);
  // Readings, always from the rasi chart.
  const D1 = chart.av, R = savReadings(D1, RASIS), r = document.createDocumentFragment();
  const list = (lv) => R.rows.filter((x) => x.level === lv).map((x) => `H${x.house} (${x.bindus})`).join(", ") || "none";
  r.append(mk("h3", "ysub", "The bhavas by the SAV (rasi chart)"));
  r.append(mk("p", "muted", `Strong (30 or more): ${list("strong")}. Average (25–29): ${list("average")}. Weak (under 25): ${list("weak")}.`));
  const ul = mk("ul");
  [...R.items.filter((x) => x.good), ...R.items.filter((x) => !x.good)].forEach((x) => { const li = mk("li", "", x.text); if (!x.good) li.style.color = "#8a2b2b"; ul.append(li); });
  ul.append(mk("li", "", R.balance));
  r.append(ul);
  r.append(mk("h3", "ysub", "Each graha by its own BAV"));
  const ug = mk("ul");
  natalBav(D1, RASIS).forEach((x) => { const li = mk("li", "", x.text); if (x.level === "unfavourable") li.style.color = "#8a2b2b"; ug.append(li); });
  r.append(ug);
  r.append(mk("h3", "ysub", "Areas of life in the divisional charts"));
  r.append(mk("p", "note", "PVR reads A.B. Vajpayee's career from the SAV of his D-10 (Example 39): his D1 Lagna and 10th were only average, but the D-10 Lagna had 35 rekhas and its Arudha Lagna over 30, which explains his success, while a strong 8th house in the D-10 explains his long struggle. Here each area is read the same way from its divisional chart."));
  const ua = mk("ul");
  chart.avAreas.forEach((a) => { const li = mk("li", "", a.text); if (a.lean === "weak") li.style.color = "#8a2b2b"; ua.append(li); });
  r.append(ua);
  const mr = muhurtaRasis(D1);
  r.append(mk("h3", "ysub", "For a muhurta"));
  r.append(mk("p", "", mr.length ? `Rasis with 30 or more rekhas in this SAV: ${mr.map((s) => `${RASIS[s]} (${D1.sav[s]})`).join(", ")}. For a wedding, a house-warming or another important start, choose a time when the Lagna, Chandra and Surya are in these rasis (PVR §12.4).`
    : "No rasi has 30 or more rekhas in this SAV, so for a muhurta prefer the rasis with the most rekhas for the Lagna, Chandra and Surya (PVR §12.4)."));
  r.append(mk("p", "note", `Transits of Shani, Guru, Rahu and Ketu are weighed by these rekhas under The last 6 months and the coming year. Readings summarised from ${PVR12}, in our own words.`));
  $("#avread").replaceChildren(r);
}

// ------------------------------------------------------------------ functional nature (PVR ch. 13, functional.js)
const NATURE_COLOR = { benefic: "#2b8a3e", neutral: "#8a8170", malefic: "#c92a2a" };
function drawFunctional() {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const t = $("#ftable"), head = mk("tr");
  ["Graha", "Owns", "Natural", "Functional", "Yogakaraka", "Yogada", "Baadhaka for"].forEach((x) => head.append(mk("th", "", x)));
  const owners = engine.tables.house_owners, L = chart.lagna.sign, ben = new Set(chart.found.benefics);
  const rows = [head];
  chart.fa.forEach((f) => {
    const tr = mk("tr"), owns = [];
    for (let h = 1; h <= 12; h++) if (owners[(L + h - 1) % 12] === f.id) owns.push(`H${h}`);
    const b = mk("b", "", f.name); b.style.color = chart.planets[f.id].color; const c0 = mk("td"); c0.append(b); tr.append(c0);
    tr.append(td(owns.join(", ") || "–"), td(ben.has(f.id) ? "benefic" : "malefic"));
    const fc = td(f.nature || "not in Table 30"); if (f.nature) { fc.style.color = NATURE_COLOR[f.nature]; fc.style.fontWeight = "600"; } tr.append(fc);
    tr.append(td(f.yogakaraka ? "yes" : ""), td([f.yogadaMoney && "money", f.yogadaPower && "power"].filter(Boolean).join(", ")), td(f.baadhakaFor.map((h) => `H${h}`).join(", ")));
    rows.push(tr);
  });
  t.replaceChildren(...rows);
  const f = document.createDocumentFragment(), adj = (x) => genderize(x, chart.input.sex || "").text;
  const sec = (title, items) => { f.append(mk("h3", "ysub", title)); const ul = mk("ul"); items.forEach((x) => { const li = mk("li", "", adj(x.text)); if (x.tone < 0 || x.lean === "hard") li.style.color = "#8a2b2b"; ul.append(li); }); f.append(ul); };
  sec("Placements, yogakaraka, yogada and the Lagna's baadhaka", chart.faRead);
  sec("Baadhakas in the divisional charts", chart.areaBaadhakas);
  sec("Family members", chart.relatives);
  $("#fread").replaceChildren(f);
}
// ------------------------------------------------------------------ avasthas (PVR ch. 15, avasthas.js)
function drawAvasthas() {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const head = mk("tr");
  ["Graha", "Bhava", "Age", "Alertness", "Mood", "Activity (Sayanaadi)", "Shows"].forEach((x) => head.append(mk("th", "", x)));
  const rows = [head];
  chart.avasthas.list.forEach((x) => {
    const tr = mk("tr"), b = mk("b", "", x.name); b.style.color = chart.planets[x.id].color; const c0 = mk("td"); c0.append(b); tr.append(c0);
    tr.append(td(`H${x.house}`), td(`${AGE[x.age][0]} (${AGE[x.age][1]})`), td(x.alert), td(x.moods.map((k) => `${k} (${MOODS[k].split(" (")[0]})`).join(", ")),
      td(x.sayana ? `${x.sayana}. ${SAYANAADI[x.sayana - 1]}` : "–"), td(x.strength ? `${x.strength} (${CHESHTA[x.strength][0]})` : "–"));
    if (x.moods.some((k) => k === "Kshudhita" || k === "Kshobhita")) tr.children[4].style.color = "#8a2b2b";
    rows.push(tr);
  });
  $("#avstable").replaceChildren(...rows);
  const g = nameSound(chart.input.name), picked = Number(chart.input.sound);
  $("#avsguess").textContent = picked ? `Sound ${picked} is chosen.`
    : g ? `From the name: “${g.sound}” is sound ${g.num}${g.sure ? "" : ` (taken as the ${g.sound === "sh" ? "palatal" : "dental"} ${g.sound}; choose another if it is not)`}.`
    : "Enter a name, or choose its first sound, to see how strongly each activity shows.";
  const ul = mk("ul"), adj = (t) => genderize(t, chart.input.sex || "").text;
  chart.avasthas.items.filter((i) => !/ is \S+ \(.*by age/.test(i.text)).forEach((i) => ul.append(mk("li", "", adj(i.text))));
  const f = document.createDocumentFragment();
  if (ul.children.length) { f.append(mk("h3", "ysub", "Readings from the avasthas")); f.append(ul); }
  else f.append(mk("p", "", "None of Parasara's special results of the activity states, and no ashamed or agitated graha in H5 or H7, applies to this chart."));
  $("#avsread").replaceChildren(f);
}
// ------------------------------------------------------------------ the Jaimini System (jaimini.js), one tab at a time
let jTab = "Predictions", jMethod = 1;
$("#jmethod").onchange = (e) => { jMethod = Number(e.target.value); if (chart) drawJaimini(); };
function drawJaimini() {
  const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  const J = jaimini(chart, engine.tables, engine, { method: jMethod }), adj = (t) => genderize(t, chart.input.sex || "").text;
  const chip = (tone) => mk("span", `dtone t-${tone}`, { good: "good", mixed: "mixed", hard: "hard" }[tone]);
  const line = (x) => { const li = mk("li"); if (x.tone) li.append(chip(x.tone)); li.append(adj(x.text)); if (x.why) li.append(mk("span", "why", x.why)); return li; };
  const table = (head, rows) => { const w = mk("div", "gridwrap"), t = mk("table"), h = mk("tr"); head.forEach((x) => h.append(mk("th", "", x))); t.append(h);
    rows.forEach((r) => { const tr = mk("tr"); r.forEach((c) => { const d = mk("td"); d.append(c); tr.append(d); }); t.append(tr); }); w.append(t); return w; };
  const graha = (id) => { const b = mk("b", "", PLANETS[id].name); b.style.color = PLANETS[id].color; return b; };
  const some = (ids) => ids.map((id) => PLANETS[id].name).join(", ") || "–";
  const rasi = (s) => `${RASIS[s]} (H${((s - chart.lagna.sign + 12) % 12) + 1})`;
  $("#jmethod").value = String(jMethod);
  $("#jmnote").textContent = J.seven === J.eight ? `${PLANETS[J.eight].name} is the Atma karaka by both methods.` : `The Atma karaka is ${PLANETS[J.eight].name} by eight karakas and ${PLANETS[J.seven].name} by seven, so the readings differ.`;

  const tabs = [["Predictions", () => {
    const f = document.createDocumentFragment(), AK = J.karakas[0], AmK = J.karakas[1], now = J.now;
    f.append(mk("p", "areasum", `Atma karaka ${AK.graha}, Karakamsa ${RASIS[J.KA]}, Amatya karaka ${AmK.graha}, Arudha Lagna ${RASIS[J.AL]}, Upapada ${RASIS[J.UL]}.`
      + (now.maha ? ` Running now: ${now.maha.name} Chara dasa, ${now.antar.name} antardasa (to ${now.antar.end_date}).` : "")));
    JAREAS.forEach((a) => { const xs = J.items.filter((x) => x.area === a); if (!xs.length) return; const ul = mk("ul"); xs.forEach((x) => ul.append(line(x))); f.append(mk("h4", "", a), ul); });
    return f;
  }], ["Karakas", () => {
    const f = document.createDocumentFragment();
    f.append(table(["Karaka", "Graha", "Degrees run", "Rasi (bhava)", "Dignity", "Navamsa", "Dignity there", "From AK", "From Karakamsa (D9)", ""],
      J.karakas.map((k) => [`${k.name} (${k.key})`, graha(k.id), `${k.deg.toFixed(2)}°`, rasi(k.sign), k.dignity, RASIS[k.sign9], k.dignity9, ord(k.fromAK), ord(k.fromKA), chip(k.tone)])));
    const ul = mk("ul"); J.karakas.forEach((k) => ul.append(line({ tone: k.tone, text: `${k.name}: ${k.graha} stands for ${k.of}.`, why: J.how(k) })));
    f.append(ul, mk("p", "note", `The karakas are ranked by degrees run in the rasi${jMethod === 1 ? "; Rahu is counted back from the end of his" : ""}. The Karakamsa is ${RASIS[J.KA]}, H${J.KAhouse} in the rasi chart.`));
    return f;
  }], ["Arudha padas", () => {
    const f = document.createDocumentFragment();
    f.append(table(["Pada", "Rasi (bhava)", "Grahas in it", "Rasi drishti from", "Lord", "From AL", ""],
      J.padas.map((p) => [p.key, rasi(p.sign), some(p.in), some(p.seen), `${PLANETS[p.lord].name}, ${p.lordDignity}`, ord(p.fromAL), chip(p.tone)])));
    const ul = mk("ul"); J.padas.forEach((p) => ul.append(line(p))); f.append(ul);
    return f;
  }], ["Raja yogas and argala", () => {
    const f = document.createDocumentFragment();
    f.append(mk("h4", "", "Jaimini raja yogas"));
    if (!J.yogas.length) f.append(mk("p", "", "None of the raja yogas checked here is in this chart."));
    J.yogas.forEach((y) => { const d = mk("div", "yoga"); d.append(mk("h4", "", `${y.name} (${y.level})`), mk("p", "", y.text)); f.append(d); });
    f.append(mk("p", "note", "Checked: pairs among the AK, AmK, PK, DK and the 5th lord, together or in rasi drishti; one graha on the Lagna, Hora Lagna and Ghatika Lagna; Chandra with Shukra; benefics in the 2nd, 4th and 5th, and malefics in the 3rd and 6th, from the AK; the AK's dignity in the navamsa."));
    f.append(mk("h4", "", "Argala (intervention)"));
    const ul = mk("ul");
    J.argala.forEach((a) => ul.append(line({ tone: a.tone, text: `${a.name} (${RASIS[a.sign]}): ${a.live.length ? a.live.map((x) => `${some(x.by)} from the ${ord(x.k)}, ${{ subha: "helping", papa: "pressing", mixed: "helping and pressing" }[x.kind]}`).join("; ") : "no argala that is not obstructed"}.`,
      why: a.blocked.length ? `Obstructed: ${a.blocked.map((x) => `${some(x.by)} from the ${ord(x.k)}, by ${some(x.by2)}`).join("; ")}.` : "" })));
    f.append(ul);
    return f;
  }], ["Chara dasa", () => {
    const f = document.createDocumentFragment(), now = J.now;
    const themes = (r) => r.themes.length ? ` Brings up ${r.themes.map((x) => x.name).join("; ")}.` : "";
    const tone = { good: "a supportive time", mixed: "a mixed time", hard: "a demanding time" };
    const read = (label, r) => line({ tone: r.tone, text: `${label}: ${tone[r.tone]}.${themes(r)}`, why: r.why + (r.themes.length ? ` Themes: ${r.themes.map((x) => x.why.join(", ")).join("; ")}.` : "") });
    if (now.maha) {
      const ul = mk("ul");
      ul.append(read(`${now.maha.name} dasa (${now.maha.start_date} – ${now.maha.end_date}), running now`, J.reads[now.maha.rasi]), read(`${now.antar.name} antardasa (${now.antar.start_date} – ${now.antar.end_date}), running now`, J.reads[now.antar.rasi]));
      const next = mk("ul"); now.coming.forEach(({ m, a }) => next.append(read(`${m.name} – ${a.name} (${a.start_date} – ${a.end_date})`, J.reads[a.rasi])));
      f.append(mk("h4", "", "Now"), ul); if (now.coming.length) f.append(mk("h4", "", "Coming next"), next);
    } else f.append(mk("p", "", "No Chara dasa is running today for this birth date."));
    f.append(mk("h4", "", "All dasas"));
    J.cd.mahas.forEach((m) => {
      const cur = m === now.maha, d = mk("details", "maha" + (cur ? " cur" : "")), b = mk("div", "body"), ul = mk("ul"), r = J.reads[m.rasi];
      d.append(mk("summary", "", `${m.name} dasa, ${m.years} years (${m.start_date} – ${m.end_date})${m.cycle > 1 ? ", second cycle" : ""}`));
      ul.append(read(`${m.name} dasa`, r)); b.append(ul);
      m.antars.forEach((a) => b.append(mk("p", "", `${a.name}: ${a.start_date} – ${a.end_date}${a === now.antar ? "  ← running now" : ""}`)));
      d.append(b); f.append(d);
    });
    f.append(mk("p", "note", `K.N. Rao's Chara dasa: from the Lagna, going ${J.cd.dir > 0 ? "forward" : "backward"}; each rasi's years are the count to its lord less one, 12 when the lord is in it, with no change for exaltation. Twelve equal antardasas, the dasa's own rasi last. The second cycle repeats the same years, which is this site's choice. A period brings up the karakas and padas that are in its rasi or that it aspects by rasi drishti.`));
    return f;
  }]];
  const nav = mk("div", "tabs subtabs no-export"), panels = mk("div", "tpanels"); nav.setAttribute("role", "tablist");
  tabs.forEach(([name, fn]) => {
    const p = mk("div", "tpanel"); p.setAttribute("role", "tabpanel"); p.append(mk("h3", "thead", name), fn());
    const b = mk("button", "", name); b.type = "button"; b.setAttribute("role", "tab");
    b.onclick = () => { jTab = name; [...nav.children].forEach((c) => { c.classList.toggle("on", c === b); c.setAttribute("aria-selected", c === b); }); [...panels.children].forEach((c) => c.classList.toggle("on", c === p)); };
    nav.append(b); panels.append(p); if (name === jTab) b.onclick();
  });
  $("#jbody").replaceChildren(nav, panels);
}
// A note for a dasa period: the functional nature of its lords, a yogakaraka or yogada, and a baadhaka of the Lagna.
function functionalNote(mi, bi) {
  if (!chart.fa || mi < 0) return "";
  const L = chart.lagna.sign, bl = baadhaka(L).lords, bits = [];
  for (const id of [...new Set([mi, bi])].filter((x) => x >= 0)) {
    const f = chart.fa[id], tags = [];
    if (f.nature) tags.push(`a functional ${f.nature}`);
    if (f.yogakaraka) tags.push("the yogakaraka");
    if (f.yogadaMoney) tags.push("a yogada for money");
    if (f.yogadaPower) tags.push("a yogada for power");
    if (bl.includes(id)) tags.push(baadhakaSays(baadhakaHarm(chart, id)));
    if (tags.length) bits.push(`${f.name} is ${tags.join(", ")}`);
  }
  if (!bits.length) return "";
  const good = [mi, bi].some((id) => id >= 0 && (chart.fa[id].yogakaraka || chart.fa[id].yogadaMoney || chart.fa[id].yogadaPower));
  const trouble = [mi, bi].some((id) => bl.includes(id));
  return `For this Lagna (${PVR13}): ${bits.join("; ")}.${good ? " A yogakaraka or yogada lord brings good luck in this period." : ""}${trouble ? " A baadhaka lord can bring obstructions and troubles in this period." : ""}`;
}

// ------------------------------------------------------------------ download & print
let predTabs = [], dasaTabs = [], predCaution = null;
// Every prediction tab one after another (for the saved page and for printing).
function allPredictions(list = predTabs) {
  const f = document.createDocumentFragment();
  f.append(predCaution());
  list.forEach(([name, fn]) => {
    const h = document.createElement("h3"); h.className = "ptitle"; h.textContent = name;
    f.append(h, fn());
  });
  f.querySelectorAll("details").forEach((d) => (d.open = true));
  return f;
}
const slug = (t) => (t || "").normalize("NFKD").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
function exportView(fn) {
  // Draw everything without a selection, run fn, then put the user's view back.
  const keep = [pinned, preview]; pinned = preview = null; refreshSelection();
  try { return fn(); } finally { [pinned, preview] = keep; refreshSelection(); }
}
// The saved page: a header with the birth details, every chart and table, and all prediction tabs
// one after another with every section opened. Download and Print both use this same document.
function exportTitle() {
  const i = chart.input;
  return `${i.sex === "M" ? "Male · " : i.sex === "F" ? "Female · " : ""}Born ${i.date} at ${i.time} in ${i.place} (${i.lat.toFixed(4)}, ${i.lon.toFixed(4)}, UTC${i.tz >= 0 ? "+" : ""}${i.tz}) · ` +
    `Ayanamsa ${i.ayanamsa} ${i.ayanamsa_value.toFixed(4)}° · Saved ${new Date().toISOString().slice(0, 10)} from ${location.origin}${location.pathname}`;
}
const exportDoc = () => exportView(() => {
  const i = chart.input, out = $("#out").cloneNode(true);
  out.hidden = false;
  out.querySelectorAll(".no-export, #pills, #ptabs, #ktabs").forEach((n) => n.remove());
  out.querySelector("#pbody").replaceChildren(allPredictions());
  out.querySelector("#kbody").replaceChildren(allPredictions(dasaTabs));
  out.querySelectorAll("#pbody .no-export, #kbody .no-export").forEach((n) => n.remove());
  out.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
  out.querySelectorAll(".tpanels").forEach((d) => d.classList.add("showall"));
  out.querySelector("#d9").replaceChildren(allVargas());
  out.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
  const css = [...document.querySelectorAll("style")].map((s) => s.textContent).join("\n");
  const head = document.createElement("div");
  head.className = "card";
  head.innerHTML = "<h1></h1><p></p>";
  head.querySelector("h1").textContent = `JyotishaKalyani: ${i.name || "Birth chart"}`;
  head.querySelector("p").textContent = exportTitle();
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">` +
    `<title>JyotishaKalyani – ${(i.name || "Birth chart").replace(/[<&]/g, "")}</title><style>${css}\n.ring{cursor:default}</style></head><body><main>` +
    head.outerHTML + out.innerHTML +
    `<p class="note">Calculated in the browser with Swiss Ephemeris, following PyJHora. Prediction texts are general excerpts; this is a learning project, not professional advice.</p></main></body></html>`;
});
$("#dl-html").onclick = () => {
  const i = chart.input, a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([exportDoc()], { type: "text/html" }));
  a.download = `jadagam-${slug(i.name) || "chart"}-${i.date}.html`;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
// Print / Save as PDF: print the saved-page document from a hidden frame, so the printout matches the download.
$("#dl-pdf").onclick = () => {
  document.querySelector("iframe.printframe")?.remove();
  const f = document.createElement("iframe");
  f.className = "printframe"; f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
  f.style.cssText = "position:fixed;right:0;bottom:0;width:1000px;height:800px;border:0;opacity:0;pointer-events:none;";
  f.onload = () => {
    const w = f.contentWindow;
    w.onafterprint = () => setTimeout(() => f.remove(), 500);
    setTimeout(() => { w.focus(); w.print(); }, 150);
  };
  f.srcdoc = exportDoc();
  document.body.append(f);
};
// Printing the page itself (Ctrl+P): show the same content as the saved page: header, every tab, all sections open.
let printKeep = null;
addEventListener("beforeprint", () => {
  if (!chart || document.querySelector("iframe.printframe")?.contentDocument?.hasFocus()) return;
  printKeep = [pinned, preview]; pinned = preview = null; refreshSelection();
  $("#pbody").replaceChildren(allPredictions());
  $("#kbody").replaceChildren(allPredictions(dasaTabs));
  $("#d9").replaceChildren(allVargas());
  $("#out").querySelectorAll("details").forEach((d) => { if (!d.open) { d.open = true; d.dataset.printOpened = "1"; } });
  const h = $("#printhead"); h.hidden = false;
  h.querySelector("h1").textContent = `JyotishaKalyani: ${chart.input.name || "Birth chart"}`;
  h.querySelector("p").textContent = exportTitle();
});
addEventListener("afterprint", () => {
  if (!chart || !printKeep) return;
  $("#printhead").hidden = true;
  $("#out").querySelectorAll("details[data-print-opened]").forEach((d) => { d.open = false; delete d.dataset.printOpened; });
  [pinned, preview] = printKeep; printKeep = null; refreshSelection(); drawPredictions(); drawD9();
});

start();
