# 03: Map stack

Label: ready-for-human
Type: prototype
Blocked by:
Claimed: yes

## Question

Which open-source, free map library and which free tile provider should the client-only page use? The tile provider's terms must allow use from a public GitHub Pages site, and the required attribution must be shown.

Artifact (spike): a minimal static page on the candidate stack showing two markers with popups, zoom and pan, and attribution, with notes on licenses, tile usage terms and any toolchain the stack needs.

Source: `story.md` Uncertainties, "Map stack"; grill Q5.

## Answer

**Decision:** variant B, privacy-reduced:
- **Library:** MapLibre GL JS 6.23.0 (BSD-3). Its three dist files (`maplibre-gl.mjs`, `maplibre-gl-worker.mjs`, `maplibre-gl.css`, ≈1.6 MB raw, ≈425 KB gzip) are committed to the repo and served from GitHub Pages, not loaded from the unpkg CDN. The worker is loaded from the main file's own folder, so all three files must sit together.
- **Tiles:** OpenFreeMap with the `liberty` style. It needs no licence, key or contract. The required "© OpenMapTiles © OpenStreetMap" credit is shown automatically by MapLibre with this style.
- **Privacy notice:** a page naming OpenFreeMap (an independent controller; access logs without IPs, deleted after 7 days; Hetzner DE/FI, Cloudflare under SCCs) and GitHub (Pages hosting) as the parties that receive visitors' IP addresses, with legitimate interest (Art. 6(1)(f) DSGVO) as the basis.
- **Fallback:** variant C, self-hosted Protomaps PMTiles on Pages with the same library and marker code. It is untested, because the `pmtiles` CLI run was blocked in the sandbox.

Verdict by the user, 2026-12-19, after a `curl` check of the full chain:
- the page, all CDN files, the OpenFreeMap style and a real tile over Danzig answer 200, and the tile carries `access-control-allow-origin: *`;
- no `Set-Cookie` header on the OpenFreeMap, unpkg or OSM responses;
- the user ran the server and opened variants A and B in a browser.

Facts checked from primary sources: openfreemap.org home, `/privacy` (updated 2026-12-17) and `/tos` (updated 2026-12-19). Under the ToS the service may be discontinued without notice, which is why C is kept as the fallback. Zoom and pan are unaffected by committing the library to the repo.

Frame impact: In gains (1) the MapLibre dist files committed to the repo instead of a CDN, and (2) a privacy notice page (DSGVO) naming OpenFreeMap and GitHub; Touches/Security changes from "none beyond a static site" to "visitor IPs go to OpenFreeMap and GitHub; privacy notice required; no cookies".

Raised by the user, not in scope here: other visualisations beyond pins (paths between places, clustering, heatmaps, data-driven styling, time animation), which MapLibre supports natively. These belong to a later story.

Artifact: [`artifacts/03-map-stack/README.md`](../../artifacts/03-map-stack/README.md), which points at branch `proto/2-03-map-stack` (commit `ac74cd9`).
