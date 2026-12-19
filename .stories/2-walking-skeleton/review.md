# 2-walking-skeleton: review

Review record for this story. The journal lists every pass over it — reviews
and walkthroughs, distinguished by `Kind`; the
findings table lists what each pass found and what became of it. Rows are
never deleted — a fixed finding flips to `resolved`, it does not disappear.

Statuses: `open` / `resolved` / `wontfix` / `superseded` / `advisory`.
Axes: `factual` / `consistency` / `completeness` / `convention` / `staleness` / `rules`.
Conventions: `docs/agents/issue-tracker.md`, section "Review file".

## Review journal

| Date | Kind | Reviewed | By | Findings | Notes |
|---|---|---|---|---|---|
| 2026-12-19T13:40 | review | e261d6643eb8 | claude-sonnet-5-5 (dispatched; story authored by claude-opus-5-5, orchestrated by claude-opus-5-5) | 10 new (6 advisory), 4 open | full: first review; auto round 1; same-family reviewer (no other vendor available), weaker independence; security skipped: empty (SECURITY_RULES.md has no content), no Accepted ADR, rules axis ran nothing |
| 2026-12-19T13:55 | walkthrough | — | claude-opus-5-5 (address-story-review-findings auto, inside review-story auto loop) | 0 new, 3 resolved, 1 still open | auto walkthrough, not a review pass; R1, R2, R4 fixed; R3 left open, needs the user |
| 2026-12-19T14:05 | review | 1f6b3d10ffac | claude-sonnet-5-5 (dispatched; story authored by claude-opus-5-5, orchestrated by claude-opus-5-5) | 0 new, 3 resolved (closure audit held), 1 still open | delta: 06, 09 and the Label removals in done/01–05; auto round 2; same-family reviewer, weaker independence; security skipped: empty, no Accepted ADR |
| 2026-12-19T14:10 | walkthrough | — | claude-opus-5-5 (address-story-review-findings auto) | 0 new, 0 resolved, 1 still open | auto walkthrough, not a review pass; R3 skipped as still waiting on the user (no commits to 10, 06 or spec.md since be02d6f) |
| 2026-12-19T14:20 | walkthrough | — | claude-opus-5-5 with the user (address-story-review-findings) | 0 new, 1 resolved, 0 still open | walkthrough, not a review pass; R3 resolved on the user's choice (b), a separate `web/` site folder |
| 2026-12-19T14:30 | review | 66a1b2a20622 | claude-sonnet-5-5 (dispatched; story authored by claude-opus-5-5) | 1 new, 0 resolved, 1 still open | delta: R3's edits to spec.md, 06, 09, 10; closure audit: R3 evidence holds; advisories R6, R7, R8, R10 re-checked, unchanged; same-family reviewer, weaker independence; security skipped: empty, no Accepted ADR |
| 2026-12-19T14:35 | walkthrough | — | claude-opus-5-5 (address-story-review-findings auto) | 0 new, 1 resolved, 0 still open | auto walkthrough, not a review pass; R11 fixed in 06 |
| 2026-12-19T14:45 | review | c78246a4a1e1 | claude-sonnet-5-5 (dispatched; story authored by claude-opus-5-5) | 0 new, 0 resolved, 0 still open | delta: the R11 line in 06; closure audit: R11 evidence holds; advisory R7 re-checked, still advisory; reviewer applied materiality from the rows' wording without re-reading MATERIALITY.md; same-family reviewer, weaker independence; security skipped: empty, no Accepted ADR |

## Findings

