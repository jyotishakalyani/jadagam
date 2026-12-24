# Jadagam (test site)

*Pranams to Shri K.N. Rao and Shri P.V.R. Narasimha Rao.*

This is a novice attempt to display a birth chart (jadagam) from birth data, with predictions based on the planetary positions. It is a learning project, not professional astrological advice.

A static web page that draws a South Indian rasi chakra and its predictions. Everything is calculated in the visitor's browser, so birth details never leave their device.

**Live site:** https://jyotishakalyani.github.io/jadagam/

## What it shows

- **Rasi chakra:** each graha in its rasi with its degree, its dignity (Uchcha, Neecha, Swakshetra, Mitra, Shatru) and a retrograde mark. Each rasi is tinted by tattva (Mesha fire, Vrishabha earth, Mithuna air, Kataka water, repeating) and labelled with its bhava number and purushartha (Dharma, Artha, Kama, Moksha, counted from Lagna).
- **Interactive drishti:** tap a graha to light up the bhavas it aspects, or tap a rasi to see which grahas aspect it. Every graha aspects the 7th house from itself. Shani also aspects the 3rd and 10th, Mangal the 4th and 8th, and Guru the 5th and 9th.
- **Divisional charts:** all 20 vargas PyJHora calculates up to D60 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D16, D20, D24, D27, D30, D40, D45, D60), one at a time in tabs, with PyJHora's default method for each and vargottama grahas marked in the Navamsa. The download and printout show all 20. See `vargas.js`.
- A **nakshatra pada chakra**: the rasi chart with each rasi's 9 padas, showing which nakshatra pada every graha and the Lagna occupy.
- **Chart style:** the Rasi Chakra and the divisional charts can be shown South Indian (fixed rasis) or North Indian (fixed bhavas, H1 in the top diamond, rasi numbers 1 = Mesha). The choice is remembered in the browser and used for downloads and prints.
- **Yogas and doshas:** the classical yogas of the rasi chart (D1), found with PyJHora's own rules and shown with its texts: Ravi yogas (Vesi, Vosi, Ubhayachara, Budha-Aditya), Chandra yogas (Sunapha, Anapha, Duradhara, Kemadruma, Chandra-Mangala, Adhi), the five Pancha Mahapurusha yogas, Gaja Kesari, Guru-Mangala, Amala, Parvata, Kaahala and Kahala, Lakshmi, Saraswathi, Subha and Asubha, the eleven Dhana yogas (B.V. Raman #118–128) and the Dharidhra yogas (#144–153); the Dharma Karmadhipati, Vipareetha and Neecha Bhanga Raja yogas, with the grahas that form them; and the doshas: Kala Sarpa, Manglik (with its exceptions), Pitru, Guru Chandala, Ganda Moola, Kalathra, Ghata and Shrapit. See `yogas.js`.
- **Combust and retrograde grahas:** short readings for each combust (asta, within the classical limits from Surya) or retrograde (vakri) graha. These are the site's own summary of the classical view, not PyJHora texts.
- **Predictions by topic:** the natal readings, yogas, doshas and combust/retrograde readings regrouped sentence by sentence under Appearance, Personality (character traits), Education, Health, Wealth, Career, Parents, Siblings, Enemies, Business, Housing, Vehicles, Travel, Marriage, Children and Other, using keywords and the bhava each reading comes from. Shown one topic at a time, in tabs; the download and printout list every topic. See `topics.js`.
- **Conditional readings become conclusions:** the Grahas in bhavas and Bhava lords readings are full of sentences like "If the 7th lord is weak, there may be no children". Before they go into Predictions by topic, each one is checked against the chart (`conditions.js`): the graha it speaks of (the lord of the bhava for a Bhava lords reading, the planet for a Grahas in bhavas reading, or any lord or graha the sentence names) is judged, and the sentence is kept as a firm conclusion with the reasons in brackets when the condition holds, or left out when it does not. A graha's score counts its dignity, its bhava from the Lagna (kendras and trikonas strengthen, dusthanas weaken), its nakshatra lord, the navamsa (and vargottama), combustion, the benefics and malefics joining or aspecting it, and a provisional sthana bala (uchcha, kendradi and ojayugma bala); the full shadbala will replace that last part (a hook is ready in `judgeGrahas`). Placements, conjunctions, aspects, navamsa positions (from the navamsa Lagna or from another lord), exchanges and the rasi of a bhava are checked too. Following P.V.R. Narasimha Rao, a weak lord of the 6th, 8th or 12th is good (its obstacles are overcome easily) and a strong one brings trouble; the Bhava lords readings of H6, H8 and H12 say which applies. When a Bhava lords sentence assumes the lord sits with the lord of the bhava it occupies and it does not, the sentence is kept "in a smaller measure". Conditions the birth chart alone cannot settle (a dasa running, being married, other combinations, Gulika) stay as written. `tools/conditions_check.mjs` runs every conditional sentence through the 60 test charts (287 of 326 are judged).
- **A verdict and remedies for each topic:** the readings gathered under a topic come from single factors and contradict each other ("Ketu in H7: an unhappy marriage", "the 7th lord in H5: a devoted wife"). Each topic now opens with one weighed verdict (`verdicts.js`): favourable, favourable with minor setbacks, mixed (leaning one way or balanced), difficult or very difficult, with the strongest factors for and against. It comes from the area reading of that topic (rasi chart plus divisional chart), or for Personality, Appearance, Enemies and Travel from the lords and occupants of H1, H6 and H3/H9/H12. On top of the area reading it counts the influences on the key grahas — the karakas and the bhava lords: grahas joining or aspecting them, the bhava a karaka sits in, and the lord of the nakshatra each sits in (capped, so one crowded rasi cannot sink every topic). The score is then graded against the 60 reference charts (about 1 in 10 favourable, 2 in 10 favourable with minor setbacks, a third mixed, 2 in 10 difficult, 1 in 10 very difficult), with half of the chart's own average taken off so each chart shows its stronger and weaker areas; `tools/verdict_calibrate.mjs` rewrites that grading table after any change to the scoring. **Serious afflictions are flagged in red** whatever the score — the lord of a good bhava fallen weak and afflicted into the 6th, 8th or 12th; a weak karaka severely afflicted and debilitated, combust or in a dusthana; two malefics in the main bhava with no benefic help, or the bhava hemmed in by malefics; for Health the Lagna lord in H8 or severely afflicted; for Enemies a strong 6th lord in a kendra. A single sign in an otherwise favourable topic shows as an amber caution instead. About one topic in five carries a serious flag. Each sentence whose tone goes against the verdict is greyed and marked "outweighed by the verdict", or "comes only in part" when the verdict is mixed. Below it come **remedies and precautions** after P.V.R. Narasimha Rao, ch. 34, in our own words: commonsense care in the coming periods of the grahas that hold the topic back; a gemstone (Table 77, with its metal, first worn on the graha's weekday) only for a functional benefic, never for a functional malefic and never a maraka's gem while a maraka dasa runs; the good deed and grain of each graha, and fasting on its weekday; worship of the lord of the divisional chart's Lagna for that area; and the traditional Navagraha stotra shloka of each graha.
- **Sex option:** readings are adjusted for a male or female chart (sentences meant only for the other sex are hidden; for a female chart wife/husband and he/she are swapped, as PyJHora's texts are written for a male). See `gender.js`.
- **Nakshatra lords:** the pada chakra's centre table lists each body's nakshatra, pada and Vimsottari nakshatra lord.
- **Drishti panel**, with two tabs: the **wheel** (shown first), a circular view of which graha aspects which bhava with each graha's strength as a ring, and the **grid**, the 9 grahas by the 12 bhavas. The download and printout show both.
- **Tables** of graha positions and bhavas.
- **Graha condition:** each graha's placement (exalted, moolatrikona, own house, friend's, neutral's or enemy's house, debilitated) by the rules of Shri K.N. Rao's *Learn Hindu Astrology Easily*, Lesson 2, scored from 100% with deductions for weaker placements.
- **Readings from the divisional charts:** for 11 areas of life (marriage, career, wealth, children, education, property, vehicles, parents, siblings, spiritual life, health and adversity), the rasi chart is read first and then the divisional chart for that area (D9, D10, D2, D7, D24, D4, D16, D12, D3, D20, D6/D30), with the strength of the lords and karakas, the dasa periods and the transits of Guru and Shani, following the usual Parashari sequence. Each area shows every step and every factor counted, a leaning (strong support to challenging) and a confidence note, and a summary goes into Predictions by topic. This is the site's own synthesis of standard rules, not a PyJHora feature; the rules are listed at the top of `vargaread.js` and on the page.
- **From P.V.R. Narasimha Rao's *Vedic Astrology: An Integrated Approach*** (summarised in our own words, credited on the page; see `pvr.js`): the guna and direction of each rasi (§2.2.7–2.2.8) in the Bhavas table; each graha's cabinet place, sex, element and deity (§3.2.5–3.2.8) in the Graha positions table; the rasi indications (§2.3) for the look and nature of the Lagna and Chandra's rasi, the spouse (H7), the kind of work (H10), the surroundings of property (H4) and the parts of the body to look after (H6, H8); the direction of the spouse and of property (§2.2.8); the Lagna lord's element (§3.2.8); his first-child indication from male and female grahas influencing H5 (§3.2.7), shown as an indication only; and the taste of each graha (ch. 3), with the favourite tastes from the grahas influencing H2 and his diet advice in the Health reading (he times it with Shoola dasa, which the site does not calculate yet). Also from the book: each graha's mood by dignity (own rasi = home, moolatrikona = office, exaltation = favourite picnic, debilitation = worst party) in the Graha positions table; a Graha relationships panel with the temporary and compound relationships (ch. 3, Table 8; checked against PyJHora with `tools/relation_compare.mjs`), also used to say how the dasa and bhukti lords get on; what each divisional chart is read for and its plane (physical, mental, sub-conscious, karmic) from §6.3–6.4; and a D4 living-abroad reading from §6.5.
- **Your life in each area, and the Life timeline:** every divisional-chart reading now ends in predictions for the person's whole life, by age: what the earlier periods brought, what the running period brings now, and what the coming mahadasas will bring, with the main event of the area (marriage, first child, career start, own home) placed in the earliest strong dasa period of its usual age window. Each area opens with one general reading (what good, mixed and hard periods bring at each stage of life), then gives each mahadasa only what is specific to it, with a bhukti-by-bhukti list under it; the step-by-step chart working is folded away under "How this was worked out". The Children reading also indicates the number of children (from the 5th bhava in the rasi chart and the D7, its lord and Guru). The Life timeline card shows every area, mahadasa by mahadasa, as good, mixed or hard. Each period is judged by how strongly its lords are tied to the area's bhavas in the rasi chart and the divisional chart, and how strong they are there (see `lifeline.js`). This is the site's own synthesis of standard dasa rules, not a PyJHora feature.
- **Karakas:** the chara karakas (PyJHora's 8-karaka method, which is the book's: AK to DK by degrees in the rasi, Rahu counted backwards) in a column of the Graha positions table and under Predictions by topic, and the sthira (fixed) karakas of the relatives (PyJHora `house.sthira_karakas`, using its stronger-planet rules). Both are checked against PyJHora with `tools/karaka_compare.mjs` (60 charts, plus the book's Example 28; 1008 charts in a stress run, 0 mismatches). In each area reading the natural karakas are those of P.V.R. Narasimha Rao, ch. 8 (marriage Shukra, and Guru too for a woman; career Surya and Budha with the AmK; wealth Guru and Shukra; property Mangal, with Chandra for the mother's wealth; vehicles Shukra, Mangal and Shani; siblings Mangal and Guru; health Surya, Mangal, Shani, Budha and Rahu; and so on), each read by the house counted from it (the 7th from Shukra, the 4th from Chandra and so on), with the area's chara and sthira karakas. Conditional lines name hands-on or machinery work (Shani or Mangal strongly linked to H10/the D10), a religious profession (Guru linked to H10 with H9/H12) and money work (Budha linked to H2/H11/H10). Marriage is not predicted after age 50: later periods speak of married life and the spouse.
- **The last 6 months and the coming year:** the Vimsottari bhuktis running in that time, with PyJHora's readings, and the transits (gochara) of Shani, Guru, Rahu and Ketu counted from the Janma rasi, with short readings by the usual classical rules (Sade Sati, Ashtama Shani and so on). See `readings.js`.
- **Predictions:** PyJHora's classical texts (Janma rasi, grahas in bhavas, bhava lords) and the Vimsottari dasa with its bhuktis, including the period running now.

