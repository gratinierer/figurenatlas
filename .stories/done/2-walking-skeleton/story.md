# 2-walking-skeleton: Walking skeleton — character map from repo data to GitHub Pages

Authored: 2026-12-19 by claude-opus-5-5

GitHub issue: https://github.com/gratinierer/character_map/issues/2

Origin: freeform idea from `/workspaces/.scratch/charcter-map.md` (verbatim under Clarifications).

## Frame

**Reading:** A thin end-to-end slice of a crowd-sourced, interactive map of fictional characters from books and films. Each character is pinned to one or more real places, each with a time span. This story settles the contributor-friendly file format and folder structure for good. It runs one seed character through it, Oskar Matzerath in Danzig and Düsseldorf from *Die Blechtrommel*, to a client-only map on GitHub Pages under the project's new name. Filters and polish come in later stories.

**Touches:**
- FE: a minimal static map page that loads the repo data and shows character markers with zoom and popups.
- BE: none. The app is client-only.
- Infra: the repo is renamed to the chosen name; a minimal GitHub Actions workflow deploys to Pages; `scripts/check` runs locally, not in CI.
- Data: the definitive folder layout and JSON schemas for works, characters and locations, plus how the files reach the browser.
- Security: none beyond a static site; no secrets.

**In:**
- **Project name:** a shortlist, the user's pick, and the name applied to the GitHub repo (renamed before the first deploy), the page title and the README.
- **The file format and folder structure**, designed properly: `books/` and `movies/` folders, each with works, characters and locations; multilingual names and titles; coordinates; how time spans are written, including precision and approximate dates; a JSON schema for each file type.
- **Seed data:** *Die Blechtrommel* → Oskar → Danzig and Düsseldorf, each with its own time span.
- **Validation:** every data file checked against its schema by `scripts/check`, run locally.
- **Data delivery:** a way to get the file tree to the browser without a build step in CI.
- **Map page:** static, on open-source, free tiles and libraries, with zoom, pan, a popup per location, and the tile and OpenStreetMap attribution.
- **Deployment:** a minimal GitHub Actions workflow publishes to Pages on push to `main`.
- **Licenses:** `LICENSE` files, MIT for the code and CC BY 4.0 for the data.

**Out:**
- Any filtering: by books or films, by time, by character, and character search.
- Linking book and film versions of the same work or character. The format must leave room for it.
- Fictional or invented geographies. Only real-world coordinates are supported.
- Validation or builds in CI.
- Contributor docs beyond a short README section, and any logo or branding.
- Styling and polish, timeline or animation, and more than the seed data.

**Uncertainties:**
- Project name → **freeform: naming shortlist** (candidates, a check for name clashes, the user's pick)
- Map stack (which library, and which free tile provider whose terms allow a Pages site) → **spike**
- File format and folder structure (schemas, multilingual fields, time precision and approximate dates, keeping room for book–film links) → **datamodel sketch**
- Data delivery without a build step in CI (fetching the files at runtime versus a committed bundle or generated index) → **spike**

## Clarifications

### Original idea (verbatim)

```
- repo published as github page
- a interactive map, with characters from books and films
- for each character a set of locations and timeperiods must be given (at least one)
- e.g. oscar mazerath, gdansk, 1929 to 1952 (don't kno the right times) from blechtommel
- we need a folder-structure in the repo, so it is easy to contribute for people to the project, e.g.
-books
--blechtrommel
---book_information.json (author, year, title_de, title_en, title_fr,....)
----oscar
-----character.json (name_de,name_en....)
------ gdansk (coordinates, timespan,...)
-movies
-- ....
- we have to invest into the file format and folder structure to get a good result
- we synthesize this information in a client-only-webapp
- it need zooming
- filtering
-- movies/books
--- times
--- characters (with searching)
- we need to rely on opensource and free maps and libs
- we need a better name than it has now as working title "character_map"
```

### Split

- **Q:** The idea is epic-sized (format, map app, filtering, Pages, naming). Which story for this run? Options: (a) format & folder structure, (b) map MVP on Pages, (c) filtering, (d) naming, (e) thin walking skeleton of (a)+(b). Recommended (a).
- **A:** (e) walking skeleton. Filtering and the remaining slices become later stories.

### Corrections

1. First draft had the project name Out. **Correction:** the name is In. Added the naming-shortlist uncertainty, and noted that the name decides the Pages URL.
2. Second draft: no further corrections ("none").

### Grill round

1. **Rename the repo in this story, before the first Pages deploy?** Recommended yes. **A:** yes.
2. **Seed Oskar with two locations (Danzig, Düsseldorf) to exercise "one or more"?** Recommended yes. **A:** yes.
3. **Time spans as start/end year plus an `approximate` flag, finer precision deferred to a later format story?** **A:** no — "we need the format in this story". The full file format and folder structure (multilingual fields, time precision, approximate dates) moved from Out to In, settled by the datamodel sketch.
4. **Real-world places only, fictional geographies Out?** Recommended yes. **A:** yes.
5. **Licenses now: MIT code, CC BY 4.0 data, tile/OSM attribution on the map?** Recommended yes. **A:** yes.
6. **Linking book and film versions of the same work Out (noted on the datamodel sketch)?** Recommended yes. **A:** yes. The format must still leave room for it.
7. **Actions workflow runs `scripts/check`, builds, then deploys; a failing check blocks deploy?** **A:** no — "the check runs locally, action as minimal as possible to avoid exhaustive use of actions". The workflow only deploys; validation stays in local `scripts/check`; data delivery must not need a CI build step (added to the delivery spike).

Interpretations confirmed by the user before the issue was created: Q3 means the whole format is designed in this story; Q7 means the Action deploys only.
