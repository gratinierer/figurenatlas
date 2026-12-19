Label: ready-for-agent

# 06: Tracer bullet: from the seed files to pins on a local map

## What to build

One path through every layer: a contributor-format data tree, through the generated index and the loader, to pins on a map in a local browser. Running the index generator and serving the site folder locally shows Oskar Matzerath's two places, Danzig and Düsseldorf, as pins on an OpenFreeMap vector map. Each pin's popup names the character, the work and the place.

Scope (spec: "Data format", "Seed data", "Index generator", "Loader", "Map page"):
- The five JSON Schemas (shared definitions, book, movie, character, location) from the ticket 02 artifact, adopted as they are.
- The site folder `web/` as the site root, holding the page, the loader, the MapLibre files, `books/`, `movies/`, `schemas/` and the generated index. Tooling and tests stay outside it (spec "Deployment", site folder).
- The seed in the real layout: *Die Blechtrommel* → Oskar Matzerath → Danzig and Düsseldorf. Its `"$schema"` lines are corrected for the real depth: two levels up from a work file, three from character and place files.
- The index generator in Node, standard library only. Its output, a sorted `files` list of data paths, is deterministic and git-ignored.
- The loader, with no map dependency: fetch the index and every listed file, then assemble works → characters → places with path-derived IDs.
- The map page, titled **figurenatlas** (the page `<title>`, spec "Name and repository"; user story 13), with MapLibre GL JS 6.23.0 committed to the repo (main module, worker and stylesheet together, no CDN) and the OpenFreeMap `liberty` style. The view is fitted to all pins, and the "© OpenMapTiles © OpenStreetMap" credit is visible.
- The `node:test` harness, with the first seam-2 test.

The spike branches `proto/2-03-map-stack` and `proto/2-04-data-delivery` hold reference code (index mode only; the bundle and GitHub-API modes are dropped).

## Acceptance criteria

- [ ] All four seed files validate against their schemas (a one-off check is fine; the check command is ticket 08).
- [ ] The generator writes the index for the real tree, and its output is byte-identical across runs.
- [ ] The generated index is git-ignored and absent from the commit.
- [ ] Everything the page needs is inside `web/`, and nothing in `web/` is git-ignored except the generated index (`git check-ignore` matches only that one file).
- [ ] Serving the site folder locally, the page shows two pins at Danzig and Düsseldorf, and each popup names Oskar Matzerath, *Die Blechtrommel* and the place.
- [ ] Zoom and pan work, and the map credit is visible.
- [ ] The page's `<title>` is "figurenatlas".
- [ ] The page loads no script, style or font from a CDN; only the tiles, style and glyphs come from OpenFreeMap.
- [ ] A seam-2 test generates the index for a fixture tree, runs the loader under Node with fetch reading from the fixture, and asserts the assembled model and path IDs.