| # | Status | Axis | Affects | Description | Comments |
|---|---|---|---|---|---|
| R1 | resolved | completeness | spec.md, 06, 09 | Spec "Name and repository" ("the name is used as the page title") and user story 13 are carried by no ticket: 06 never mentions the page `<title>`, and 09 covers only the README heading. | 2026-12-19: R1 found. 2026-12-19: auto: fixed — ticket 06 now carries the page title: its map-page scope bullet names the `<title>` "figurenatlas", and a new acceptance criterion checks it. |
| R2 | resolved | completeness | spec.md, 09 | The PMTiles fallback (spec "Map page", user story 41: "a documented fallback") is documented by no ticket; 09's README scope omits it, and the only description is in the unpublished `artifacts/03-map-stack/README.md`. | 2026-12-19: R2 found. 2026-12-19: auto: fixed — ticket 09's README scope now includes a maintainer note on the PMTiles fallback, with an acceptance criterion checking it. |
| R3 | resolved | consistency | 10, 06, spec.md | The site layout is undecided: 10 excludes "repo tooling and story documents" from the published site, yet allows only checkout, generate-index and deploy steps, while `books/`, `movies/`, `schemas/` sit at the repo root and 06 speaks of "the site folder"; no ticket says where the page, loader and MapLibre files live. See Notes on R3. | 2026-12-19: R3 found. 2026-12-19: auto: left open — needs the user (6692547e151b): choosing the site layout (repo root as the site, publishing tooling and stories or adding a copy step against 10's criterion; or a site folder that `books/` and `schemas/` move into, changing the `$schema` depths) is a design decision the story doesn't record. 2026-12-19: fixed — the user chose option (b): a separate site folder. Spec "Deployment" now names `web/` as the site root (not `site/`, which `.gitignore` ignores), holding the page, notice, MapLibre, loader, `books/`, `movies/`, `schemas/` and the index; tooling and stories stay outside, so the Action uploads `web/` with no copy step. Tickets 06, 09 and 10 follow. The `$schema` depths and index paths are unchanged, because data and schemas move together. |
| R4 | resolved | convention | issues/done/01–05 | Closed tickets 01–05 still carry `Label: ready-for-human`; `issue-tracker.md` "Closing an issue or story" says to delete the `Label:` line when moving a completed issue. | 2026-12-19: R4 found. 2026-12-19: auto: fixed — deleted the `Label: ready-for-human` line from issues/done/01–05, per issue-tracker.md "Closing an issue or story". |
| R5 | advisory | staleness | map.md | `map.md` still lists the rename mechanics, the schema-validation tool and the README contents as "Not yet specified", and its Notes say "no CI build" and "all four tickets", though the spec and tickets 04/05 settled these. failed test: map.md is a wayfinder scratch file no implementer reads as a source of truth. | 2026-12-19: R5 found. |
| R6 | advisory | staleness | spec.md | Spec "Name and repository" describes the rename as a future step, but ticket 05 is done (repo renamed, remote and github.md updated, Pages `build_type: workflow`). failed test: the text is decision history and no ticket still acts on it. | 2026-12-19: R6 found. |
| R7 | advisory | completeness | 06, .gitignore | 06 requires the MapLibre files committed but names no path, while `.gitignore` ignores `dist/`, `lib/`, `build/` and `out`, so a copied `dist/` would be silently untracked; 06 has no tracked-file criterion. failed test: no path is chosen yet, so the failure is plausible but not demonstrable. | 2026-12-19: R7 found. |
| R8 | advisory | consistency | 08, 09, spec.md | 08's criterion "dev dependencies install locally with one documented command" has no documentation place in 08 (the README is 09), and the `scripts/check` skeleton header says CI and deploy should pass it, against the spec's "never in CI". failed test: the implementer can resolve both inline and nothing breaks. | 2026-12-19: R8 found. |
| R9 | advisory | consistency | issues/done/04, spec.md | Ticket 04's Answer names the spike's Python `gen.py` as the generator; the spec and 06 port it to Node standard library, and the Answer isn't marked superseded on this point. failed test: the spec is the later source and states Node plainly. | 2026-12-19: R9 found. |
| R10 | advisory | completeness | spec.md, 10 | The privacy notice (spec "Privacy notice page", ticket 10) names only third-party recipients, not the site operator as controller or a contact. failed test: no repo rule or spec line requires it, and the legal need is outside the story's sources. | 2026-12-19: R10 found. |
| R11 | resolved | consistency | 06 | Ticket 06's new criterion "nothing in `web/` is git-ignored (`git check-ignore` finds nothing)" contradicts its own scope and criterion that the generated index is git-ignored, since spec "Deployment" puts that index inside `web/`; the criterion needs an exception for the generated index. | 2026-12-19: R11 found. 2026-12-19: auto: fixed — ticket 06's criterion now reads "nothing in `web/` is git-ignored except the generated index (`git check-ignore` matches only that one file)", consistent with its git-ignored-index criterion and spec "Deployment". |

## Notes on R3

Ticket 10's scope publishes "the page, the privacy notice, the committed MapLibre files, the loader, `books/`, `movies/`, `schemas/` and the generated index" and excludes "repo tooling and story documents". Its first acceptance criterion allows only "the checkout, generate-index and Pages upload/deploy steps". 06 speaks of "serving the site folder", and the spec's index paths are "relative to the site root". The `$schema` depth requires `books/` and `schemas/` to sit at the repo root.

Two layouts are consistent, and the story picks neither:
- **(a) the repo root is the site root.** Then excluding tooling and stories needs either a staging/copy step (which 10's criterion forbids) or accepting that they are published.
- **(b) a separate site folder.** Then `books/` and `schemas/` sit outside it and must move in, which changes the `$schema` depths.
