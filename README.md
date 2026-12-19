# figurenatlas

A map of where the characters of books and films live, place by place and over story time.

Live site: <https://gratinierer.github.io/figurenatlas/> (goes live with the first deploy).

## Contributing data

All data is plain JSON in the site folder `web/`:

```text
web/books/<work>/book.json                 the book
web/movies/<work>/movie.json               the film
web/<books|movies>/<work>/<character>/character.json   a character
web/<books|movies>/<work>/<character>/<place>.json     a place the character lives at
```

There are no other folders. IDs come from the folder and file names, so a renamed folder is a new ID.

**Adding something in GitHub's web editor:** open an existing file of the same kind, copy its
content, then use *Add file → Create new file* in the folder where it belongs, paste and edit.
For example, `web/books/die-blechtrommel/oskar-matzerath/danzig.json` is a place file:

- a **place**: a new `<place>.json` in the character's folder;
- a **character**: a new folder in the work, with a `character.json` and at least one place;
- a **work**: a new folder under `web/books/` or `web/movies/`, with `book.json` or
  `movie.json` and at least one character.

Keep the `"$schema"` line of the file you copied; the schemas sit in `web/schemas/`.

**Slugs** (folder and file names): lowercase ASCII letters and digits, separated by single
hyphens. Umlauts are transliterated (ä→ae, ö→oe, ü→ue, ß→ss), other accents are dropped
(`duesseldorf`, `gdansk`).
- work: the original title (`die-blechtrommel`), with a year added only when two works in the
  same folder clash;
- character: the full name as the work uses it (`oskar-matzerath`);
- place: the name the work uses (`danzig`), with a suffix when two different places share it.

**Text fields** map a language tag to text, e.g. `{ "de": "Danzig", "en": "Gdańsk" }`. A work's
title must include its original language.

**Places** use real-world coordinates only: `lat` and `lon` in WGS84 decimal degrees, at most
5 decimals.

**Dates** in `spans` (`from`, `to`) are story time, not the publication date. They are written
`YYYY`, `YYYY-MM` or `YYYY-MM-DD`; precision is the number of parts you write. A suffix marks
`~` approximate, `?` uncertain, `%` both. `..` as `to` means an open or unknown end. A BCE year is
signed and four digits (`-0750`). Examples: `1924`, `1945-06`, `1945~`, `1952?`, `..`.

### Checking locally

Needs Node. Once, from the repo root:

```sh
npm ci
```

Then, before you open a pull request:

```sh
scripts/check
```

It prints nothing on success. On failure it names the file and the broken rule; warnings (more
than 5 decimals, overlapping spans) do not fail it.

To preview the map:

```sh
scripts/serve    # or: npm start; then open http://localhost:8000/
```

It regenerates the index and serves `web/`; pass another port as an argument, such as
`scripts/serve 8080`. Stop it with Ctrl+C.

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Data under `web/books/` and `web/movies/`: CC BY 4.0, see [LICENSE-DATA](LICENSE-DATA). By
  contributing data you license it under CC BY 4.0.
- MapLibre GL JS in `web/vendor/` keeps its own BSD-3-Clause licence
  ([LICENSE.txt](web/vendor/maplibre-gl-6.23.0/LICENSE.txt)).
- Map tiles: © OpenMapTiles © OpenStreetMap contributors (ODbL), served by OpenFreeMap.

## Maintainer note: tile fallback

The map uses OpenFreeMap's `liberty` style (`style:` in `web/index.html`). OpenFreeMap has no SLA
and may stop without notice. **If it stops** (no tiles, or its terms change), switch to
self-hosted Protomaps PMTiles on GitHub Pages:

1. Install the `pmtiles` CLI from <https://github.com/protomaps/go-pmtiles/releases>.
2. Once, locally, cut a regional extract from a daily build
   (<https://maps.protomaps.com/builds>); try `--dry-run` first to see the size, which must stay
   well under Pages' 1 GB site limit:

   ```sh
   pmtiles extract https://build.protomaps.com/<YYYYMMDD>.pmtiles web/tiles/region.pmtiles \
     --bbox=<west>,<south>,<east>,<north> --maxzoom=8
   ```

3. Commit the file under `web/` (Pages answers the HTTP range requests PMTiles needs;
   `python3 -m http.server` does not, so preview it with a range-capable server).
4. In `web/index.html`, register the `pmtiles` protocol with MapLibre and replace the style URL
   with a Protomaps basemap style that reads `pmtiles://tiles/region.pmtiles`, with
   OpenStreetMap credit on its source. MapLibre and the marker and popup code stay as they are.
5. Update the tile credit above and the privacy notice, since OpenFreeMap no longer receives
   visitors' IP addresses.

The spike behind this (variant C, untested end to end) is on branch `proto/2-03-map-stack`.
