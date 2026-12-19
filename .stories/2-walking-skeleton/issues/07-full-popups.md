Label: ready-for-agent
Blocked by: 06

# 07: Full popups: languages, dates and problems

## What to build

The popups read the way a reader expects, and a broken contribution never blanks the map:
- Text appears in the browser's language where the data has it.
- Places show the name the work uses beside today's name.
- Every span reads as plain text that marks approximate, uncertain and open-ended dates.
- Files that are missing or out of place are reported, not fatal.

Scope (spec: "Loader", "Map page"; user stories 5–9, 14, 15):
- The text-pick fallback: UI language → `en` → the work's original language → the first entry.
- The popup shows `name_in_work` when it differs from today's name (Danzig vs Gdańsk), and each span with its note.
- The date formatter for the EDTF subset. Precision is the number of parts written. `~` means approximate, `?` uncertain, `%` both, `..` an open end, and a signed 4-digit year is BCE.

  From the 02 prototype schema:

  ```text
  edtfDate        = -?YYYY[-MM[-DD]] followed by optional ~ | ? | %
  edtfDateOrOpen  = edtfDate | ".."   (".." only as `to`)
  ```
- Problem reporting in the loader. A listed file that fails to load, a path outside the layout, a work without its work file, and a character without `character.json` each go into a returned problem list. The page logs them to the console and still renders the rest.

## Acceptance criteria

- [ ] With the browser language set to `fr`, the work title shows "Le Tambour". With `pl`, the character name falls back to the only entry ("Oskar Matzerath").
- [ ] The Danzig popup shows both Gdańsk and Danzig. The Düsseldorf popup shows only Düsseldorf.
- [ ] The spans `1924`–`1945~` and `1945~`–`1952~` read with the approximate end or start marked.
- [ ] Seam-2 tests cover the fallback order, each date form (year, month, day, `~`, `?`, `%`, `..`, BCE), and each problem case.
- [ ] Deleting a listed file after generating the index leaves the page rendering the other pins, with one problem logged.
