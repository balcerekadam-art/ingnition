#!/usr/bin/env python3
"""Publish or update a student-facing INGNITION Prezi entry."""
import json
import os
import re
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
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

def parse_lesson_numbers(value):
    """Accept individual numbers, joined numbers, and inclusive ranges."""
    text = clean_text(value, "Numer zajęć", 80)
    parts = re.split(r"\s*(\band\b|\bi\b|\boraz\b|[&+,;/\-–—])\s*", text, flags=re.IGNORECASE)
    numbers = []
    previous = None
    for i, part in enumerate(parts[::2]):
        match = re.fullmatch(r"(?:(?:p|lessons?|zajęcia)\s*)?([0-9]{1,3})", part.strip(), flags=re.IGNORECASE)
        if not match or int(match.group(1)) < 1:
            raise ValueError("Wpisz numer, np. 1, P10, 1 and 2, 1/2 lub 1–3.")
        n = int(match.group(1))
        if i and parts[2*i-1] in ("-", "–", "—"):
            if n < previous:
                raise ValueError("Zakres numerów zajęć musi rosnąć, np. 1–3.")
            numbers.extend(range(previous + 1, n + 1))
        else:
            numbers.append(n)
        previous = n
    return tuple(sorted(set(numbers)))

def existing_numbers(lesson):
    try:
        return parse_lesson_numbers(lesson.get("number"))
    except ValueError:
        return ()

def format_lesson_numbers(numbers):
    numbers = tuple(sorted(set(numbers)))
    if len(numbers) == 1:
        return numbers[0]
    groups = []
    start = end = numbers[0]
    for n in numbers[1:]:
        if n == end + 1:
            end = n
        else:
            groups.append(str(start) if start == end else f"{start}–{end}")
            start = end = n
    groups.append(str(start) if start == end else f"{start}–{end}")
    return ", ".join(groups)

def current_academic_year():
    today = datetime.now(ZoneInfo("Europe/Warsaw"))
    start = today.year if today.month >= 10 else today.year - 1
    return f"{start}/{start+1}"

def clean_academic_year(value):
    raw = str(value or "").strip()
    if not raw:
        return current_academic_year()
    match = re.fullmatch(r"([0-9]{4})\s*[/\-–—]\s*([0-9]{2}|[0-9]{4})", raw)
    if not match:
        raise ValueError("Rok akademicki: wpisz np. 2026/2027 lub 2026/27.")
    start, end = int(match.group(1)), match.group(2)
    if not (1900 <= start <= 2199) or end not in (str(start+1), str(start+1)[-2:]):
        raise ValueError("Rok akademicki musi obejmować dwa kolejne lata.")
    return f"{start}/{start+1}"

def clean_semester(value):
    raw = str(value or "").strip() or "1"
    match = re.fullmatch(r"(?:semestr\s*)?(0?[1-9]|1[0-2])", raw, flags=re.IGNORECASE)
    if not match:
        raise ValueError("Semestr musi być numerem od 1 do 12. Rok akademicki wpisz osobno.")
    return str(int(match.group(1)))

def publish(catalogue, inputs):
    group = clean_text(inputs.get("group", ""), "Kierunek", 40)
    alias = catalogue.get("aliases", {}).get(group, {})
    group = alias.get("group", group)
    valid = {g["id"] for g in catalogue["groups"]}
    if group not in valid:
        raise ValueError("Wybierz kierunek studiów z listy.")
    semester = clean_semester(alias.get("semester") or inputs.get("semester"))
    academic_year = clean_academic_year(inputs.get("academic_year"))
    title = clean_text(inputs.get("title", ""), "Tytuł", 160)
    url = clean_prezi(inputs.get("prezi_url", ""))
    lessons = catalogue["lessons"]
    same_group = [l for l in lessons if l.get("group") == group and str(l.get("semester")) == semester
        and l.get("academic_year") == academic_year]
    raw_number = str(inputs.get("lesson_number") or "").strip()
    if raw_number:
        numbers = parse_lesson_numbers(raw_number)
    else:
        # Repeated submission of the same URL with no number is an update.
        identical = next((l for l in same_group if existing_numbers(l) and any(
            r.get("url") == url and str(r.get("label", "")).casefold() == "prezi"
            for r in l.get("resources", []))), None)
        if identical is not None:
            numbers = existing_numbers(identical)
        else:
            n = max((n for l in same_group for n in existing_numbers(l)), default=0) + 1
            if n > 999:
                raise ValueError("Brak wolnych numerów zajęć w tym semestrze.")
            numbers = (n,)
    number = format_lesson_numbers(numbers)
    existing = next((l for l in same_group if existing_numbers(l) == numbers), None)
    if existing is None:
        existing = {"group": group, "semester": semester, "academic_year": academic_year, "number": number, "title": title, "resources": []}
        lessons.append(existing)
    existing["number"] = number
    existing["title"] = title
    existing["resources"] = [r for r in existing.get("resources", [])
        if str(r.get("label", "")).casefold() != "prezi"] + [{"label": "Prezi", "url": url}]
    group_order = {g["id"]: i for i, g in enumerate(catalogue["groups"])}
    def sort_key(l):
        semester_key = str(l.get("semester", ""))
        numbers = existing_numbers(l)
        year_key = str(l.get("academic_year", ""))
        start = int(year_key[:4]) if year_key[:4].isdigit() else 0
        return (group_order.get(l.get("group"), 999), semester_key.casefold().zfill(3),
            -start, numbers or (9999,), str(l.get("number", "")))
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
