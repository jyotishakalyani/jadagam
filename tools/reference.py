"""Compute reference charts with PyJHora, for tools/compare.mjs to check the JavaScript engine against.

    python tools/reference.py > tools/reference.json
"""
import json
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import charts
from jhora.horoscope.prediction import dasha_prediction
from jhora.panchanga import drik

CASES = [
    ("1947-08-15", "00:00:00", 28.6667, 77.2167, 5.5, "LAHIRI"),
    ("1990-01-01", "06:30:00", 13.08784, 80.27847, 5.5, "LAHIRI"),
    ("1969-07-20", "20:17:00", 40.7128, -74.006, -4.0, "LAHIRI"),
    ("2001-03-14", "23:55:30", 51.5074, -0.1278, 0.0, "RAMAN"),
    ("1984-11-02", "12:05:00", 19.076, 72.8777, 5.5, "KP"),
    ("2015-06-21", "04:40:00", -33.8688, 151.2093, 10.0, "TRUE_CITRA"),
    ("1955-02-24", "19:15:00", 37.7749, -122.4194, -8.0, "TRUE_PUSHYA"),
    ("2024-12-31", "18:00:00", 12.9716, 77.5946, 5.5, "YUKTESHWAR"),
]


def ymd(t):
    return f"{int(t[0]):04d}-{int(t[1]):02d}-{int(t[2]):02d}"


out = []
for date, time, lat, lon, tz, ayan in CASES:
    y, m, d = map(int, date.split("-"))
    hh, mi, ss = map(int, time.split(":"))
    place = drik.Place("test", lat, lon, tz)
    swe.set_ephe_path(const._ephe_path)
    drik.set_ayanamsa_mode(ayan)
    jd = utils.julian_day_number((y, m, d), (hh, mi, ss))
    pos = charts.rasi_chart(jd, place)
    lagna = None
    planets = {}
    for p, (sign, deg) in pos:
        if p == const._ascendant_symbol or p == "L":
            lagna = int(sign) * 30 + float(deg)
        elif isinstance(p, int) and 0 <= p <= 8:
            planets[p] = int(sign) * 30 + float(deg)
    report = dasha_prediction.vimsottari_report((y, m, d), (hh, mi, ss), place)
    out.append({
        "input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
        "lagna": lagna, "planets": [planets[i] for i in range(9)],
        "retro": sorted(drik.planets_in_retrograde(jd, place) or []),
        "ayanamsa_value": drik.get_ayanamsa_value(jd),
        "mahas": [{"lord": r["lord"], "start": ymd(r["start"]), "end": ymd(r["end"]),
                   "bhuktis": [[ymd(b["start"]), ymd(b["end"]), b["index"]] for b in r["bhuktis"]]}
                  for r in report],
    })
json.dump(out, sys.stdout, indent=1)
