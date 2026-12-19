#!/usr/bin/env python3
"""Publish or update a student-facing INGNITION Prezi entry."""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
LESSONS = ROOT / "data" / "lessons.json"

def clean_text(value, field, max_length):
    value = str(value or "").strip()
    if not value or len(value) > max_length or any(ord(c) < 32 or ord(c) == 127 for c in value):
        raise ValueError(f"{field}: enter a non-empty value of at most {max_length} characters.")
    return value

def clean_prezi(value):
    value = clean_text(value, "Prezi link", 2048)
    if any(c.isspace() for c in value):
        raise ValueError("Prezi link must not contain spaces.")
    url = urlsplit(value)
    hostname = (url.hostname or "").lower()
    if (
        url.scheme != "https"
        or not (hostname == "prezi.com" or hostname.endswith(".prezi.com"))
        or url.username is not None
        or url.password is not None
        or url.port is not None
        or not url.path.strip("/")
    ):
        raise ValueError("Provide a shareable HTTPS link to a presentation on prezi.com.")
    return value

def publish(catalogue, inputs):
    group = clean_text(inputs.get("group", ""), "Group", 40)
    valid = {g["id"] for g in catalogue["groups"]}
    if group not in valid:
        raise ValueError("Wybierz grupę studentów z listy.")
    semester = clean_text(str(inputs.get("semester") or "").strip() or "1", "Semestr", 80)
    title = clean_text(inputs.get("title", ""), "Tytuł", 160)
    url = clean_prezi(inputs.get("prezi_url", ""))
    lessons = catalogue["lessons"]
    raw_number = str(inputs.get("lesson_number") or "").strip()
    if raw_number:
        if re.fullmatch(r"[0-9]{1,3}", raw_number) is None or int(raw_number) < 1:
            raise ValueError("Numer zajęć musi być liczbą całkowitą od 1 do 999.")
        number = int(raw_number)
    else:
        same_group = [l for l in lessons if l.get("group") == group and str(l.get("semester")) == semester]
        # An accidental retry with the same Prezi URL updates the existing item.
        identical = next((l for l in same_group if any(r.get("url") == url and str(r.get("label", "")).casefold() == "prezi"
            for r in l.get("resources", [])) and str(l.get("number", "")).isdecimal()), None)
        if identical is not None:
            number = int(identical["number"])
        else:
            number = max((int(l["number"]) for l in same_group if str(l.get("number", "")).isdecimal()), default=0) + 1
        if number > 999:
            raise ValueError("Brak wolnych numerów zajęć w tym semestrze.")
    existing = next((l for l in lessons if l.get("group") == group
        and str(l.get("semester")) == semester and str(l.get("number")) == str(number)), None)
    if existing is None:
        existing = {"group": group, "semester": semester, "number": number, "title": title, "resources": []}
        lessons.append(existing)
    existing["title"] = title
    existing["resources"] = [r for r in existing.get("resources", [])
        if str(r.get("label", "")).casefold() != "prezi"] + [{"label": "Prezi", "url": url}]
    group_order = {g["id"]: i for i, g in enumerate(catalogue["groups"])}
    def sort_key(l):
        semester_key = str(l.get("semester", ""))
        number_key = str(l.get("number", ""))
        return (group_order.get(l.get("group"), 999), semester_key.casefold().zfill(3),
            int(number_key) if number_key.isdecimal() else 9999, number_key)
    lessons.sort(key=sort_key)
    return catalogue

def main():
    event_path = os.environ.get("GITHUB_EVENT_PATH")
    if not event_path:
        raise SystemExit("This tool must run via the teacher workflow.")
    with open(event_path, encoding="utf-8") as file:
        inputs = json.load(file).get("inputs", {})
    catalogue = json.loads(LESSONS.read_text(encoding="utf-8"))
    try:
        publish(catalogue, inputs)
    except ValueError as exc:
        raise SystemExit(f"Publication rejected: {exc}")
    LESSONS.write_text(json.dumps(catalogue, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Presentation metadata validated and saved.")

if __name__ == "__main__":
    main()
