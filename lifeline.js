// A life story for each area of life: predictions for the past, the present and the future, from the Vimsottari
// dasa periods read against the rasi chart and the area's divisional chart, with the person's age at each period.
// This is the site's own synthesis of standard Parashari timing rules (a period gives the results of the bhavas its
// lord owns, occupies or signifies, as strong as that lord is in the D1 and the varga), not a PyJHora feature.
//
// Rules used:
//  - Link of a graha to an area: in the D1 it owns a key bhava (+2 each), sits in one (+1.5), is a karaka (+1) or
//    aspects one (+0.5); in the area's divisional chart it owns (+1) or sits in (+1) a key bhava. Rahu and Ketu
//    also act for the lord of the rasi they sit in (half its link).
//  - Strength of a graha: its dignity in the D1 and (x0.7) in the varga, its placement from the Lagna in both
//    (kendra/trikona good, 6/8/12 bad, x0.5), benefic +0.5 / malefic -0.5, combust -0.5, and lordship of a dusthana
//    in the D1 -0.5 (not for health, where the 6th and 8th are the key bhavas), and its shadbala: (ratio to the required
//    rupas - 1) x 0.5, at most ±0.5 (shadbala.js; how fully it can give its results).
//    Where the Real strength is known it stands for the dignity, placement, combustion and shadbala of the D1, each once.
//  - A bhukti: maha lord counted 0.6, bhukti lord 0.4, plus 0.3 x the area's overall promise.
//    It is active when either lord is linked (link 1.5 or more).
//  - The age window of the main event of an area (marriage, first child, career start, home) is from the usual
//    ages in classical and modern practice; the earliest strong active bhukti in the window is named.

import { markOfLife } from "./strength.js?v=76";
import { balaOf, capacity } from "./shadbala.js?v=76";

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const YEAR = 365.2425;

