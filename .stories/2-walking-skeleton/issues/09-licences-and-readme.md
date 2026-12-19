Label: ready-for-agent
Blocked by: 08

# 09: Licences and README

## What to build

A visitor to the repo knows what figurenatlas is, where it lives and how to contribute, and what they license by contributing (spec: "Licences and README", "Map page" fallback; user stories 29, 41, 43).

Scope:
- `LICENSE` holds MIT for the code. A data licence file holds CC BY 4.0 for everything under `web/books/` and `web/movies/`.
- The README has:
  - the name, a one-line description and the live URL;
  - a short contributor section: the folder layout (the data lives under `web/books/` and `web/movies/`), how to add a work, a character and a place (copying a file in GitHub's web editor), the slug rules, the date notation (`~ ? % ..`), and how to run the check locally;
  - a licence note;
  - a short maintainer note on the tile fallback: if OpenFreeMap stops, switch to self-hosted Protomaps PMTiles on Pages, with the same MapLibre library and marker code and only a different style, cut once locally with the `pmtiles` CLI (spec "Map page", fallback; user story 41; ticket 03).

## Acceptance criteria

- [ ] Both licence files exist, with the code/data split stated in the README.
- [ ] Following the README's contributor steps, adding a new place file for Oskar passes the check without other changes.
- [ ] The README names `gratinierer.github.io/figurenatlas/` as the live URL.
- [ ] The README documents the tile fallback: what triggers it, and the steps to switch to self-hosted PMTiles.
