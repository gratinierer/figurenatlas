# 2-walking-skeleton: spec

Label: ready-for-agent

Story: `story.md` (frame and clarifications). Decisions come from the closed uncertainty tickets in `issues/done/` and their artifacts in `artifacts/`. GitHub issue: #2.

## Problem Statement

People who love books and films want to see *where* fictional characters lived, and *when*: Oskar Matzerath growing up in Danzig and drumming in Düsseldorf's cellars after the war. There is no open, crowd-sourced place for this. Anyone who wants to contribute needs a format that is easy to write by hand and hard to get wrong, and readers need a map they can open in a browser without accounts, trackers or cookies.

This project has neither yet. The repo has no data format, no data, no page and no deployment, and it still carries the working title `character_map`.

## Solution

A thin end-to-end slice of **figurenatlas**, from contributor files to a live map:

- **Data:** contributors add small JSON files in an obvious folder tree, from work to character to place. The format is final; ticket 02 settled it.
- **Checks:** one local command checks every file against its schema and the rules a schema can't express, and says exactly what's wrong.
- **Deploy:** on every push to `main`, a minimal GitHub Action generates an index of the data files and publishes the site to GitHub Pages at `gratinierer.github.io/figurenatlas/`.
- **Map page:** a static page loads the index, then the data files, and shows each character's places as pins on a free, open-source vector map. Readers can zoom and pan, and open a popup per place that shows the character, the work and the time span in the reader's language where available.
- **Credit and privacy:** the page shows the map data credit, and links a privacy notice saying which services see a visitor's IP address. No cookies are set.
- **Seed:** one character runs through the whole path: *Die Blechtrommel* → Oskar Matzerath → Danzig and Düsseldorf.

## User Stories

### Readers

1. As a reader, I want to open the project's web address and see a map straight away, so that I don't have to install, sign up or accept anything.
2. As a reader, I want each place a character lived to appear as a pin, so that I can see their world at a glance.
3. As a reader, I want to zoom and pan the map, so that I can move from a continent overview to a single city.
4. As a reader, I want to click a pin and see the character's name, the work's title and the time span, so that I know who was there and when.
5. As a reader, I want a popup to show an approximate date as approximate (for example "around 1945"), so that I don't mistake a guess for a fact.
6. As a reader, I want an uncertain date to be marked as uncertain, so that I can tell "around" from "maybe".
7. As a reader, I want an open-ended span to read as open-ended, so that a missing end isn't shown as a wrong end.
8. As a reader, I want text in my browser's language when it exists, and otherwise a sensible fallback (English, then the original language, then whatever is there), so that I'm never shown an empty label.
9. As a reader, I want the place name the work uses (Danzig) shown next to today's name (Gdańsk), so that the historical setting stays recognisable.
10. As a reader, I want the map data credit visible on the map, so that I know where the map comes from.
11. As a reader, I want a link to a privacy notice, so that I can see which services receive my IP address and why.
12. As a reader, I want the site to set no cookies and show no cookie banner, so that visiting is friction-free.
13. As a reader, I want the page title to name the project (figurenatlas), so that I recognise it in my tabs and bookmarks.
14. As a reader, I want the page to keep working when one data file is missing, so that one broken contribution doesn't blank the whole map.
15. As a reader, I want the map to keep loading when an unknown file sits in the data tree, so that stray files don't break it.

### Contributors

