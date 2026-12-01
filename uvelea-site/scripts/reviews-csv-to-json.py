#!/usr/bin/env python3
"""Convert a CSV of REAL customer reviews into assets/data/reviews.json.

Columns (same as the template sheet): Langue, Nom, Wilaya, Review, Date (optional).
Only add reviews customers really sent and agreed to have published.
Rows whose name or note column says "fictif" / "fictional" are refused.

Usage: python3 scripts/reviews-csv-to-json.py avis.csv > assets/data/reviews.json
"""
import csv, json, sys

LANG = {"العربية": "ar", "دارجة جزائرية": "dz", "français": "fr", "francais": "fr"}

def main(path):
    out, refused = [], 0
    with open(path, newline="", encoding="utf-8-sig") as f:
        for row in csv.DictReader(f):
            cells = " ".join(str(v) for v in row.values() if v).lower()
            if "fictif" in cells or "fictional" in cells:
                refused += 1
                continue
            name = (row.get("Nom") or "").strip()
            text = (row.get("Review") or "").strip()
            if not name or not text:
                continue
            out.append({
                "name": name,
                "wilaya": (row.get("Wilaya") or "").strip(),
                "lang": LANG.get((row.get("Langue") or "").strip().lower(), "ar"),
                "text": text,
                "date": (row.get("Date") or "").strip(),
            })
    if refused:
        print(f"{refused} ligne(s) marquée(s) fictive(s) ignorée(s).", file=sys.stderr)
    json.dump(out, sys.stdout, ensure_ascii=False, indent=2)

if __name__ == "__main__":
    main(sys.argv[1])
