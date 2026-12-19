# 04: Data delivery without a CI build

Label: ready-for-human
Type: prototype
Blocked by: 02

## Question

How does the browser get the per-file data tree when the GitHub Action only deploys and runs no build? Options to compare: fetching the files at runtime (with some way to discover them, since a static site cannot list a directory), a committed bundle, or a generated index produced by a local step (e.g. in `scripts/check`), and how drift between the files and a committed index is prevented.

Artifact (spike): a working load of the seed data in the browser for the chosen approach, with notes on contributor friction and drift.

Blocked by 02: the folder layout decides what has to be discovered and loaded.

Source: `story.md` Uncertainties, "Data delivery"; grill Q7.
