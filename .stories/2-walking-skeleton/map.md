# 2-walking-skeleton: map

## Destination

A settled `spec.md` for the walking skeleton: every frame uncertainty retired by an artifact, so `/to-spec` can write the decisions and `/to-tickets` can slice the build.

## Notes

- Frame and clarifications: `story.md`. Tickets: `issues/`; artifacts: `artifacts/`.
- All four tickets are `Type: prototype`: each resolves only on the user's verdict on its artifact (`/de-risk`).
- Standing constraints from the grill round: only open-source, free maps and libraries; client-only; `scripts/check` runs locally; the GitHub Action only deploys (no CI build or validation); real-world coordinates only; the format must leave room for book–film links.

## Decisions so far

<!-- one line per closed ticket: [title](issues/done/NN-*.md): gist -->

- [Project name](issues/done/01-project-name.md): `figurenatlas`; repo renamed to `gratinierer/figurenatlas` before the first Pages deploy (URL `gratinierer.github.io/figurenatlas/`).
- [File format and folder structure](issues/done/02-file-format-and-folder-structure.md): sketch adopted as-is: `books|movies/<work>/<character>/<place>.json`, path IDs, language maps, `lat`/`lon` + `scope`, EDTF-subset story-time spans; cross-field rules in `scripts/check`.
- [Map stack](issues/done/03-map-stack.md): MapLibre GL JS 6.23 committed to the repo (no CDN) + OpenFreeMap `liberty` tiles + DSGVO privacy notice; self-hosted PMTiles (variant C) as fallback.
- [Data delivery without a CI build](issues/done/04-data-delivery.md): D2, the deploy job generates `index.json` (not committed); the browser fetches it, then each file; loosens grill Q7 by one step, validation stays local.

## Not yet specified

- Repo rename mechanics and timing against the first Pages deploy (settles once a name is picked).
- How `scripts/check` validates schemas locally (tool choice follows the schema format and the map stack's toolchain, if any).
- README contributor section contents (follows the format).

## Out of scope

- Filtering and search, book–film linking, fictional geographies, CI validation, polish (see `story.md` Out).
- Visualisations beyond pins (paths between places in story order, clustering, heatmaps, data-driven styling, time animation): raised by the user during ticket 03; a later story. MapLibre supports them natively. See [Map stack](issues/done/03-map-stack.md).