16. As a contributor, I want one obvious folder per work (`books/` or `movies/`), one per character inside it and one file per place, so that I always know where a fact belongs.
17. As a contributor, I want to add a place by copying an existing place file and editing it in GitHub's web editor, so that I need no tools.
18. As a contributor, I want to record a second visit to a place as another span in the same file, so that one place stays one file.
19. As a contributor, I want to write names and titles in as many languages as I know, with no language required, so that I can contribute in my own language.
20. As a contributor, I want to write dates as precisely as I know them (a year, a month or a day), so that I never have to invent precision.
21. As a contributor, I want to mark a date as approximate, uncertain or both with one character, so that hedging is cheap.
22. As a contributor, I want to leave an end date open, so that I can add a place before I know when the character left.
23. As a contributor, I want to write coordinates as named `lat` and `lon` fields, so that I can't swap their order.
24. As a contributor, I want a `scope` field (building, street, district, city, region, country), so that a city-centre pin isn't read as an exact address.
25. As a contributor, I want the name the work uses for a place as a separate field, so that I can record historical names without hacks.
26. As a contributor, I want the folder path to be the ID, so that there is no ID to keep in step by hand.
27. As a contributor editing locally, I want each file's `"$schema"` line to give me autocompletion and inline errors in my editor, so that mistakes show while I type.
28. As a contributor, I want slug rules (lowercase ASCII with hyphens, umlauts written out as ae/oe/ue/ss), so that names are predictable.
29. As a contributor, I want a short README section explaining the layout and how to add a work, character and place, so that I can start without asking.
30. As a contributor, I want my edit to appear on the live site after the next deploy with nothing to regenerate, so that the web-UI workflow is enough.
31. As a contributor, I want a newly added file to appear on the live site without regenerating anything, so that I can't forget a step.

### Maintainers

32. As a maintainer, I want one local command that validates every data file against its schema, so that I can check a contribution before merging.
33. As a maintainer, I want that command to enforce the rules a schema can't express: the title includes the original language, `from` comes before `to`, every work has a character and every character a place, so that inconsistent data never reaches `main`.
34. As a maintainer, I want the command to check that folder and file names follow the slug pattern, so that the paths, which are the IDs, stay clean.
35. As a maintainer, I want warnings (not failures) for coordinates with more than 5 decimals and for overlapping spans in one file, so that I'm nudged without being blocked.
36. As a maintainer, I want the command to print nothing on success and only the failing file and rule on failure, so that its output is easy to act on.
37. As a maintainer, I want the GitHub Action to do as little as possible (generate the index, then deploy), so that Actions usage stays minimal.
38. As a maintainer, I want the generated index never committed, so that it can't go stale and never shows up in diffs.
39. As a maintainer, I want the same generator to run locally, so that I can preview the site exactly as it will be deployed.
40. As a maintainer, I want MapLibre committed to the repo at a pinned version, so that the site doesn't depend on a CDN and visitors' IPs don't go to it.
41. As a maintainer, I want a documented fallback for the tile provider (self-hosted tiles on Pages), so that the map can survive OpenFreeMap going away.
42. As a maintainer, I want the repo named `figurenatlas` before the first deploy, so that the published URL never has to change.
43. As a maintainer, I want MIT for the code and CC BY 4.0 for the data stated in the repo, so that contributors know what they're licensing.
44. As a maintainer, I want the reserved link fields (`same_work_as`, `same_character_as`, `wikidata`) accepted by the schema now, so that adding book–film links later isn't a breaking change.
45. As a maintainer, I want fictional, non-geographic places to be impossible to express, so that the map only ever shows real coordinates.
46. As a maintainer, I want automated tests for the check command and for the loader, so that format rules and loading behaviour don't regress.

## Implementation Decisions

### Name and repository

- The project is named **figurenatlas** (ticket 01). The GitHub repo `gratinierer/character_map` is renamed to `gratinierer/figurenatlas` **before the first Pages deploy**, so the site lives at `gratinierer.github.io/figurenatlas/`. GitHub redirects the old repo URLs but not a Pages URL, so the order matters.
  - The rename is a repository setting that only the user can approve. The implementation stops for the user's go-ahead before it, and does it with `gh repo rename` or the GitHub settings page.
  - After the rename, update the local remote URL and `docs/agents/github.md`.
- The name is used as the page title and the README heading.

### Data format (ticket 02, adopted as-is)

