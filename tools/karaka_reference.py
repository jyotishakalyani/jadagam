"""Chara karakas of the test charts with PyJHora, for tools/karaka_compare.mjs to check karakas.js against.
Records house.chara_karakas (the 8-karaka list), charts.chara_karakas under each const.CHARA_KARAKA_METHOD
and house.sthira_karakas (the fixed karakas, from the stronger-planet rules).

    python tools/karaka_reference.py        # writes tools/karaka_reference.json (the 60 charts of yoga_reference.py)
    python tools/karaka_reference.py 300    # 8 fixed + 300 random charts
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


def by_method(pp, m):
    """charts.chara_karakas gives planet -> [karaka names]; turn it into the karaka -> planet list."""
    d = charts.chara_karakas(pp, m)
    out = [None] * 8
    for p, names in d.items():
        for n in names:
            out[const.chara_karaka_names.index(n)] = p
    return out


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
        out.append({"input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
                    "degs": [round(x, 6) for _, (_, x) in pp[1:9]],
                    "house": house.chara_karakas(pp),
                    "sthira": house.sthira_karakas(pp),
                    "methods": {int(mm): by_method(pp, mm) for mm in const.CHARA_KARAKA_METHOD}})
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "karaka_reference.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"charts": out}, f, separators=(",", ":"))
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
