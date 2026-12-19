# 04: Data delivery without a CI build

Label: ready-for-human
Type: prototype
Blocked by: 02
Claimed: yes

## Question

How does the browser get the per-file data tree when the GitHub Action only deploys and runs no build? Options to compare: fetching the files at runtime (with some way to discover them, since a static site cannot list a directory), a committed bundle, or a generated index produced by a local step (e.g. in `scripts/check`), and how drift between the files and a committed index is prevented.

Artifact (spike): a working load of the seed data in the browser for the chosen approach, with notes on contributor friction and drift.

Blocked by 02: the folder layout decides what has to be discovered and loaded.

Source: `story.md` Uncertainties, "Data delivery"; grill Q7.

## Answer

**Decision:** option D2.
- The GitHub Action that deploys to Pages first runs the local generator (the spike's `gen.py`, Python 3 standard library only, about 1 s) to write `index.json`, which lists the data file paths. It then deploys. `index.json` is **not** committed, so it can't go stale and no contributor ever needs to regenerate anything.
- The browser fetches `index.json`, then each listed file (seed: 1 + 4 requests). The loader (the spike's `load.js`) has no map dependency.
- Locally the same generator runs for development (e.g. before `python3 -m http.server`). The generated file is git-ignored.
- Validation stays local in `scripts/check`, and the Action still runs no validation.

Verdict by the user, 2026-12-19 ("d2 seems to be clean for me"), chosen over the recommended option A (a committed `index.json` with a drift check), because it has no staleness and no repo noise.

Frame impact: grill Q7 is loosened by one step. The Action now deploys **and** generates `index.json` (one short step, no validation, no other build). The frame's "Validation or builds in CI" Out line becomes "Validation in CI; any build beyond generating `index.json`". The ticket's own constraint "without a build step in CI" is relaxed the same way.

Carried for the spec, from the spike and the ticket 02 artifact:
- In the real layout `schemas/` sits beside `books/`, so the `"$schema"` paths are `../../schemas/…` for work files and `../../../schemas/…` for character and location files. The `example/` copies in the 02 artifact are one level deeper, because they sit inside the artifact folder.

Artifact: [`artifacts/04-data-delivery/README.md`](../../artifacts/04-data-delivery/README.md), which points at branch `proto/2-04-data-delivery` (commit `4b32067`).