// For each area: life stages (by age) with what a good, mixed or hard period brings, and the main event if any.
// Each phrase is a noun phrase, so it reads after "was", "is" or "will be" a period of ...
const LIFE = {
  marriage: {
    // No marriage is predicted after age 50 (the user's rule): later periods speak of married life and the spouse.
    // The main window is the usual 21-36; from 15 (the user's rule) a strong period is named as an early possibility.
    // Births before 1970 married younger (the user's rule): their windows are set lower.
    event: { what: "marriage", early: 15, from: 21, to: 36, late: 44, cap: 50, older: { before: 1970, early: 12, from: 18, to: 32, late: 40 } },
    stages: [
      [0, 15, null],
      [15, 50, { good: "harmony and support in partnership; for the unmarried, a time of proposals and commitment", mixed: "ups and downs in relationships, with understanding needed on both sides", hard: "strain or distance in partnership; differences with the spouse need patience" }],
      [50, 200, { good: "a close, supportive married life and good fortune for the spouse", mixed: "a steady married life with some differences or worries about the spouse", hard: "strain in married life, or trouble and ill health for the spouse" }],
    ],
  },
  career: {
    event: { what: "a firm start in career (first steady job or business)", from: 18, to: 30, late: 36 },
    stages: [
      [0, 16, null],
      [16, 23, { good: "good progress in studies and early training that sets up the career", mixed: "searching and trying out directions before the career settles", hard: "false starts and uncertainty about the line of work" }],
      [23, 62, { good: "rise and recognition at work, with promotion or growth in business", mixed: "steady work with some changes and pressures, results matching the effort put in", hard: "setbacks at work, changes of job, or friction with superiors; patience protects the position" }],
      [62, 200, { good: "respect for past work and an active, useful role even after retirement", mixed: "gradually stepping back from work, with some responsibilities continuing", hard: "less activity and some disappointment about work or status" }],
    ],
  },
  wealth: {
    stages: [
      [0, 18, { good: "comfort at home: the family's finances were sound", mixed: "ordinary family finances, neither plenty nor want", hard: "strained family finances in childhood" }],
      [18, 200, { good: "gains, rising income and growing savings", mixed: "income and expenses roughly in balance; savings need discipline", hard: "expenses running ahead of income; caution with loans and investments" }],
    ],
  },
  children: {
    event: { what: "the birth of the first child", from: 22, to: 40, late: 45 },
    stages: [
      [0, 20, null],
      [20, 50, { good: "happiness through children: births, or children doing well", mixed: "both joy and worry about children", hard: "delays or worries concerning children" }],
      [50, 200, { good: "pride in the children's progress, and joy from grandchildren", mixed: "children settled but needing some support", hard: "concern about the children's affairs, or distance from them" }],
    ],
  },
  education: {
    stages: [
      [0, 4, null],
      [4, 25, { good: "success in studies, good marks and the right choice of subjects", mixed: "average progress in studies, with some subjects harder than others", hard: "breaks, changes or difficulty in studies; extra effort is needed" }],
      [25, 200, { good: "higher learning, new skills, qualifications or teaching others", mixed: "learning on the job more than formal study", hard: "little time or support for further learning" }],
    ],
  },
  property: {
    event: { what: "buying or building a home of one's own", from: 25, to: 55, late: 62 },
    stages: [
      [0, 20, { good: "a settled, comfortable family home", mixed: "an ordinary home life with some moves or changes", hard: "an unsettled home: moves, crowding or disputes at home" }],
      [20, 200, { good: "acquiring property or moving to a better home; peace at home", mixed: "home matters needing attention: repairs, rent or changes", hard: "disputes, debts or worries over the home and property" }],
    ],
  },
  vehicles: {
    stages: [
      [0, 18, null],
      [18, 200, { good: "a new vehicle and more comforts and pleasures", mixed: "ordinary comforts, with some expenses on vehicles and the home", hard: "fewer comforts, expenses on vehicles or repairs" }],
    ],
  },
  parents: {
    stages: [
      [0, 20, { good: "the love and support of the parents, a protected childhood", mixed: "a childhood with both care and some difficulties for the parents", hard: "difficulties for the parents, or distance from a parent, in childhood" }],
      [20, 45, { good: "good relations with the parents and help from them", mixed: "a mix of support and differences with the parents", hard: "differences with the parents, or worries about them" }],
      [45, 200, { good: "blessings from the parents and the family line", mixed: "the parents needing more care and attention", hard: "concern for the parents' wellbeing and heavier family responsibilities" }],
    ],
  },
  siblings: {
    stages: [
      [0, 200, { good: "support from brothers and sisters, and courage that makes one's own efforts succeed", mixed: "ordinary relations with siblings; efforts succeed with persistence", hard: "differences with siblings, and efforts that need extra push" }],
    ],
  },
  spiritual: {
    stages: [
      [0, 14, null],
      [14, 45, { good: "a growing interest in religion, guidance from teachers and some pilgrimage", mixed: "occasional interest in spiritual matters amid worldly duties", hard: "doubts or little time for spiritual life" }],
      [45, 200, { good: "a deepening spiritual life: worship, pilgrimage and inner peace", mixed: "a slow turn inward, with family duties still taking time", hard: "restlessness of mind; spiritual practice brings relief" }],
    ],
  },
  health: {
    stages: [
      [0, 200, { good: "good vitality and quick recovery", mixed: "generally fair health with a few areas that need care", hard: "a time that needs care with health; prevention, rest and timely advice matter" }],
    ],
  },
};