- **Folder layout:**
  - `books/<work>/book.json` and `movies/<work>/movie.json` hold the work.
  - `<work>/<character>/character.json` holds the character.
  - Every other JSON file in a character folder is a place, named after the place.
  - There are no intermediate folders. The file name alone decides which schema applies.
- **IDs come from the path** and are never stored in a file. A renamed folder changes the ID.
- **Slugs:**
  - Pattern: lowercase ASCII and digits, single hyphens.
  - Umlauts are transliterated (ä→ae, ö→oe, ü→ue, ß→ss); other accents are dropped.
  - Work slug: the original title, with a year added only on a clash inside the same top-level folder.
  - Character slug: the full name as the work uses it.
  - Place slug: the name the work uses (`danzig`), with a suffix when two different places share a name.
- **Multilingual text:**
  - Every text field is a map from a language tag to text, with at least one entry, and no language required by name.
  - Display falls back from the UI language to `en`, then the work's original language, then the first entry.
  - A work's title must include its original language. That rule lives in the check, not the schema.
- **Places:**
  - `place` holds today's name per language, an optional `name_in_work`, `lat` and `lon` (WGS84 decimal degrees, at most 5 decimals by convention), an optional `scope` (default `city`), an optional ISO 3166-1 alpha-2 `country` and an optional `wikidata`.
  - Place data is embedded in each place file. There is no shared place registry.
  - Only real-world coordinates can be expressed.
- **Time:**
  - Each place file has `spans[]`, each with `from`, `to` and an optional per-language `note`.
  - The dates are **story time**, kept apart from the work's `published` or `released`.
  - Dates use a subset of EDTF, inlined from the 02 prototype schema below. Precision is the number of parts written.
  - BCE dates are signed 4-digit years.
- **Reserved, not used by the app:**
  - `same_work_as` on works and `same_character_as` on characters are optional arrays of path IDs.
  - When used later, links point one way, from film to book.
- **Schemas:**
  - JSON Schema draft 2020-12: one shared definitions schema and one schema each for book, movie, character and location.
  - They come from the ticket 02 artifact, adopted as they are.
  - Each data file carries a relative `"$schema"` line. In the real layout `schemas/` sits beside `books/` and `movies/`, all three inside the site folder (see "Deployment"), so it is two levels up from a work file and three levels up from character and place files. The artifact's example copies sit one level deeper.

From the 02 prototype schema, the date notation:

```text
edtfDate        = -?YYYY[-MM[-DD]] followed by optional ~ (approximate) | ? (uncertain) | % (both)
edtfDateOrOpen  = edtfDate | ".."        (".." only as `to`: open or unknown end)
examples        = 1924 · 1945-06 · 1945-06-12 · 1945~ · 1952? · 1952% · .. · -0750
```

### Seed data

- *Die Blechtrommel* (Günter Grass, `published` 1959, original language `de`, titles in de, en and fr).
- Oskar Matzerath.
- Danzig, from `1924` to `1945~`.
- Düsseldorf, from `1945~` to `1952~`.
- City-centre coordinates and per-language notes, as in the 02 artifact.

### Check command (local only)

- `scripts/check` is the one check command. It runs locally and never in CI.
- **Checks:**
  - It validates every data file against the schema its file name selects.
  - It enforces the cross-field rules:
    - the title includes the original language;
    - `from` ≤ `to`, compared at the coarser precision, with `..` always valid as `to`;
    - every work folder holds its work file and at least one character;
    - every character folder holds `character.json` and at least one place;
    - folder and file names match the slug pattern;
    - no stray files sit where the layout doesn't allow them.
  - It warns, without failing, about more than 5 coordinate decimals and about spans in one file that overlap.
  - It also runs the automated tests.
- **Output:** silent on success. On failure it prints the file path and the broken rule and exits non-zero. Warnings print without changing the exit code.
- **Tooling:**
  - Node. It is already present, and the browser loader is JS.
  - Ajv, a JSON Schema validator for draft 2020-12, as a local development dependency.
  - `node:test` as the test runner.
