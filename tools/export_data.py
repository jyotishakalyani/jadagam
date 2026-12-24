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
            "Jupiter": "Guru", "Venus": "Shukra", "Saturn": "Shani", "Kuja": "Mangal"}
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


# Yogas ported in yogas.js (same order). Display names where PyJHora's is missing or unclear.
YOGA_KEYS = ["vesi_yoga", "vosi_yoga", "ubhayachara_yoga", "nipuna_yoga", "sunaphaa_yoga", "anaphaa_yoga",
             "duradhara_yoga", "kemadruma_yoga", "chandra_mangala_yoga", "adhi_yoga", "ruchaka_yoga", "bhadra_yoga",
             "sasa_yoga", "maalavya_yoga", "hamsa_yoga", "subha_yoga", "asubha_yoga", "gaja_kesari_yoga",
             "guru_mangala_yoga", "amala_yoga", "parvata_yoga", "kaahala_yoga", "kahala_yoga", "lakshmi_yoga",
             "saraswathi_yoga"] + [f"dhana_yoga_{n}" for n in range(118, 129)] + \
            ["dharidhra_yoga"] + [f"dharidhra_yoga_{n}" for n in range(144, 154)] + \
            [k + "_yoga" for k in (  # the rest of PVR's chapter 11 (yogas.js BOOK_YOGA_KEYS)
                "rajju musala nala maalaa sarpa gadaa sakata vihanga sringaataka hala vajra yava kamala vaapi yoopa sara "
                "sakti danda naukaa koota chatra chaapa ardha_chandra chakra samudra veenaa daama paasa kedaara soola yuga "
                "gola chaamara sankha bheri mridanga sreenaatha matsya koorma khadga kusuma kalaanidhi kalpadruma lagnaadhi "
                "hari hara brahma vishnu siva trilochana gouri chandikaa saarada bhaarathi amsaavatara devendra indra ravi "
                "bhaaskara kulavardhana vasumathi gandharva go vidyut chapa pushkala makuta jaya harsha sarala vimala").split()]
YOGA_NAMES = {"nipuna_yoga": "Budha-Aditya (Nipuna) Yoga", "gaja_kesari_yoga": "Gaja Kesari Yoga",
              "guru_mangala_yoga": "Guru Mangala Yoga", "vesi_yoga": "Vesi Yoga"}
# Rule texts corrected where they misspell a rasi or describe more than PyJHora's code checks.
RULE_FIX = [
    (r"^Gaja-Kesari Yoga: ", ""),
    (r"Jupiter32", "Jupiter"),
    (r" Alternately, this yoga is present if the 4th lord is exalted or in own sign and the 10th lord joins him\.", ""),
    (r"Aquariius", "Aquarius"), (r"Sagitarius, Pisces or Capricornn", "Sagittarius, Pisces or Cancer"),
    (r"maleefics", "malefics"), (r"Sagitariusor", "Sagittarius or"), (r"Aquarious", "Aquarius"),
    (r" NOTE: Checks only the first 3 conditions below\. 4 and 5 to be done in future version", ""),
    (r"\\n", " "), (r"aspectedby", "aspected by"), (r"identicalwith", "identical with"), (r"shouldbe", "should be"),
]
DOSHA_NAMES = {"kala_sarpa": "Kala Sarpa Dosha", "manglik": "Manglik (Kuja) Dosha", "pitru": "Pitru Dosha",
               "guru_chandal": "Guru Chandala Dosha", "ganda_moola": "Ganda Moola Dosha",
               "kalathra": "Kalathra Dosha", "ghata": "Ghata Dosha", "shrapit": "Shrapit Dosha"}


LOWER_NAMES = {"sun": "Surya", "moon": "Chandra", "mars": "Mangal", "mercury": "Budha", "jupiter": "Guru",
               "venus": "Shukra", "saturn": "Shani", "rahu": "Rahu", "ketu": "Ketu"}


def fix(text):
    s = re.sub(r"\s*<br\s*/?>\s*", " ", str(text))
    for a, b in RULE_FIX:
        s = re.sub(a, b, s)
    # In these texts lowercase planet names are planets too ("sun, moon, rahu or ketu").
    s = re.sub(r"\b(" + "|".join(LOWER_NAMES) + r")\b", lambda m: LOWER_NAMES[m.group(1)], s)
    return re.sub(r"\s+", " ", indianize(s)).strip()


def yoga_texts():
    def load(name):
        with open(os.path.join(LANG, name), encoding="utf-8") as f:
            return json.load(f)
    y, r, d = load("yoga_msgs_en.json"), load("raja_yoga_msgs_en.json"), load("dosha_msgs_en.json")
    yogas = {k: [YOGA_NAMES.get(k, y[k][0]), fix(y[k][1]), fix(y[k][2])] for k in YOGA_KEYS}
    # PyJHora's text for the combined Dharidhra yoga describes its method 1; its default (method 2) is any of
    # B.V. Raman's #144-#153.
    yogas["dharidhra_yoga"][1] = "One of B.V. Raman's Dharidhra yoga combinations (#144 to #153) is present."
    # PyJHora's text for Sakata yoga is B.V. Raman's (Chandra 6/8/12 from Guru); its code, and the site, check PVR's
    # Naabhasa Sakata yoga, so the rule and result here follow PVR ch. 11 (in our own words).
    yogas["sakata_yoga"][1] = "All the planets occupy the 1st and 7th houses from the Lagna."
    yogas["sakata_yoga"][2] = ("Illness and a hard working life, with little support from friends or family; the book's "
                               "image is of one who lives by pulling a cart. Sakata means a cart.")
    yogas["hara_yoga"][1] = "Benefics occupy the 4th, 9th and 8th houses counted from the 7th lord."
    for k, v in yogas.items():
        v[1] = re.sub(r"^\]", "", re.sub(r"exchange35", "exchange", v[1]))
        v[2] = re.sub(r"(^|\. )Person ", r"\1The person ", v[2])
    from jhora import utils
    utils.set_language("en")
    rs = utils.resource_strings
    return {
        "source": "PyJHora lang/yoga_msgs_en.json, raja_yoga_msgs_en.json and dosha_msgs_en.json; English planet "
                  "and rasi names replaced with Indian names, and a few spelling fixes.",
        "yogas": yogas,
        "raja": {k: [v[0], fix(v[1]), fix(v[2])] for k, v in r.items()},
        "doshas": {k: [fix(t) for t in v] for k, v in d.items()},
        "dosha_names": DOSHA_NAMES,
        "guru_stronger": {"7": fix(rs["guru_stronger_than_rahu"]), "8": fix(rs["guru_stronger_than_ketu"])},
    }


def main():
    write("tables.json", {
        "source": "PyJHora const.py",
        "house_strengths_of_planets": const.house_strengths_of_planets[:9],
        "moola_trikona_of_planets": const.moola_trikona_of_planets[:9],
        "planet_relations": const.planet_relations,  # natural: 3 friend, 2 neutral, 1 enemy, 5 itself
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

    write("yogas.json", yoga_texts())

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
