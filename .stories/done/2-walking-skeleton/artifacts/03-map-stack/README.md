# 03 Map stack: spike pointer

**Branch:** `proto/2-03-map-stack` (local, not pushed), commit `ac74cd9`. The folder there is `proto-map-stack/`.

**Question:** which open-source, free map library and which free tile provider should the client-only GitHub Pages page use? The tile terms must allow a public Pages site, attribution must be shown, and CI has no build step.

## How to run

```sh
git -C /workspaces/character_map worktree add ../character_map-proto-2-03 proto/2-03-map-stack
cd /workspaces/character_map-proto-2-03
python3 proto-map-stack/serve.py            # http://localhost:8000/ , switch with ?variant=
# Variants A and B also run with: python3 -m http.server -d proto-map-stack 8000
```

Remove it afterwards with `git -C /workspaces/character_map worktree remove ../character_map-proto-2-03`.

## Summary of NOTES.md

| Variant | Library | Tiles / terms | Toolchain |
|---|---|---|---|
| A `leaflet-osm` | Leaflet 1.9.4 (BSD-2), ≈42 KB gzip, no WebGL | tile.openstreetmap.org: allowed but best effort, may be blocked without notice, heavy third-party use discouraged | none |
| B `maplibre-openfreemap` | MapLibre GL JS 6.23 (BSD-3), ESM-only, ≈0.5 MB gzip incl. worker, WebGL | OpenFreeMap: free, no key, no view or request limits, commercial OK; no SLA, may stop without notice | none |
| C `maplibre-pmtiles` | MapLibre + pmtiles + @protomaps/basemaps (all BSD-3) | self-hosted regional Protomaps extract on Pages (ODbL; Pages ≤ 1 GB, 100 GB/month soft) | the `pmtiles` CLI, run once locally to cut the extract |

Attribution: OSM ODbL credit is required in all three. B also needs OpenMapTiles, which its style supplies automatically. All variants load from a pinned CDN URL as plain static files, with no bundler.

Verification was done with curl only: all CDN, style and tile URLs return 200, CORS is fine, and the module exports are checked. No browser rendering was done. Variant C is untested end to end, because running the downloaded `pmtiles` CLI was blocked in the agent sandbox, so there is no `region.pmtiles` and no measured size.

**Recommendation:** B, MapLibre GL JS + OpenFreeMap `liberty`, loaded as an ES module from a pinned CDN URL (or vendored). Its terms explicitly allow this use, it needs no toolchain, attribution comes with the style, and vector labels leave room for multilingual names. C is the exit path if OpenFreeMap disappears: same library and marker code, only the style changes.

Verdict: B, privacy-reduced (MapLibre committed to the repo, OpenFreeMap `liberty` tiles, privacy notice); C is the fallback. Recorded in `issues/done/03-map-stack.md`, 2026-12-19.
