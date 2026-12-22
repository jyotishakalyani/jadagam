# Jadagam (test site)

A static web page that draws a South Indian rasi chakra and its predictions. Everything is calculated in the visitor's browser, so birth details never leave their device.

**Live site:** https://ramkumaran.github.io/jadagam/

## What it shows

- **Rasi chakra:** each graha in its rasi with its degree, its dignity (Uchcha, Neecha, Swakshetra, Mitra, Shatru) and a retrograde mark. Each rasi is tinted by tattva (Mesha fire, Vrishabha earth, Mithuna air, Kataka water, repeating) and labelled with its bhava number and purushartha (Dharma, Artha, Kama, Moksha, counted from Lagna).
- **Interactive drishti:** tap a graha to light up the bhavas it aspects, or tap a rasi to see which grahas aspect it. Every graha aspects the 7th house from itself. Shani also aspects the 3rd and 10th, Kuja the 4th and 8th, and Guru the 5th and 9th.
- **Drishti grid:** the 9 grahas by the 12 bhavas, showing each aspect at a glance.
- **Tables** of graha positions and bhavas.
- **Predictions:** PyJHora's classical texts (Janma rasi, grahas in bhavas, bhava lords) and the Vimsottari dasa with its bhuktis, including the period running now.

## How it works

| File | Purpose |
|---|---|
| `engine.js` | Chart engine: a JavaScript port of the parts of [PyJHora](https://pypi.org/project/PyJHora/) this site uses, with the same Swiss Ephemeris settings |
| `app.js`, `index.html` | The page: chakra, drishti grid, tables, predictions |
| `vendor/swisseph-wasm/` | [swisseph-wasm](https://github.com/prolaxu/swisseph-wasm) 1.1.0: Swiss Ephemeris 2.10.03 compiled to WebAssembly, with its data files for 1800–2400 |
| `data/` | PyJHora's prediction texts, dignity tables and city list, exported by `tools/export_data.py` |
| `tools/` | `reference.py` computes test charts with PyJHora; `compare.mjs` checks this engine against them |

**Checked against PyJHora 5.0.8.5:** 8 charts across 6 ayanamsas, both hemispheres and several time zones. All positions agree to within 0.001″, and all 720 dasa and bhukti dates are identical. To repeat the check:

```
python tools/reference.py > tools/reference.json   # needs PyJHora installed
node tools/compare.mjs
```

## Notes

- The city list gives each place's current standard time zone, with no daylight-saving history. For births during daylight saving time, add 1 hour to the time zone field.
- Rahu and Ketu are given only the 7th aspect. Ketu is Rahu + 180°, using PyJHora's default true node.
- The dasa uses PyJHora's default year length (true tropical year).
- Prediction texts are general in nature: PyJHora's excerpts from B.V. Raman's *How to Judge a Horoscope*, with Indian graha names.

## Licence

AGPL-3.0, because it includes the Swiss Ephemeris (AGPL edition, © Astrodienst AG) and is derived from PyJHora (AGPL-3.0). See `LICENSE`.
