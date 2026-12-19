# 02: File format and folder structure

Label: ready-for-human
Type: prototype
Blocked by:
Claimed: yes

## Question

What are the definitive folder layout and file formats for contributed data: `books/` and `movies/`, works, characters and locations; multilingual names and titles; coordinates; how time spans are written, including precision and approximate dates; and a JSON schema per file type?

Artifact (datamodel sketch): the folder tree plus the schemas, with the seed example (*Die Blechtrommel* → Oskar → Danzig and Düsseldorf) written out in it, for the user's verdict.

Constraints: easy for people to contribute; real-world coordinates only; must leave room for linking book and film versions of the same work or character, without building that link now.

Source: `story.md` Uncertainties, "File format and folder structure"; grill Q2, Q3, Q4, Q6.

## Answer

**Decision:** adopt the datamodel sketch as the file format and folder structure, with the recommended answer to all six of its open choices:

1. Place file slugs use the name the work uses (`danzig`), not today's name.
2. Place data stays inside each location file; there is no shared `places/` registry for now.
3. Every data file keeps its relative `"$schema"` line.
4. Book–film links, when they come, point one way (film → book), through the reserved `same_work_as` and `same_character_as` fields.
5. No language is required in a text map, not even `en`; each map needs at least one entry, and the display falls back from the UI language to `en`, the original language, then the first entry.
6. Signed 4-digit years (`-0750`) are allowed for BCE dates.

The rest follows the sketch:
- **Folders:** `books|movies/<work>/<character>/<place>.json`, with the IDs taken from the path.
- **Work files:** `book.json` / `movie.json`.
- **Text:** a language map per field.
- **Coordinates:** named `lat`/`lon` in WGS84, at most 5 decimals, plus `scope` and `name_in_work`.
- **Dates:** story time as `from`/`to` in the EDTF subset (`~ ? % ..`), kept apart from `published` / `released`.
- **Seed:** Oskar in Danzig `1924`–`1945~` and in Düsseldorf `1945~`–`1952~`.

Cross-field rules go to `scripts/check`:
- the title includes the original language
- `from` ≤ `to`
- every work has a character and every character has a location
- slug patterns
- warnings for more than 5 decimals and for overlapping spans

Verdict by the user, 2026-12-19.

Artifact: [`artifacts/02-file-format-and-folder-structure/sketch.md`](../../artifacts/02-file-format-and-folder-structure/sketch.md), with `schemas/` and `example/` beside it.