## How it works

| File | Purpose |
|---|---|
| `engine.js` | Chart engine: a JavaScript port of the parts of [PyJHora](https://pypi.org/project/PyJHora/) this site uses, with the same Swiss Ephemeris settings |
| `vargas.js` | Divisional charts D2–D60: a port of PyJHora's varga functions in `charts.py`, default method for each |
| `vargaread.js` | Readings from the divisional charts, by area of life (the site's own rule-based synthesis) |
| `lifeline.js` | Life predictions by age for each area (past, now, coming), from the dasa periods |
| `pvr.js` | Rasi and graha qualities from P.V.R. Narasimha Rao's book, and the readings built on them |
| `yogas.js` | Yogas, Raja yogas and doshas: a line-by-line port of PyJHora's `yoga.py`, `raja_yoga.py` and `dosha.py` for the rasi chart |
| `readings.js` | Turns the yogas, doshas, combust/retrograde grahas and the period outlook into readings |
| `verdicts.js` | The weighed verdict per topic, the tone of each sentence against it, and the remedies (PVR ch. 34) |
| `conditions.js` | Judges each graha's strength and resolves the "If ..." sentences of the natal readings into conclusions (the site's own synthesis) |
| `app.js`, `index.html` | The page: chakra, drishti grid, tables, predictions |
| `vendor/swisseph-wasm/` | [swisseph-wasm](https://github.com/prolaxu/swisseph-wasm) 1.1.0: Swiss Ephemeris 2.10.03 compiled to WebAssembly, with its data files for 1800–2400 |
| `data/` | PyJHora's prediction and yoga texts, dignity tables and city list, exported by `tools/export_data.py` |
| `tools/` | `reference.py` computes test charts with PyJHora and `compare.mjs` checks this engine against them; `yoga_reference.py` and `yoga_compare.mjs` do the same for the yogas and doshas, `varga_reference.py` and `varga_compare.mjs` for the divisional charts, `relation_reference.py` and `relation_compare.mjs` for the graha relationships, and `karaka_reference.py` and `karaka_compare.mjs` for the chara and sthira karakas; `conditions_check.mjs` runs the conditional sentences and the topic verdicts through the test charts, `verdict_calibrate.mjs` grades the verdicts on them |

**Checked against PyJHora 5.0.8.5:** 8 charts across 6 ayanamsas, both hemispheres and several time zones. All positions agree to within 0.001″, and all 720 dasa and bhukti dates are identical. To repeat the check:

```
python tools/reference.py > tools/reference.json   # needs PyJHora installed
node tools/compare.mjs
```

**Yogas and doshas checked against PyJHora 5.0.8.5:** 60 charts (the 8 above and 52 random ones, 6 ayanamsas, 16 cities), 61 checks per chart (every yoga, Raja yoga with its pairs, dosha with its exceptions and reasons, the benefic/malefic lists and the tithi): no differences. A further run on 3,008 random charts (183,488 checks) also gave no differences. To repeat:

```
python tools/yoga_reference.py       # writes tools/yoga_reference.json; add a number for more random charts
node tools/yoga_compare.mjs
```

**Divisional charts checked against PyJHora 5.0.8.5:** the same 60 charts, 19 vargas each, the Lagna and all 9 grahas (11,400 checks): no differences. A run on 1,508 random charts (286,520 checks) also gave no differences. To repeat:

```
python tools/varga_reference.py      # writes tools/varga_reference.json
node tools/varga_compare.mjs
node tools/relation_compare.mjs
node tools/karaka_compare.mjs
node tools/conditions_check.mjs     # the "If ..." sentences: how many are judged, no errors
node tools/verdict_calibrate.mjs    # re-grade the topic verdicts on the 60 charts (after changing the scoring)
```

## Notes

- When you change `app.js`, `engine.js`, `strength.js`, `gender.js`, `topics.js`, `yogas.js`, `readings.js`, `vargas.js`, `vargaread.js`, `pvr.js`, `karakas.js`, `lifeline.js`, `conditions.js` or `verdicts.js` (or a file in `data/`), raise the `?v=` number in `index.html`, in the imports at the top of `app.js` and in the other modules that carry it (`vargaread.js`, `karakas.js`, `topics.js`, `conditions.js`, `verdicts.js`), so visitors never load a mix of old and new files.

- The city list gives each place's current standard time zone, with no daylight-saving history. For births during daylight saving time, add 1 hour to the time zone field.
- Rahu and Ketu are given only the 7th aspect. Ketu is Rahu + 180°, using PyJHora's default true node.
- The dasa uses PyJHora's default year length (true tropical year).
- Yogas follow PyJHora's code, with its default settings, including where it differs from the textbooks (for example, it counts Chandra as a benefic only when waxing, and its combined Dharidhra yoga is any of B.V. Raman's #144–153). One exception: PyJHora's `get_raja_yoga_details` builds the Lagna from the degree within its rasi, which always places it in Mesha; the site applies PyJHora's Raja yoga rules to the real Lagna instead.
- Prediction texts are general in nature: PyJHora's excerpts from B.V. Raman's *How to Judge a Horoscope*, with Indian graha names.

## With gratitude

- **Shri K.N. Rao**, whose *Learn Hindu Astrology Easily* gives the graha condition rules used here.
- **Shri P.V.R. Narasimha Rao**, author of Jagannatha Hora, whose work inspired this project; the calculations follow [PyJHora](https://pypi.org/project/PyJHora/), a Python implementation of Jagannatha Hora's methods.

## Licence

AGPL-3.0, because it includes the Swiss Ephemeris (AGPL edition, © Astrodienst AG) and is derived from PyJHora (AGPL-3.0). See `LICENSE`.
