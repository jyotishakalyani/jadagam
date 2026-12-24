"""Find the yogas, Raja yogas and doshas of test charts with PyJHora, for tools/yoga_compare.mjs to check
yogas.js against. Calls exactly the PyJHora functions that the site ports, with their default arguments.

    python tools/yoga_reference.py            # writes tools/yoga_reference.json (60 charts)
    python tools/yoga_reference.py 300        # 8 fixed + 300 random charts
(It writes the file itself, because PyJHora prints a start-up message on standard output.)
"""
import json
import os
import random
import sys

import swisseph as swe
from jhora import const, utils
from jhora.horoscope.chart import charts, dosha, raja_yoga, yoga
from jhora.panchanga import drik

YOGAS = ["vesi_yoga", "vosi_yoga", "ubhayachara_yoga", "nipuna_yoga", "sunaphaa_yoga", "anaphaa_yoga",
         "duradhara_yoga", "kemadruma_yoga", "chandra_mangala_yoga", "adhi_yoga", "ruchaka_yoga", "bhadra_yoga",
         "sasa_yoga", "maalavya_yoga", "hamsa_yoga", "subha_yoga", "asubha_yoga", "gaja_kesari_yoga",
         "guru_mangala_yoga", "amala_yoga", "parvata_yoga", "kaahala_yoga", "kahala_yoga", "lakshmi_yoga",
         "saraswathi_yoga"] + [f"dhana_yoga_{n}" for n in range(118, 129)] + \
        ["dharidhra_yoga"] + [f"dharidhra_yoga_{n}" for n in range(144, 154)]
# The rest of PVR's chapter 11 (yogas.js bookYogaChecks). Matsya and Koorma with method 2, PVR's rule.
BOOK = ["rajju", "musala", "nala", "maalaa", "sarpa", "gadaa", "sakata", "vihanga", "sringaataka", "hala", "vajra", "yava",
        "kamala", "vaapi", "yoopa", "sara", "sakti", "danda", "naukaa", "koota", "chatra", "chaapa", "ardha_chandra", "chakra",
        "samudra", "veenaa", "daama", "paasa", "kedaara", "soola", "yuga", "gola", "chaamara", "sankha", "bheri", "mridanga",
        "sreenaatha", "matsya", "koorma", "khadga", "kusuma", "kalaanidhi", "kalpadruma", "lagnaadhi", "hari", "hara", "brahma",
        "vishnu", "siva", "trilochana", "gouri", "chandikaa", "saarada", "bhaarathi", "amsaavatara", "devendra", "indra", "ravi",
        "bhaaskara", "kulavardhana", "vasumathi", "gandharva", "go", "vidyut", "chapa", "pushkala", "makuta", "jaya", "harsha",
        "sarala", "vimala"]
BOOK = [k + "_yoga" for k in BOOK]
METHOD2 = {"matsya_yoga", "koorma_yoga"}
RAJA = ["dharma_karmadhipati_raja_yoga", "vipareetha_raja_yoga", "neecha_bhanga_raja_yoga"]

FIXED = [  # the charts of tools/reference.py
    ("1947-08-15", "00:00:00", 28.6667, 77.2167, 5.5, "LAHIRI"),
    ("1990-01-01", "06:30:00", 13.08784, 80.27847, 5.5, "LAHIRI"),
    ("1969-07-20", "20:17:00", 40.7128, -74.006, -4.0, "LAHIRI"),
    ("2001-03-14", "23:55:30", 51.5074, -0.1278, 0.0, "RAMAN"),
    ("1984-11-02", "12:05:00", 19.076, 72.8777, 5.5, "KP"),
    ("2015-06-21", "04:40:00", -33.8688, 151.2093, 10.0, "TRUE_CITRA"),
    ("1955-02-24", "19:15:00", 37.7749, -122.4194, -8.0, "TRUE_PUSHYA"),
    ("2024-12-31", "18:00:00", 12.9716, 77.5946, 5.5, "YUKTESHWAR"),
]
CITIES = [(13.0878, 80.2785, 5.5), (28.6139, 77.209, 5.5), (19.076, 72.8777, 5.5), (22.5726, 88.3639, 5.5),
          (9.9252, 78.1198, 5.5), (51.5074, -0.1278, 0.0), (40.7128, -74.006, -5.0), (-33.8688, 151.2093, 10.0),
          (35.6762, 139.6503, 9.0), (-23.5505, -46.6333, -3.0), (1.3521, 103.8198, 8.0), (55.7558, 37.6173, 3.0),
          (-26.2041, 28.0473, 2.0), (25.2048, 55.2708, 4.0), (59.9139, 10.7522, 1.0), (27.7172, 85.324, 5.75)]
