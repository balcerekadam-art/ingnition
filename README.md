# INGNITION

**English for Emergency Services** · Powered by LEXICON

Student-facing hub for classroom presentations, World of Grammar, Writing Lab, Speaking Lab, Rock Your English links and grammar revision. Designed for desktop, tablet and mobile in obsidian, silver and pink.

## Teacher panel — publish a Prezi

Only users with write access to this GitHub repository can run its publishing workflow. Students have no publishing interface on the public INGNITION site. The Actions workflow configuration and published presentation data are public; do not enter confidential information.

1. In Settings → Pages, set the publishing source to **GitHub Actions** once.
2. Open **Actions → Teacher panel — Publish Prezi → Run workflow** on the default branch (`main`).
3. Select a programme (SPBW, SPIB, NPBW, NPIB or NPBHP), enter the presentation title and a public/shareable HTTPS Prezi link. Semester defaults to 1; the academic year defaults to the current academic year (starting in October). Leave the lesson number empty to assign the next available number automatically. Combined lessons can be entered as e.g. `1 and 2`, `1/2`, `P1/P2` or `1–2`.
4. Click **Run workflow**. Wait for the publishing and deployment jobs to succeed.
5. The Presentations section appears on INGNITION automatically once the first presentation is published. Students choose their programme → semester, then optionally filter by academic year. The most recent year with presentations is selected by default.

Use the same programme, semester, academic year and lesson number to update an existing Prezi entry. If the lesson number is blank and the same Prezi link is already present for that programme, semester and academic year, it updates the existing entry rather than duplicating it. A different academic year creates a separate archived entry. Other resources on that lesson are preserved. Only student-ready presentation titles and shareable Prezi links should be entered. A successful deployment does not change the access permissions of a private Prezi; verify its sharing settings yourself.

For deploying changes without publishing a presentation, use **Actions → Deploy INGNITION → Run workflow**, or push changes to the default branch.

## Running locally

Serve the repository root over HTTP (e.g. `python -m http.server 8000`).

## Content files

- `data/lessons.json` contains student-facing catalogue metadata: programme records, legacy group aliases, and lessons with semester and academic year. The publishing workflow edits only this file.
- `data/grammar.json` is a verbatim snapshot of LEXICON's `content/grammar.json`; source blob SHA: ede1c7cb23978faf5aaceb3f9c515eb6650ce37f. Update the copy when teaching content changes. It includes explanations and self-study questions, not LEXICON's exam data.
- `data/writing.json` contains original Writing Lab guides, model texts, phrase banks, checklists and self-check questions. The model cases, chart data and source excerpts are fictional. Grammar links point to the existing World of Grammar topics.
- `data/speaking.json` contains the original Speaking Lab guide: presentation structure, rhetoric, bilingual phrases, cue-card model, practice tasks and checklist. The optional rehearsal timer and editable cue cards are browser-only and do not store or transmit student input.
- `data/videos.json` lists public Rock Your English video links and associated grammar topic IDs. Videos belong to their creators. This site links to them; it does not rehost videos.
- Do not publish confidential material, exam keys, personal data or third-party course materials without permission. The repository and any Pages site are public.

## Source

LEXICON: https://github.com/balcerekadam-art/lexicon

Rock Your English: https://www.youtube.com/@rockyourenglish
