"""Export PyJHora's prediction texts, tables and city list into JSON files for the static site.

Run with a Python environment that has PyJHora installed:
    python tools/export_data.py
Writes data/tables.json, data/predictions.json and data/places/*.json.
"""
import csv
import json
import os
import re
from collections import defaultdict

from jhora import const

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
LANG = const._LANGUAGE_PATH

RASIS = ["Mesha", "Vrishabha", "Mithuna", "Kataka", "Simha", "Kanya",
         "Tula", "Vrischika", "Dhanus", "Makara", "Kumbha", "Meena"]
SIGN_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio",
           "Sagittarius", "Capricorn", "Aquarius", "Pisces"]
EN_TO_IN = {"Sun": "Surya", "Moon": "Chandra", "Mars": "Mangal", "Mercury": "Budha",
            "Jupiter": "Guru", "Venus": "Shukra", "Saturn": "Shani"}
SYMBOLS = re.compile("[\u2609\u263d\u263e\u2642\u263f\u2643\u2640\u2644\u260a\u260b\u2648-\u2653\ufe0e\ufe0f]")


def indianize(text):
    s = SYMBOLS.sub("", str(text))
    for en, ind in EN_TO_IN.items():
        s = re.sub(rf"\b{en}\b", ind, s)
    # Western rasi names -> Indian (case-sensitive, so the disease "cancer" is left alone).
    for en, ind in zip(SIGN_EN, RASIS):
        s = re.sub(rf"\b{en}\b", ind, s)
    return s


def deep(obj):
    if isinstance(obj, dict):
        return {k: deep(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [deep(v) for v in obj]
    return indianize(obj) if isinstance(obj, str) else obj


def write(name, obj):
    path = os.path.join(DATA, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{name}: {os.path.getsize(path) // 1024} KB")


def main():
    write("tables.json", {
        "source": "PyJHora const.py",
        "house_strengths_of_planets": const.house_strengths_of_planets[:9],
        "moola_trikona_of_planets": const.moola_trikona_of_planets[:9],
        "house_owners": list(const._house_owners_list),
        "strength_codes": {"owner": const._OWNER_RULER, "exalted": const._EXALTED_UCCHAM,
                           "friend": const._FRIEND, "neutral": const._NEUTRAL_SAMAM,
                           "enemy": const._ENEMY, "debilitated": const._DEBILITATED_NEECHAM},
        "vimsottari_years": {str(k): v for k, v in const.vimsottari_dict.items()},
        "sign_en": SIGN_EN,
    })

    with open(os.path.join(LANG, "prediction_msgs_en.json"), encoding="utf-8") as f:
        msgs = json.load(f)
    with open(os.path.join(LANG, "dasha_predictions_en.json"), encoding="utf-8-sig") as f:
        dasha = json.load(f)
    write("predictions.json", {
        "source": "PyJHora lang/prediction_msgs_en.json and lang/dasha_predictions_en.json "
                  "(excerpts from B.V. Raman, How to Judge a Horoscope); English planet names "
                  "replaced with Indian names.",
        "general": deep(msgs),
        "dasha": deep(dasha),
    })

    # City list: one file per first letter, loaded only when the visitor searches.
    buckets = defaultdict(list)
    with open(os.path.join(const.ROOT_DIR, "data", "geonames_places_5k.csv"), encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            name = row["place_name"].strip()
            if not name:
                continue
            key = name[0].lower()
            key = key if "a" <= key <= "z" else "_"
            buckets[key].append([name, row["state"].strip(), row["country"].strip(),
                                 round(float(row["latitude"]), 4), round(float(row["longitude"]), 4),
                                 float(row["timezone_hours"])])
    for key, rows in sorted(buckets.items()):
        rows.sort(key=lambda r: (r[0].lower(), r[2], r[1]))
        write(f"places/{key}.json", rows)


if __name__ == "__main__":
    main()
