"""Temporary and compound relationships of the test charts with PyJHora (house._get_compound_relationships_of_planets),
for tools/relation_compare.mjs to check pvr.js against. Also records PyJHora's own test chart of Sree Rama.

    python tools/relation_reference.py        # writes tools/relation_reference.json (the 60 charts of yoga_reference.py)
    python tools/relation_reference.py 300    # 8 fixed + 300 random charts
"""
import json
import os
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import charts, house
from jhora.panchanga import drik

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yoga_reference import cases  # noqa: E402  (same test charts)


def compound(signs):
    h_to_p = ["" for _ in range(12)]
    for p, s in enumerate(signs):
        h_to_p[s] = str(p) if h_to_p[s] == "" else h_to_p[s] + "/" + str(p)
    return [[(None if p == q else row[q]) for q in range(9)] for p, row in enumerate(house._get_compound_relationships_of_planets(h_to_p))]


def main():
    n_random = int(sys.argv[1]) if len(sys.argv) > 1 else 52
    swe.set_ephe_path(const._ephe_path)
    out = []
    for date, time, lat, lon, tz, ayan in cases(n_random):
        y, m, d = map(int, date.split("-"))
        hh, mi, ss = map(int, time.split(":"))
        drik.set_ayanamsa_mode(ayan)
        jd = utils.julian_day_number((y, m, d), (hh, mi, ss))
        pp = charts.rasi_chart(jd, drik.Place("test", lat, lon, tz))
        signs = [int(s) for _, (s, _) in pp[1:10]]
        out.append({"input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
                    "signs": signs, "compound": compound(signs)})
    rama = [0, 3, 9, 1, 3, 11, 6, 8, 2]  # PyJHora tests/pvr_tests.py chart_rama (the book's Figure 1)
    res = {"charts": out, "rama": {"signs": rama, "compound": compound(rama)}}
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "relation_reference.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(res, f, separators=(",", ":"))
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
