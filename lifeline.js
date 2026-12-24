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
//    in the D1 -0.5 (not for health, where the 6th and 8th are the key bhavas).
//  - A bhukti: maha lord counted 0.6, bhukti lord 0.4, plus 0.3 x the area's overall promise.
//    It is active when either lord is linked (link 1.5 or more).
//  - The age window of the main event of an area (marriage, first child, career start, home) is from the usual
//    ages in classical and modern practice; the earliest strong active bhukti in the window is named.

const NAMES = ["Surya", "Chandra", "Mangal", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
const YEAR = 365.2425;

// For each area: life stages (by age) with what a good, mixed or hard period brings, and the main event if any.
// Each phrase is a noun phrase, so it reads after "was", "is" or "will be" a period of ...
const LIFE = {
  marriage: {
    event: { what: "marriage", from: 21, to: 36, late: 44 },
    stages: [
      [0, 18, null],
      [18, 200, { good: "harmony and support in partnership; for the unmarried, a time of proposals and commitment", mixed: "ups and downs in relationships, with understanding needed on both sides", hard: "strain or distance in partnership; differences with the spouse need patience" }],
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

const fmtAge = (a) => Math.max(0, Math.floor(a));
const range = (a, b) => (fmtAge(a) === fmtAge(b) ? `age ${fmtAge(a)}` : `ages ${fmtAge(a)}–${fmtAge(b)}`);
const year = (d) => d.slice(0, 4);
const toneOf = (t) => (t >= 1.3 ? "good" : t <= -0.2 ? "hard" : "mixed");

// ctx: { chart, A, karakas, D1, C (the area's main varga), dig, aspecting, benefic, combust, placeScore, total }
export function lifeStory(ctx) {
  const { chart, A, karakas, D1, C, dig, aspecting, benefic, combust, placeScore, total } = ctx;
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
    if (karakas.includes(id)) { s += 1; why.push("karaka"); }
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
    return d1s + 0.7 * vs + 0.5 * placeScore(D1.house(id)) + 0.5 * placeScore(C.house(id))
      + (benefic.has(id) ? 0.5 : -0.5) + (combust.has(id) ? -0.5 : 0) + (dusthanaLord(id) ? -0.5 : 0);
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
    const E = L.event;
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
      const text = p.status === "past"
        ? `${cap(E.what)} was indicated in ${when}${late ? ", later than usual" : ""}.${nw && ageNow < E.late ? ` If it did not happen then, the next strong window is ${nw}.` : ""}`
        : p.status === "now" ? `${cap(E.what)} is indicated now, in ${when}${late ? ", later than usual" : ""}.`
        : `${cap(E.what)} is indicated in ${when}${late ? ", later than usual" : ""}.`;
      event = { text, why, period: p };
    } else {
      event = { text: `The charts give no clear window for ${E.what}; it may come late, after delays, or need extra effort.`, why: [] };
    }
  }
  function nextWindow(p, E) {
    const n = periods.find((q) => q.b.start > p.b.start && q.active && q.tone > -0.3 && q.status !== "past" && q.a0 < E.late + 4);
    return n ? `the ${n.maha.name}–${n.b.name} period (${range(n.a0, n.a1)}, from ${year(n.b.start_date)})` : "";
  }

  // One sentence per mahadasa.
  const tense = { past: "was", now: "is", coming: "will be" };
  const mahaLine = (m) => {
    const ps = periods.filter((p) => p.maha === m);
    if (!ps.length) return null;
    const a0 = ps[0].a0, a1 = ps[ps.length - 1].a1;
    const status = m.end <= nowJd ? "past" : m.start <= nowJd ? "now" : "coming";
    const activeM = link[m.lord].s >= 1.5, actives = ps.filter((p) => p.active);
    const avg = ps.reduce((s, p) => s + p.tone, 0) / ps.length;
    const mid = (a0 + a1) / 2, phrase = phraseAt(mid, toneOf(avg));
    if (!phrase) return null;
    const y0 = m.start < chart.jd ? `birth (${chart.input.date.slice(0, 4)})` : year(m.start_date);
    let t = `${cap(range(a0, a1))} (${m.name} mahadasa, ${y0}–${year(m.end_date)}): this ${tense[status]} a period of ${phrase}`;
    t += activeM ? `, and ${A.what} ${status === "past" ? "were" : status === "now" ? "are" : "will be"} in focus throughout (${m.name}: ${link[m.lord].why.join(", ")}).`
      : actives.length ? "." : `; ${A.what} ${status === "past" ? "stayed" : status === "now" ? "stay" : "will stay"} mostly in the background.`;
    // highlight the best and the hardest active bhukti
    const best = actives.filter((p) => p.tone >= 1.3).sort((x, y) => y.tone - x.tone)[0];
    const worst = actives.filter((p) => p.tone <= -0.2).sort((x, y) => x.tone - y.tone)[0];
    const hl = (p, good) => {
      const ph = phraseAt((p.a0 + p.a1) / 2, good ? "good" : "hard");
      if (!ph) return "";
      const w = `The ${p.b.name} bhukti (${range(p.a0, p.a1)}, ${year(p.b.start_date)}–${year(p.b.end_date)}) ${tense[p.status]}`;
      return ph === phrase ? ` ${w} the ${good ? "high point" : "hardest stretch"}.` : ` ${w} ${good ? "the high point, bringing" : "the hardest stretch, with"} ${ph}.`;
    };
    if (best) t += hl(best, true);
    if (worst && worst !== best) t += hl(worst, false);
    return { status, text: t, a0, a1, maha: m.name, from: year(m.start_date), to: year(m.end_date), tone: toneOf(avg), focus: activeM };
  };
  const lines = chart.dasha.mahas.map(mahaLine).filter(Boolean);
  const byMaha = Object.fromEntries(lines.map((l) => [l.from + l.maha, l]));

  // Now: the running bhukti and the next ones in this mahadasa.
  const cur = periods.find((p) => p.status === "now");
  let present = "";
  if (cur) {
    const ph = phraseAt(ageNow, toneOf(cur.tone));
    present = `Now (age ${fmtAge(ageNow)}, ${cur.maha.name}–${cur.b.name} until ${cur.b.end_date}): ${ph ? "this is a period of " + ph : "these matters are not yet active at this age"}${cur.active ? `. The period is directly linked to ${A.what} (${[...new Set([...link[cur.maha.lord].why.map((w) => cur.maha.name + " " + w), ...(cur.b.lord !== cur.maha.lord ? link[cur.b.lord].why.map((w) => cur.b.name + " " + w) : [])])].join("; ")}), so expect events in this area now` : `; the period is not directly linked to ${A.what}, so expect no major change in this area just now`}.`;
    const next = periods.filter((p) => p.status === "coming" && p.active && p.a0 < ageNow + 8).slice(0, 2);
    next.forEach((p) => {
      const ph2 = phraseAt((p.a0 + p.a1) / 2, toneOf(p.tone));
      if (ph2) present += ` ${p === next[0] ? "Next" : "After that"}, the ${p.maha.name}–${p.b.name} period (${range(p.a0, p.a1)}, from ${p.b.start_date}) will bring ${ph2}.`;
    });
  }

  return {
    age: fmtAge(ageNow), event, byMaha,
    past: lines.filter((l) => l.status === "past"),
    now: lines.filter((l) => l.status === "now"),
    future: lines.filter((l) => l.status === "coming"),
    present,
  };
}

function cap(s) { return s[0].toUpperCase() + s.slice(1); }
