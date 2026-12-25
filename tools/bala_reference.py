"""Shadbala of the test charts with PyJHora, for tools/bala_compare.mjs to check shadbala.js against.
Records strength.shad_bala and every part of it (the five sthana balas, dig bala, the nine kaala balas, cheshta,
naisargika and drik bala), plus the inputs they rest on: sunrise, sunset, midnight, day and night length, the bhava
madhyas, the tithi, the benefics and malefics, the declinations and the mean longitudes. PyJHora's default settings.

    python tools/bala_reference.py        # writes tools/bala_reference.json (the 60 charts of yoga_reference.py)
    python tools/bala_reference.py 300    # 8 fixed + 300 random charts
"""
import json
import os
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import charts, strength as S
from jhora.panchanga import drik

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from yoga_reference import cases  # noqa: E402  (same test charts)


def lst(x):
    return [float(v) for v in x]


def main():
    n_random = int(sys.argv[1]) if len(sys.argv) > 1 else 52
    swe.set_ephe_path(const._ephe_path)
    out = []
    for date, time, lat, lon, tz, ayan in cases(n_random):
        y, m, d = map(int, date.split("-"))
        hh, mi, ss = map(int, time.split(":"))
        drik.set_ayanamsa_mode(ayan)
        jd = utils.julian_day_number((y, m, d), (hh, mi, ss))
        place = drik.Place("test", lat, lon, tz)
        rasi = charts.rasi_chart(jd, place)[:const._pp_count_upto_ketu]
        d9 = charts.divisional_chart(jd, place, divisional_chart_factor=9)[:const._pp_count_upto_ketu]
        ben, mal = charts.benefics_and_malefics(jd, place, exclude_rahu_ketu=True)
        sb = S.shad_bala(jd, place)
        out.append({
            "input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
            "sun": {"rise": drik.sunrise(jd, place)[0], "set": drik.sunset(jd, place)[0],
                    "midnight": drik.midnight(jd, place), "day": drik.day_length(jd, place),
                    "night": drik.night_length(jd, place)},
            "bhava_madhya": lst(drik.bhaava_madhya(jd, place)),
            "tithi": drik.tithi(jd, place)[0], "benefics": ben, "malefics": mal,
            "declinations": lst(drik.declination_of_planets(jd, place)),
            "mean": [S.get_planet_mean_longitude(jd, place, 0)] +
                    [S.get_planet_mean_longitude_using_epoch_table(jd, place, p) for p in range(1, 7)],
            "uchcha": lst(S._uchcha_bala(rasi)), "saptavargaja": lst(S._sapthavargaja_bala1(jd, place)),
            "ojayugma": lst(S._ojayugama_bala(rasi, d9)), "kendra": lst(S._kendra_bala(rasi)),
            "drekkana": lst(S._dreshkon_bala(rasi)),
            "nathonnatha": lst(S._nathonnath_bala(jd, place)), "paksha": lst(S._paksha_bala(jd, place)),
            "tribhaga": lst(S._tribhaga_bala(jd, place)), "abda": lst(S._abdadhipathi(jd, place)),
            "masa": lst(S._masadhipathi(jd, place)), "vaara": lst(S._vaaradhipathi(jd, place)),
            "hora": lst(S._hora_bala(jd, place)), "ayana": lst(S._ayana_bala(jd, place)),
            "yuddha": lst(S._yuddha_bala(jd, place)),
            "sthana": lst(sb[0]), "kaala": lst(sb[1]), "dig": lst(sb[2]), "cheshta": lst(sb[3]),
            "naisargika": lst(sb[4]), "drik": lst(sb[5]), "total": lst(sb[6]), "rupas": lst(sb[7]),
            "ratio": lst(sb[8]),
        })
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "bala_reference.json")
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump({"charts": out}, f, separators=(",", ":"))
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
