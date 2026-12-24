"""Divisional charts of the test charts with PyJHora, for tools/varga_compare.mjs to check vargas.js against.
For each chart and each varga it records the rasi of the Lagna and the nine grahas, using PyJHora's
charts.divisional_positions_from_rasi_positions with its default method for every chart.

    python tools/varga_reference.py           # writes tools/varga_reference.json (the 60 charts of yoga_reference.py)
    python tools/varga_reference.py 300       # 8 fixed + 300 random charts
"""
import json
import os
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import charts
from jhora.panchanga import drik

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yoga_reference import cases  # noqa: E402  (same test charts)

FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16, 20, 24, 27, 30, 40, 45, 60]


def main():
    n_random = int(sys.argv[1]) if len(sys.argv) > 1 else 52
    swe.set_ephe_path(const._ephe_path)
    out = []
    for date, time, lat, lon, tz, ayan in cases(n_random):
        y, m, d = map(int, date.split("-"))
        hh, mi, ss = map(int, time.split(":"))
        place = drik.Place("test", lat, lon, tz)
        drik.set_ayanamsa_mode(ayan)
        jd = utils.julian_day_number((y, m, d), (hh, mi, ss))
        pp = charts.rasi_chart(jd, place)  # [['L',(sign,deg)], [0,(sign,deg)], ...]
        vargas = {}
        for n in FACTORS:
            dp = charts.divisional_positions_from_rasi_positions(pp, divisional_chart_factor=n)
            vargas[n] = [int(s) for _, (s, _) in dp]
        out.append({"input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
                    "rasi": [[int(s), float(l)] for _, (s, l) in pp], "vargas": vargas})
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "varga_reference.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"))
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