// Short words for one bhukti, by area: [good, mixed, hard].
const SHORT = {
  marriage: [[50, ["harmony with the partner; for the unmarried, proposals or commitment", "give and take in the relationship", "friction or distance with the partner"]],
    [200, ["closeness with the spouse and good news for the spouse", "give and take in married life", "friction with the spouse, or worry about the spouse's health"]]],
  career: [[23, ["good progress in studies and training", "searching for the right direction", "uncertainty about the line of work"]],
    [62, ["progress, recognition or a step up at work", "steady work with some pressure", "setbacks, a change of job or trouble with superiors"]],
    [200, ["respect for past work and a useful role", "stepping back with some duties", "less activity and some disappointment"]]],
  wealth: ["gains and savings", "income and spending in balance", "heavy expenses or losses; avoid risky money moves"],
  children: [[45, ["good news about children (a birth, or their success)", "both joy and worry about children", "worry or delay concerning children"]],
    [200, ["good news from the children (their success, marriage or grandchildren)", "the children needing some support", "concern about the children's affairs"]]],
  education: [[25, ["success in studies and exams", "average progress in studies", "obstacles or breaks in studies"]],
    [200, ["new skills, qualifications or teaching others", "learning on the job", "little time for further learning"]]],
  property: ["property gains or a better home", "home matters needing attention", "disputes, debts or repairs at home"],
  vehicles: ["a new vehicle or more comforts", "ordinary comforts", "expenses on vehicles, fewer comforts"],
  parents: [[45, ["support and blessings from the parents", "mixed times for or with the parents", "worry about the parents or distance from them"]],
    [200, ["blessings from the parents and the family line", "the parents needing more care", "concern for the parents' wellbeing"]]],
  siblings: ["help from siblings; efforts succeed", "ordinary relations with siblings", "differences with siblings; efforts stall"],
  spiritual: ["pilgrimage, worship or a good teacher", "occasional spiritual interest", "doubts or no time for spiritual life"],
  health: ["good vitality", "fair health; some care needed", "take care of health; rest and timely advice"],
};
// The short words for this area at a given age (an entry is either one triple or a list of [up to age, triple]).
const shortAt = (key, age, i) => { const e = SHORT[key]; const t = Array.isArray(e[0]) ? (e.find(([u]) => age < u) || e[e.length - 1])[1] : e; return t[i]; };
const STAGE_NAME = (a, b) => (a === 0 && b >= 200 ? "Throughout life" : a === 0 ? `Up to age ${b}` : b >= 200 ? `From age ${a}` : `Ages ${a}–${b}`);
const fmtAge = (a) => Math.max(0, Math.floor(a));
const range = (a, b) => (fmtAge(a) === fmtAge(b) ? `age ${fmtAge(a)}` : `ages ${fmtAge(a)}–${fmtAge(b)}`);
const year = (d) => d.slice(0, 4);
const toneOf = (t) => (t >= 1.3 ? "good" : t <= -0.2 ? "hard" : "mixed");

