"""Reference Narayana dasas (rasi chart, D9, D10) and Ashtottari mahadasas from PyJHora, for tools/dasa_compare.mjs.

    python tools/dasa_reference.py       # writes tools/dasa_reference.json
"""
import json
import os

from jhora import const, utils
from jhora.horoscope.dhasa.raasi import narayana
from jhora.horoscope.dhasa.graha import ashtottari
from jhora.panchanga import drik

CASES = [  # the same charts as tools/reference.py
    ("1947-08-15", "00:00:00", 28.6667, 77.2167, 5.5, "LAHIRI"),
    ("1990-01-01", "06:30:00", 13.08784, 80.27847, 5.5, "LAHIRI"),
    ("1969-07-20", "20:17:00", 40.7128, -74.006, -4.0, "LAHIRI"),
    ("2001-03-14", "23:55:30", 51.5074, -0.1278, 0.0, "RAMAN"),
    ("1984-11-02", "12:05:00", 19.076, 72.8777, 5.5, "KP"),
    ("2015-06-21", "04:40:00", -33.8688, 151.2093, 10.0, "TRUE_CITRA"),
    ("1955-02-24", "19:15:00", 37.7749, -122.4194, -8.0, "TRUE_PUSHYA"),
    ("2024-12-31", "18:00:00", 12.9716, 77.5946, 5.5, "YUKTESHWAR"),
]

out = []
for date, time, lat, lon, tz, ayan in CASES:
    drik.set_ayanamsa_mode(ayan)
    y, m, d = map(int, date.split("-"))
    hh, mi, ss = map(int, time.split(":"))
    dob, tob, place = drik.Date(y, m, d), (hh, mi, ss), drik.Place("x", lat, lon, tz)
    case = {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan, "narayana": {}}
    for n in (1, 9, 10):
        rows = narayana.narayana_dhasa_for_divisional_chart(dob, tob, place, divisional_chart_factor=n,
                                                            dhasa_level_index=const.MAHA_DHASA_DEPTH.ANTARA)
        mahas = []
        for (md, ad), start, dur in rows:
            if not mahas or mahas[-1]["rasi"] != md or len(mahas[-1]["antars"]) == 12:
                mahas.append({"rasi": md, "start": start, "antars": []})
            mahas[-1]["antars"].append(ad)
        case["narayana"][str(n)] = mahas
    rows = ashtottari.get_dhasa_antardhasa(dob, tob, place, dhasa_level_index=const.MAHA_DHASA_DEPTH.MAHA_DHASA_ONLY)
    case["ashtottari"] = [{"lord": l[0] if isinstance(l, tuple) else l, "start": s} for l, s, _ in rows]
    out.append(case)
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "dasa_reference.json"), "w", newline="\n") as f:
    json.dump(out, f, indent=1)
