// Compares dasas.js with PyJHora: the Narayana dasas of the rasi chart, D9 and D10 (each mahadasa's rasi, start date
// and antardasa order, both cycles) and the Ashtottari mahadasas, on the charts of tools/reference.py.
//   python tools/dasa_reference.py   (needs PyJHora)   then   node tools/dasa_compare.mjs
// Where the site follows the book over PyJHora (both co-lords of Vrischika and Kumbha count in rule 2 of the stronger
// rasi; Budha in Kanya counts as exalted; a lord in its own rasi gives 12 years), a mismatch is explained, not counted.
import { readFileSync } from "node:fs";
import SwissEph from "../vendor/swisseph-wasm/src/swisseph.js";
import { Engine } from "../engine.js?v=71";
import { narayana, ashtottari } from "../dasas.js?v=71";

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const swe = new SwissEph(); await swe.initSwissEph();
const tables = read("../data/tables.json");
const engine = new Engine(swe, tables, read("../data/predictions.json"));
const ymd = ([y, m, d]) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const days = (a, b) => Math.abs(Date.parse(a) - Date.parse(b)) / 86400000;
let n = 0, bad = 0, explained = 0;
for (const c of read("./dasa_reference.json")) {
  const chart = engine.chart({ date: c.date, time: c.time, lat: c.lat, lon: c.lon, tz: c.tz, ayanamsa: c.ayanamsa });
  for (const [v, ref] of Object.entries(c.narayana)) {
    const nd = narayana(chart, tables, engine, Number(v)), mine = nd.mahas;
    let why = null; // once a dasa differs for a book rule, the later dates shift with it
    ref.forEach((r, i) => {
      n++;
      const lordB = [2, 5].includes(r.rasi) && nd.pos.P[3][0] === 5; // a rasi of Budha, with Budha in Kanya
      if (!why && mine[i] && lordB && ref[i + 1]) {
        const pyYears = Math.round((Date.parse(ymd(ref[i + 1].start)) - Date.parse(ymd(r.start))) / 3.15576e10);
        if (pyYears !== mine[i].years) why = `from D${v} dasa ${i + 1}: Budha in Kanya counted exalted, as the book (${mine[i].years} years, PyJHora ${pyYears})`;
      }
      const m = mine[i], want = `${r.rasi} ${ymd(r.start)} ${r.antars.join(",")}`;
      const got = m ? `${m.rasi} ${m.start_date} ${m.antars.map((a) => a.rasi).join(",")}` : "none";
      if (!m || m.rasi !== r.rasi || days(m.start_date, ymd(r.start)) > 1 || m.antars.map((a) => a.rasi).join(",") !== r.antars.join(",")) {
        if (why) explained++; else { bad++; console.log(`${c.date} D${v} dasa ${i + 1}: PyJHora ${want} | here ${got}`); }
      }
    });
    if (why) console.log(`${c.date} explained ${why}`);
  }
  const A = ashtottari(chart, engine).mahas;
  c.ashtottari.forEach((r, i) => {
    n++;
    if (!A[i] || A[i].lord !== r.lord || days(A[i].start_date, ymd(r.start)) > 1) { bad++; console.log(`${c.date} Ashtottari ${i + 1}: PyJHora ${r.lord} ${ymd(r.start)} | here ${A[i]?.lord} ${A[i]?.start_date}`); }
  });
}
console.log(`${n} periods compared, ${explained} differ for the book's rules (explained above), ${bad} mismatches.`);
