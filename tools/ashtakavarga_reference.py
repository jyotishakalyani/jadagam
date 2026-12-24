"""Ashtakavarga of the test charts with PyJHora, for tools/ashtakavarga_compare.mjs to check ashtakavarga.js against.
Records ashtakavarga.get_ashtaka_varga (BAV, SAV, prastara), _trikona_sodhana, _ekadhipatya_sodhana and
sodhaya_pindas (rasi, graha and sodhya pindas), all with PyJHora's default settings.

    python tools/ashtakavarga_reference.py        # writes tools/ashtakavarga_reference.json (the 60 charts of yoga_reference.py)
    python tools/ashtakavarga_reference.py 300    # 8 fixed + 300 random charts
"""
import copy
import json
import os
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import ashtakavarga, charts
from jhora.panchanga import drik

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yoga_reference import cases  # noqa: E402  (same test charts)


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
        chart_1d = utils.get_house_planet_list_from_planet_positions(pp)
        bav, sav, pav = ashtakavarga.get_ashtaka_varga(chart_1d)
        tri = ashtakavarga._trikona_sodhana(copy.deepcopy(bav))
        eka = ashtakavarga._ekadhipatya_sodhana(copy.deepcopy(tri), chart_1d)
        rp, gp, sp = ashtakavarga.sodhaya_pindas(copy.deepcopy(bav), chart_1d)
        out.append({"input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
                    "chart": chart_1d, "bav": bav, "sav": [int(x) for x in sav],
                    "prastara": pav, "trikona": tri, "ekadhipatya": eka,
                    "pindas": [[int(x) for x in rp], [int(x) for x in gp], [int(x) for x in sp]]})
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "ashtakavarga_reference.json")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"charts": out}, f, separators=(",", ":"))
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