AYANAMSAS = ["LAHIRI", "LAHIRI", "LAHIRI", "RAMAN", "KP", "TRUE_CITRA", "TRUE_PUSHYA", "YUKTESHWAR"]


def cases(n_random):
    rng = random.Random(20261223)
    out = list(FIXED)
    for _ in range(n_random):
        y, m, d = rng.randint(1900, 2030), rng.randint(1, 12), rng.randint(1, 28)
        lat, lon, tz = rng.choice(CITIES)
        out.append((f"{y:04d}-{m:02d}-{d:02d}", f"{rng.randint(0, 23):02d}:{rng.randint(0, 59):02d}:{rng.randint(0, 59):02d}",
                    lat, lon, tz, rng.choice(AYANAMSAS)))
    return out


def as_bool(v):
    return bool(v[0]) if isinstance(v, (list, tuple)) else bool(v)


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
        present = []
        for key in YOGAS:
            try:
                if getattr(yoga, key + "_from_jd_place")(jd=jd, place=place, divisional_chart_factor=1):
                    present.append(key)
            except Exception as e:  # get_yoga_details also treats an error as "not present"
                print("error", key, date, e, file=sys.stderr)
        for key in BOOK:
            try:
                kw = {"method": 2} if key in METHOD2 else {}
                if getattr(yoga, key + "_from_jd_place")(jd=jd, place=place, divisional_chart_factor=1, **kw):
                    present.append(key)
            except Exception as e:
                print("error", key, date, e, file=sys.stderr)
        # Raja yogas: PyJHora's raja_yoga functions on the rasi chart (Lagna first). Its wrapper
        # get_raja_yoga_details is not used: it builds the Lagna from drik.ascendant()[1], which is the degree
        # within the rasi, so it always places the Lagna in Mesha.
        pp = charts.rasi_chart(jd, place)
        ppr = pp
        pairs = raja_yoga.get_raja_yoga_pairs_from_planet_positions(ppr)
        raja = {}
        for key in RAJA:
            found = sorted([sorted([int(a), int(b)]) for a, b in pairs
                            if getattr(raja_yoga, key + "_from_planet_positions")(ppr, a, b)])
            if found:
                raja[key] = found
        # Doshas exactly as dosha.get_dosha_details calls them (also on the rasi chart).
        h_to_p = utils.get_house_planet_list_from_planet_positions(pp)
        mg = dosha.manglik(pp)
        pt = dosha.pitru_dosha(pp)
        gc = dosha.guru_chandala_dosha(pp)
        doshas = {
            "kala_sarpa": bool(dosha.kala_sarpa(h_to_p)),
            "manglik": [bool(mg[0]), sorted(mg[2]) if mg[0] else []],
            "pitru": [bool(pt[0]), pt[1]],
            "guru_chandal": [bool(gc[0]), bool(gc[1])],
            "ganda_moola": bool(dosha.ganda_moola(drik.nakshatra(jd, place)[0])),
            "kalathra": bool(dosha.kalathra(pp)),
            "ghata": bool(dosha.ghata(pp)),
            "shrapit": bool(dosha.shrapit(pp)),
        }
        nb, nm = charts.benefics_and_malefics(jd, place)
        out.append({"input": {"date": date, "time": time, "lat": lat, "lon": lon, "tz": tz, "ayanamsa": ayan},
                    "yogas": present, "raja": raja, "doshas": doshas, "benefics": nb, "malefics": nm,
                    "tithi": drik.tithi(jd, place)[0]})
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "yoga_reference.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    print(f"{len(out)} charts written to {path}", file=sys.stderr)


if __name__ == "__main__":
    main()