- The development dependencies are for local use only. Nothing is installed in the Action.

### Index generator

- A small Node script using only the standard library (ported from the spike's Python generator).
- **Output:** the index document, a sorted list of every data file path under `books/` and `movies/`.
- **Format:** deterministic, sorted, with a trailing newline. From the 04 prototype the shape is an object with one `files` array of paths relative to the site root, such as `books/die-blechtrommel/oskar-matzerath/danzig.json`.
- **Never committed:** the generated index is git-ignored.
- It runs locally for preview and in the deploy job.

### Loader (browser module, no map dependency)

- **Load:** fetch the index, then every listed file in parallel, revalidating with the server so a fresh deploy shows up. Then assemble works → characters → places, with IDs taken from the paths.
- **Problems, not crashes:**
  - A listed file that fails to load is reported as a problem and skipped.
  - A path outside the layout is reported and ignored.
  - A work without its work file, or a character without `character.json`, is reported.
  - The load never throws for these; it returns them as a list of problems.
- **Exposed:**
  - the assembled model and the problem list;
  - a text-pick helper implementing the language fallback;
  - a date formatter that turns EDTF dates and spans into readable text, marking approximate, uncertain and open ends.
- **Origin:** the spike's loader interface, a load function returning works, problems and the request count plus an assemble step from path to model, is the starting point. Only the index mode is kept; the bundle and GitHub-API modes are dropped.

### Map page

- One static page. MapLibre GL JS 6.23.0 (BSD-3) is committed to the repo at a pinned version (ticket 03).
  - That is three files: the main module, its worker and its stylesheet. They must sit together, because the main module loads the worker from its own folder.
  - No CDN is used.
- **Tiles:** OpenFreeMap `liberty` style. It needs no key, licence or contract. MapLibre shows the required "© OpenMapTiles © OpenStreetMap" credit automatically with this style, and it must stay visible.
- **Content:**
  - One pin per place.
  - A popup with the character name, the work title, the place name (with `name_in_work` when it differs) and each span with its note.
  - Text is picked in the browser language, with the fallback.
  - The view starts fitted to all pins.
- **Problems from the loader** are logged to the console and don't block the map.
- **Privacy notice page:**
  - It names the site operator as the controller: Miro Rybysc, contact `botanisch_polymer.0n@icloud.com` (the user's decision, 2026-12-19).
  - No cookies are set.
  - It names OpenFreeMap (an independent controller; access logs without IP addresses, kept 7 days; servers at Hetzner in DE and FI, delivered via Cloudflare under EU Standard Contractual Clauses) and GitHub (Pages hosting) as the parties receiving visitors' IP addresses.
  - It states legitimate interest under Art. 6(1)(f) DSGVO as the basis.
  - The map page links to it.
- **Fallback, documented and not built:** self-hosted Protomaps PMTiles on Pages, with the same library and marker code and only a different style.

### Deployment

> **Moved to story 3 (2026-12-19, the user's instruction).** The deploy workflow and the privacy notice page (this section and "Privacy notice page" under "Map page") are built by `.stories/3-public-deploy/`, ticket 01, formerly this story's ticket 10. Story 2 closed with everything else built and reviewed locally.

- One GitHub Actions workflow, triggered on push to `main`.
- **Steps:** check out the code, run the index generator (Node, standard library, about 1 s), then upload and deploy the site with GitHub's official Pages actions.
- **Not in the workflow:** validation, tests, dependency installs and any other build.
- Pages is set to deploy from GitHub Actions.
- **Site folder:** one folder, `web/`, is the published site root (not `site/`, which `.gitignore` ignores). It holds the page, the privacy notice, the committed MapLibre files, the loader, `books/`, `movies/`, `schemas/` and the generated index; the generator writes the index into it. Repo tooling (the check command, tests, the generator, dev dependencies), story documents and agent docs stay outside it. The Action uploads that folder as it is, so no copy step is needed. Settled by review finding R3.

### Licences and README

- `LICENSE` holds MIT for the code. A data licence file holds CC BY 4.0 for everything under the site folder's `books/` and `movies/`.
- **README:**
  - the name and a one-line description;
  - the live URL;
  - a short contributor section: the layout, how to add a work, a character and a place, the date notation, and running the check;
  - a licence note.

## Testing Decisions

- **What makes a good test:** it drives a public seam with realistic input and asserts on externally visible behaviour. For the check command that's the exit code and messages; for the loader, the assembled model and problems. It never asserts on internals such as helper functions or file-walk order. Fixtures are small data trees written for the test.
- **Seam 1: the check command on a data tree.**
  - One passing fixture: the seed.
  - One failing fixture per rule:
    - a schema violation for each file type;
    - the title without its original language;
    - `from` after `to`, including at mixed precision;
    - a work without characters, and a character without places;
    - a bad slug;
    - a stray file.
  - One fixture per warning, which passes with a warning.
  - Each test asserts the exit code and that the message names the file and the rule.
  - The command runs over the real `books/` and `movies/` tree as well.
- **Seam 2: generator plus loader on a fixture tree.**
  - Generate the index for a fixture tree and run the loader against it under Node, with fetch reading from the fixture.
  - Assert the assembled model: the path IDs; works → characters → places with spans.
  - Assert the problem reporting: a listed file deleted, a path outside the layout, a work without its work file.
  - Assert the language fallback order and the date formatting: precision, `~`, `?`, `%`, `..` and BCE.
- **Not automated: the map.** WebGL rendering needs a browser. After the first deploy, a manual smoke check covers the live URL: the page loads, both Oskar pins show, popups open with the right text, zoom and pan work, the map credit is visible, the privacy notice is linked, and no cookies are set (checked in the browser's storage view).
- **Prior art:** none in the repo yet; these are the first tests. The 04 spike's drift and edit/add/delete scenarios are the model for the loader's problem-reporting tests.

## Out of Scope

- Filtering of any kind: by books or films, by time, by character, and character search.
- Visualisations beyond pins: paths between places in story order, clustering, heatmaps, data-driven styling, time animation (raised during ticket 03; a later story).
- Linking book and film versions of the same work or character. The fields are reserved, and the app ignores them.
- Fictional or invented geographies.
- Validation or tests in CI, and any CI build beyond generating the index.
- Self-hosted tiles: documented as the fallback, not built.
- Contributor docs beyond a short README section; a logo or branding.
- Styling and polish beyond a usable map, a timeline, and any data beyond the seed.
- A shared place registry; a required default language.

## Further Notes

- **Frame impact (03, Map stack):** In gains (1) the MapLibre dist files committed to the repo instead of a CDN, and (2) a privacy notice page (DSGVO) naming OpenFreeMap and GitHub; Touches/Security changes from "none beyond a static site" to "visitor IPs go to OpenFreeMap and GitHub; privacy notice required; no cookies".
- **Frame impact (04, Data delivery without a CI build):** grill Q7 is loosened by one step. The Action now deploys **and** generates `index.json` (one short step, no validation, no other build). The frame's "Validation or builds in CI" Out line becomes "Validation in CI; any build beyond generating `index.json`". The ticket's own constraint "without a build step in CI" is relaxed the same way.
- **The rename happens before the first deploy.** OpenFreeMap's terms allow it to stop the public service without notice, so the PMTiles fallback in ticket 03's artifact is the documented exit.
- **The seed's plot dates** beyond the 1924 birth year are marked approximate on purpose (see the 02 artifact).
- **Spike branches** (local, not pushed) hold reference code: `proto/2-03-map-stack` (map page variants) and `proto/2-04-data-delivery` (loader, generator, drift scenarios).
- **Artifacts:** `artifacts/01-project-name/`, `artifacts/02-file-format-and-folder-structure/` (sketch, schemas, seed), `artifacts/03-map-stack/`, `artifacts/04-data-delivery/`.