// ctx: { chart, A, karakas, karName (how the graha is a karaka here, natural or chara), D1, C (the area's main varga), dig, aspecting, benefic, combust, placeScore, total }
export function lifeStory(ctx) {
  const { chart, A, karakas, karName, D1, C, dig, aspecting, benefic, combust, placeScore, total } = ctx;
  const L = LIFE[A.key];
  if (!L) return null;
  const nowJd = Date.now() / 86400000 + 2440587.5 + chart.input.tz / 24;
  const ageAt = (jd) => (jd - chart.jd) / YEAR, ageNow = ageAt(nowJd);

  // Link and strength of each graha for this area.
  const link = NAMES.map((_, id) => {
    let s = 0;
    const why = [];
    A.houses.forEach((h) => {
      if (D1.lordOf(h) === id) { s += 2; why.push(`lord of H${h}`); }
      if (D1.house(id) === h) { s += 1.5; why.push(`in H${h}`); }
      else if (aspecting(D1, h).includes(id)) s += 0.5;
    });
    if (karakas.includes(id)) { s += 1; why.push(karName ? karName(id) : "karaka"); }
    const vh = A.vargas[0][1];
    vh.forEach((h) => {
      if (C.lordOf(h) === id) { s += 1; why.push(`lord of H${h} in the D${C.n}`); }
      if (C.house(id) === h) { s += 1; why.push(`in H${h} of the D${C.n}`); }
    });
    return { s, why };
  });
  [7, 8].forEach((id) => { // Rahu and Ketu act for their dispositor
    const disp = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4][D1.signs[id]];
    if (link[disp].s > 0) { link[id].s += link[disp].s / 2; link[id].why.push(`for its dispositor ${NAMES[disp]}`); }
  });
  const dusthanaLord = (id) => A.key !== "health" && [6, 8, 12].some((h) => D1.lordOf(h) === id) && !A.houses.some((h) => D1.lordOf(h) === id);
  const strength = NAMES.map((_, id) => {
    const [, d1s] = dig(id, D1.signs[id]), [, vs] = dig(id, C.signs[id]);
    const j = chart.judged?.[id]; // the Real strength stands for the dignity, bhava, combustion and shadbala of the D1
    if (j?.real !== undefined) return markOfLife(j.real) + 0.7 * vs + 0.5 * placeScore(C.house(id)) + (benefic.has(id) ? 0.5 : -0.5) + (dusthanaLord(id) ? -0.5 : 0);
    return d1s + 0.7 * vs + 0.5 * placeScore(D1.house(id)) + 0.5 * placeScore(C.house(id))
      + (benefic.has(id) ? 0.5 : -0.5) + (combust.has(id) ? -0.5 : 0) + (dusthanaLord(id) ? -0.5 : 0) + 0.5 * capacity(balaOf(chart, id));
  });

  const phraseAt = (age, tone) => {
    const st = L.stages.find(([a, b]) => age >= a && age < b);
    return st && st[2] ? st[2][tone] : null;
  };

  // Every bhukti of life, to age 90.
  const periods = [];
  for (const m of chart.dasha.mahas) {
    for (const b of m.bhuktis) {
      const a0 = ageAt(b.start), a1 = ageAt(b.end);
      if (a1 <= 0 || a0 > 90) continue;
      const tone = 0.6 * strength[m.lord] + 0.4 * strength[b.lord] + 0.3 * total;
      const active = link[m.lord].s >= 1.5 || link[b.lord].s >= 1.5;
      periods.push({ maha: m, b, a0: Math.max(0, a0), a1, tone, active, act: link[m.lord].s * 0.5 + link[b.lord].s,
        status: b.end <= nowJd ? "past" : b.start <= nowJd ? "now" : "coming" });
    }
  }

  // The main event.
  let event = null;
  if (L.event) {
    const E0 = L.event, E = E0.older && +chart.input.date.slice(0, 4) < E0.older.before ? { ...E0, ...E0.older } : E0;
    const pick = (to) => periods.filter((p) => p.active && p.a0 < to && p.a1 > E.from && p.tone > -0.3);
    let cand = pick(E.to), late = false;
    if (!cand.length) { cand = pick(E.late); late = true; }
    if (!cand.length) cand = periods.filter((p) => p.active && p.a1 > E.from && p.a0 < E.late);
    if (cand.length) {
      // the earliest period that is clearly favourable, else the strongest
      const strong = cand.filter((p) => p.tone >= 0.5 && p.act >= 2);
      const p = strong[0] || cand.reduce((x, y) => (y.tone + 0.3 * y.act > x.tone + 0.3 * x.act ? y : x));
      const when = `the ${p.maha.name}–${p.b.name} period (${range(p.a0, p.a1)}, ${year(p.b.start_date)} to ${year(p.b.end_date)})`;
      const why = [...new Set([...link[p.maha.lord].why.map((w) => `${p.maha.name} ${w}`), ...(p.b.lord !== p.maha.lord ? link[p.b.lord].why.map((w) => `${p.b.name} ${w}`) : [])])];
      const nw = nextWindow(p, E);
      // An early possibility (from E.early): a clearly favourable period before the usual window.
      const ep = E.early != null && periods.find((q) => q.active && q.a1 > E.early && q.a0 < E.from && q.tone >= 0.5 && q.act >= 2 && q !== p);
      const y0 = ep && (ep.a0 < E.early ? String(+chart.input.date.slice(0, 4) + E.early) : year(ep.b.start_date)), y1 = ep && year(ep.b.end_date);
      const early = ep ? ` An early ${E.what} ${ep.status === "past" ? "was" : "is"} also possible, in the ${ep.maha.name}–${ep.b.name} period (${range(Math.max(ep.a0, E.early), ep.a1)}, ${y0 === y1 ? y0 : `${y0} to ${y1}`}).` : "";
      const text = p.status === "past"
        ? `${cap(E.what)} was indicated in ${when}${late ? ", later than usual" : ""}.${early}${nw && ageNow < E.late ? ` If it did not happen ${early ? "in either period" : "then"}, the next strong window is ${nw}.` : ""}`
        : p.status === "now" ? `${cap(E.what)} is indicated now, in ${when}${late ? ", later than usual" : ""}.${early}`
        : `${cap(E.what)} is indicated in ${when}${late ? ", later than usual" : ""}.${early}`;
      event = { text, why, period: p, early: ep || null };
    } else {
      event = { text: `The charts give no clear window for ${E.what}; it may come late, after delays, or need extra effort.`, why: [] };
    }
  }
  function nextWindow(p, E) {
    const n = periods.find((q) => q.b.start > p.b.start && q.active && q.tone > -0.3 && q.status !== "past" && q.a0 < Math.min(E.late + 4, E.cap || 200));
    return n ? `the ${n.maha.name}–${n.b.name} period (${range(n.a0, n.a1)}, from ${year(n.b.start_date)})` : "";
  }

  // The general prediction: what good, mixed and hard periods bring at each stage of life (said once here, so the
  // period lines below only add what is specific to each period).
  const general = L.stages.filter(([, , ph]) => ph).map(([a, b, ph]) =>
    `${STAGE_NAME(a, b)}: good periods bring ${ph.good}; mixed periods bring ${ph.mixed}; hard periods bring ${ph.hard}.`);

  const tense = { past: "was", now: "is", coming: "will be" };
  const whyOf = (p) => [...new Set([...link[p.maha.lord].why.map((w) => `${p.maha.name} ${w}`), ...(p.b.lord !== p.maha.lord ? link[p.b.lord].why.map((w) => `${p.b.name} ${w}`) : [])])];
  const evP = event && event.period;
  // One line per bhukti.
  const bhuktiLine = (p) => {
    const tone = toneOf(p.tone), active = !!phraseAt((p.a0 + p.a1) / 2, tone);
    let t = `${p.maha.name}–${p.b.name} · ${p.b.start_date.slice(0, 7)} to ${p.b.end_date.slice(0, 7)} · ${range(p.a0, p.a1)}: `;
    if (!active) return { tone: "none", text: t + "not yet active at this age.", status: p.status };
    if (p.active) t += `${cap(shortAt(A.key, (p.a0 + p.a1) / 2, ["good", "mixed", "hard"].indexOf(tone)))}, through ${whyOf(p).slice(0, 3).join("; ")}.`;
    else t += `quiet for this area (${tone === "good" ? "a pleasant background" : tone === "hard" ? "some background strain" : "no major change"}).`;
    if (evP === p) t += ` ★ ${cap(L.event.what)} is indicated here.`;
    if (p.status === "now") t += " (running now)";
    return { tone: p.active ? tone : "quiet", text: t, status: p.status };
  };
  // One line per mahadasa, with only what is specific to it.
  const mahaLine = (m) => {
    const ps = periods.filter((p) => p.maha === m);
    if (!ps.length) return null;
    const a0 = ps[0].a0, a1 = ps[ps.length - 1].a1;
    const status = m.end <= nowJd ? "past" : m.start <= nowJd ? "now" : "coming";
    const activeM = link[m.lord].s >= 1.5, actives = ps.filter((p) => p.active);
    const avg = ps.reduce((s2, p) => s2 + p.tone, 0) / ps.length, tone = toneOf(avg);
    const mid = (a0 + a1) / 2;
    if (!phraseAt(mid, tone) && !ps.some((p) => phraseAt((p.a0 + p.a1) / 2, "good"))) return null;
    const y0 = m.start < chart.jd ? `birth (${chart.input.date.slice(0, 4)})` : year(m.start_date);
    const head = `${cap(range(a0, a1))} · ${m.name} mahadasa · ${y0}–${year(m.end_date)}`;
    const bits = [];
    bits.push(`On the whole this ${tense[status]} a ${tone} period for ${A.what}`);
    if (activeM) bits[0] += `, in focus throughout because ${m.name} is ${link[m.lord].why.join(", ")}`;
    else if (!actives.length) bits[0] += `, which ${status === "past" ? "stayed" : status === "now" ? "stay" : "will stay"} in the background`;
    else bits[0] += `; the matters come up in the ${list(actives.map((p) => p.b.name))} bhukti${actives.length > 1 ? "s" : ""}`;
    bits[0] += ".";
    const best = actives.filter((p) => p.tone >= 1.3).sort((x, y) => y.tone - x.tone)[0];
    const worst = actives.filter((p) => p.tone <= -0.2).sort((x, y) => x.tone - y.tone)[0];
    if (best) bits.push(`High point: the ${best.b.name} bhukti (${range(best.a0, best.a1)}) — ${shortAt(A.key, (best.a0 + best.a1) / 2, 0)}.`);
    if (worst && worst !== best) bits.push(`Hardest stretch: the ${worst.b.name} bhukti (${range(worst.a0, worst.a1)}) — ${shortAt(A.key, (worst.a0 + worst.a1) / 2, 2)}.`);
    if (evP && evP.maha === m) bits.push(`★ ${cap(L.event.what)} falls in this mahadasa, in the ${evP.b.name} bhukti.`);
    // the stage of life changes inside this mahadasa
    const st = L.stages.find(([sa, , ph], i) => sa > a0 + 0.5 && sa < a1 - 0.5 && ph && i > 0 && L.stages[i - 1][2]);
    if (st) bits.push(`From age ${st[0]} the area turns to a new stage of life (see the general reading).`);
    return { status, head, text: `${head}: ${bits.join(" ")}`, bits, a0, a1, maha: m.name, from: year(m.start_date), to: year(m.end_date), tone, focus: activeM,
      bhuktis: ps.map(bhuktiLine) };
  };
  const lines = chart.dasha.mahas.map(mahaLine).filter(Boolean);
  const byMaha = Object.fromEntries(lines.map((l) => [l.from + l.maha, l]));

  // Now: the running bhukti and the next linked ones.
  const cur = periods.find((p) => p.status === "now");
  let present = "";
  if (cur) {
    const tone = toneOf(cur.tone), ph = phraseAt(ageNow, tone);
    present = !ph ? `Now (age ${fmtAge(ageNow)}): these matters are not yet active at this age.`
      : cur.active ? `Now (age ${fmtAge(ageNow)}, ${cur.maha.name}–${cur.b.name} until ${cur.b.end_date}): a ${tone} period that is directly linked to ${A.what} (${whyOf(cur).join("; ")}). Expect ${ph}.`
      : `Now (age ${fmtAge(ageNow)}, ${cur.maha.name}–${cur.b.name} until ${cur.b.end_date}): the period is not directly linked to ${A.what}, so no major change in this area just now; the background is ${tone}.`;
    const next = periods.filter((p) => p.status === "coming" && p.active && p.a0 < ageNow + 8).slice(0, 2);
    next.forEach((p) => {
      if (phraseAt((p.a0 + p.a1) / 2, toneOf(p.tone))) present += ` ${p === next[0] ? "Next" : "After that"}, the ${p.maha.name}–${p.b.name} period (${range(p.a0, p.a1)}, from ${p.b.start_date}) brings ${shortAt(A.key, (p.a0 + p.a1) / 2, ["good", "mixed", "hard"].indexOf(toneOf(p.tone)))}.`;
    });
  }

  return {
    age: fmtAge(ageNow), event, byMaha, general,
    past: lines.filter((l) => l.status === "past"),
    now: lines.filter((l) => l.status === "now"),
    future: lines.filter((l) => l.status === "coming"),
    present,
  };
}

const list = (a) => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
function cap(s) { return s[0].toUpperCase() + s.slice(1); }
