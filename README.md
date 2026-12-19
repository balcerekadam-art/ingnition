# INGNITION

**English for Emergency Services** · Powered by LEXICON

Student-facing hub for classroom materials, World of Grammar, Rock Your English links and grammar revision. Designed for desktop, tablet and mobile in obsidian, silver and pink.

## Running

This is a static website. Serve the repository root over HTTP (e.g. `python -m http.server 8000`) or use GitHub Pages from `main` / `/(root)`.

## Updating student materials

- Add approved student-facing links or files to `data/lessons.json`. Its `groups` list can be amended as teaching groups change. Each lesson has a `group`, `semester`, `number`, `title`, optional `description`, and `resources`, an array of `{ "label": "Prezi", "url": "https://..." }` objects. Local published files may use the `materials/` prefix.
- `data/grammar.json` is a verbatim snapshot of LEXICON's `content/grammar.json`; source blob SHA: ede1c7cb23978faf5aaceb3f9c515eb6650ce37f. Update the copy when teaching content changes. It includes explanations and self-study questions, not LEXICON's exam data.
- `data/videos.json` lists public Rock Your English video links and associated grammar topic IDs. Videos belong to their creators. This site links to them; it does not rehost videos.
- Do not publish confidential material, exam keys, personal data or third-party course materials without permission. The repository and any Pages site are public.

## Source

LEXICON: https://github.com/balcerekadam-art/lexicon

Rock Your English: https://www.youtube.com/@rockyourenglish
