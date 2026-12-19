# 2-walking-skeleton: map

## Destination

A settled `spec.md` for the walking skeleton: every frame uncertainty retired by an artifact, so `/to-spec` can write the decisions and `/to-tickets` can slice the build.

## Notes

- Frame and clarifications: `story.md`. Tickets: `issues/`; artifacts: `artifacts/`.
- All four tickets are `Type: prototype`: each resolves only on the user's verdict on its artifact (`/de-risk`).
- Standing constraints from the grill round: only open-source, free maps and libraries; client-only; `scripts/check` runs locally; the GitHub Action only deploys (no CI build or validation); real-world coordinates only; the format must leave room for book–film links.

## Decisions so far

<!-- one line per closed ticket: [title](issues/done/NN-*.md): gist -->

## Not yet specified

- Repo rename mechanics and timing against the first Pages deploy (settles once a name is picked).
- How `scripts/check` validates schemas locally (tool choice follows the schema format and the map stack's toolchain, if any).
- README contributor section contents (follows the format).

## Out of scope

- Filtering and search, book–film linking, fictional geographies, CI validation, polish (see `story.md` Out).
