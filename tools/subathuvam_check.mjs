// Checks subathuvam.js against Aditya Guruji's own worked charts. Each line: the graha, the grades that agree with what he
// says of it, and a note. The grades were written from the articles, not from the program's output.
//   node tools/subathuvam_check.mjs [show]
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=76";
import { subathuvam, chandraLight } from "../subathuvam.js?v=76";
const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const engine = new Engine(swe, read("../data/tables.json"), read("../data/predictions.json"));
const N = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"], G = ["strong", "good"], B = ["harmful", "severe"];
const CH = [
  ["E-014", "1972-07-11", "04:45", 10.79, 78.7, { 0: G, 1: G, 6: G, 5: B, 3: B, 8: B }, [6]],
  ["E-016", "1990-03-23", "03:17", 10.79, 79.14, { 5: ["severe"], 2: B, 6: G, 0: G }, [6]],
  ["E-017", "1965-03-25", "11:55", 9.93, 78.12, { 3: ["strong"] }],
  ["D-045", "1982-08-18", "08:20", 12.23, 79.65, { 4: ["severe"], 5: ["severe"] }],
  ["D-050", "2004-09-13", "17:15", 13.08, 80.27, { 5: ["severe"], 3: B, 6: ["good", "mixed", "own"] }],
  ["D-055 a", "2008-10-23", "14:38", 9.93, 78.12, { 6: ["mixed", "harmful"], 0: B }],
  ["D-055 b", "2002-03-13", "15:41", 11.34, 77.72, { 6: ["severe"], 1: B }],
  ["D-067", "1970-06-19", "14:31", 28.61, 77.21, { 5: ["strong"], 0: G, 2: G, 6: G }],
  ["A-011", "1968-07-31", "12:00", 13.08, 80.27, { 6: G }],
  ["D-066", "1953-12-22", "01:30", 13.08, 80.27, { 0: G, 3: G, 5: G }],
  ["answer 231", "2018-07-25", "14:00", 10.79, 78.7, { 2: B, 6: G }],
  ["D-062", "1894-05-20", "13:15", 11.94, 79.49, { 6: G }],
];
let n = 0, bad = 0; const ok = (w, c, t = "") => { n++; if (!c) { bad++; console.log(`FAILED ${w} ${t}`); } };
ok("full Chandra gives most", chandraLight(180).give > 1); ok("waxing dasami is bright", chandraLight(109).state === "bright"); ok("navami is not", chandraLight(100).state !== "bright");
ok("waning panchami bright, shashthi not", chandraLight(239).state === "bright" && chandraLight(241).state !== "bright"); ok("new moon dark", chandraLight(355).state === "dark" && chandraLight(5).state === "dark");
ok("waning shashthi begins to harm, more towards new moon", chandraLight(239).harm === 0 && chandraLight(241).harm > 0 && chandraLight(270).harm < chandraLight(300).harm && chandraLight(350).harm === 1);
for (const [src, date, time, lat, lon, want, top] of CH) {
  const s = subathuvam(engine.chart({ date, time: time + ":00", lat, lon, tz: 5.5, ayanamsa: "LAHIRI" }));
  if (process.argv[2]) s.forEach((x) => console.log(`${src} ${x.name ?? N[x.id]} ${x.label} ${x.net.toFixed(2)} | + ${x.help.map((h) => h.v.toFixed(2) + " " + h.text).join("; ")} | - ${x.harm.map((h) => h.v.toFixed(2) + " " + h.text).join("; ")}`));
  for (const [id, g] of Object.entries(want)) ok(`${src} ${N[id]}`, g.includes(s[id].grade), `want ${g.join("/")}, got ${s[id].grade} ${s[id].net.toFixed(2)} | + ${s[id].help.map((h) => h.v.toFixed(2) + " " + h.text).join("; ")} | - ${s[id].harm.map((h) => h.v.toFixed(2) + " " + h.text).join("; ")}`);
  if (top) { const m = s.slice(0, 7).reduce((a, x) => (x.net > a.net ? x : a)); ok(`${src} most subathuva`, m.id === top[0], `got ${N[m.id]} ${m.net.toFixed(2)}, ${N[top[0]]} ${s[top[0]].net.toFixed(2)}`); }
}
console.log(`${n} checks, ${bad} failed.`);
