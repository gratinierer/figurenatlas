# 02 — Datamodel sketch: file format and folder structure

Ticket: `../../issues/02-file-format-and-folder-structure.md`. This is a de-risk artifact for the user to decide on, not a spec.

Files next to this sketch:

- `schemas/` holds JSON Schema draft 2020-12: `common.schema.json` (shared `$defs`), `book.schema.json`, `movie.schema.json`, `character.schema.json`, `location.schema.json`.
- `example/books/die-blechtrommel/…` holds the seed data, written out in full.

All four seed files validate against the schemas. I checked this once with Python `jsonschema` in a throwaway venv. I also checked the date pattern: it accepts `1924`, `1945-06~`, `..` and `-0750?`, and rejects `1945-13`, `19` and `1945/1952`.

## 1. Entities and relations

```mermaid
erDiagram
    WORK ||--|{ CHARACTER : "has (folder nesting)"
    CHARACTER ||--|{ LOCATION : "is at (one file per place)"
    LOCATION ||--|{ SPAN : "spans[] (story time)"
    WORK }o--o{ WORK : "same_work_as (RESERVED)"
    CHARACTER }o--o{ CHARACTER : "same_character_as (RESERVED)"

    WORK {
        path id "books/<slug> or movies/<slug> (derived, not stored)"
        localizedText title "required, must include original_language"
        langCode original_language "required"
        creator[] authors_or_directors "required, >=1"
        edtf published_or_released "required, publication time"
        localizedText description "optional"
        wikidataId wikidata "optional"
        workRef[] same_work_as "optional, RESERVED"
    }
    CHARACTER {
        path id "<work id>/<slug> (derived)"
        localizedText name "required"
        localizedText description "optional"
        wikidataId wikidata "optional"
        characterRef[] same_character_as "optional, RESERVED"
    }
    LOCATION {
        path id "<character id>/<place-slug> (derived)"
        localizedText place_name "required, today's name"
        string name_in_work "optional, e.g. historical name"
        number lat "required, WGS84"
        number lon "required, WGS84"
        enum scope "optional, building..country, default city"
        string country "optional, ISO 3166-1 alpha-2"
        wikidataId wikidata "optional"
    }
    SPAN {
        edtf from "required"
        edtfOrOpen to "required, '..' = open"
        localizedText note "optional, popup text"
    }
```

Cardinalities:

- A work has 1..n characters. A work folder with no character folder fails `scripts/check`.
- A character has 1..n locations. This is the idea's rule: "at least one".
- A location has 1..n spans.
- The links between works and between characters are n..m. They are reserved and not built.

IDs come from the file path and are never stored in the file. For example, `books/die-blechtrommel/oskar-matzerath/danzig` is the ID of a location. Because an ID can't be stored in two places, it can't drift out of step with its path. The cost is that renaming a folder changes the ID, so any reserved link that points at it breaks. `scripts/check` can catch that later.

## 2. Folder tree

```
books/
  die-blechtrommel/
    book.json                     # the work
    oskar-matzerath/
      character.json              # the character
      danzig.json                 # a location (any other *.json here)
      duesseldorf.json
movies/
  die-blechtrommel-1979/          # future example, not seeded
    movie.json                    # same_work_as: ["books/die-blechtrommel"]
    oskar-matzerath/
      character.json              # same_character_as: ["books/die-blechtrommel/oskar-matzerath"]
      danzig.json
schemas/
  common.schema.json  book.schema.json  movie.schema.json
  character.schema.json  location.schema.json
```

The nesting follows the user's idea: work → character → location. There are no intermediate `characters/` or `locations/` folders, so every path is three levels deep and nothing more.

### File names and schemas

| File | Schema | Rule |
|---|---|---|
| `books/<w>/book.json` | book | exactly one per work folder |
| `movies/<w>/movie.json` | movie | exactly one per work folder |
| `<w>/<c>/character.json` | character | exactly one per character folder |
| `<w>/<c>/<place>.json` | location | ≥ 1 per character folder |

The file name alone picks the schema, so `scripts/check` needs no extra configuration. I picked `book.json` and `movie.json` over the idea's `book_information.json` because they are shorter and say what they are. There is no `type` field, because the folder already says whether a work is a book or a movie.

### Slugs

Slugs match `^[a-z0-9]+(-[a-z0-9]+)*$`, which means lowercase ASCII with single hyphens.

- **Umlauts and accents** are transliterated: ä→ae, ö→oe, ü→ue, ß→ss, and other accents are dropped (é→e, ń→n). So Düsseldorf becomes `duesseldorf`.
- **Work slug:** the original title. A year is added only on a clash. A movie with the same title as its book is not a clash, because the two live in different top-level folders; the tree shows `-1979` only to show the clash rule.
- **Character slug:** the full name as the work uses it, e.g. `oskar-matzerath`.
- **Place slug:** the name the work uses, e.g. `danzig`, not `gdansk`, because contributors type what they read. A second visit to the same place is a second span in the same file, not a second file. Two different places with the same name get a suffix, e.g. `frankfurt-oder`.

### How a contributor adds things

Every step copies a file and edits it in the GitHub web UI. No tooling is needed.

1. **A work:** create `books/<slug>/book.json` by copying the seed. Add at least one character, because an empty work fails the check.
2. **A character:** create `<work>/<slug>/character.json` plus one location file.
3. **A location:** add one `<place>.json` to the character folder.
4. **Another visit to a known place:** add an item to `spans[]` in the existing file.

Each fact lives in exactly one small file, so a diff shows one place or one character.

The `"$schema"` line at the top of each file is a relative path to the schema. It gives contributors who edit locally in VS Code autocompletion and inline errors. It costs one line per file, plus a relative path that depends on the folder depth; the depth is fixed, so the line can always be copied unchanged.

## 3. Multilingual fields

| | Map `{ "de": …, "en": … }` (recommended) | Suffixed keys `title_de`, `title_en` (idea) |
|---|---|---|
| Adding a language | no schema change; any BCP 47 tag is valid | every new language is a schema change, or else `patternProperties` |
| Validation | `propertyNames` + `minProperties: 1` | the language list must be enumerated, otherwise typos like `title_dee` slip through |
| Fallback code | `obj[lang] ?? obj.en ?? obj[orig] ?? first` | needs string building over keys |
| Readability for non-devs | one level of nesting | flat, slightly easier |
| Diff | one line per language either way | same |

**Recommendation: the map.** It is the same shape for every field: `title`, `name`, `description`, `note` and `place.name`. It is also the shape Wikidata uses for labels.

Rules for languages:

- **No language is ever required by name.** Each map needs at least one entry.
- **A work's `title` must contain its `original_language`.** JSON Schema can't express that cross-field rule, so `scripts/check` enforces it.
- **A character's name** is often just `{ "de": "Oskar Matzerath" }`.
- **Display fallback order:** the UI language, then `en`, then the work's `original_language`, then the first entry.

## 4. Places and coordinates

- **Coordinates:** WGS84 decimal degrees, as **named fields** `lat` and `lon`, not an array. That avoids the order trap where GeoJSON writes `[lon, lat]` and Leaflet takes `[lat, lon]`. The UI converts if it needs to.
- **Precision:** at most 5 decimals, which is about 1 m. City-level points need 3–4. `scripts/check` warns about more. A schema `multipleOf` is unreliable with floats, so the check does it instead.
- **`scope`** says what the point stands for: building, street, district, city, region or country. The default is `city`. It lets the UI pick a zoom level or marker style later, and it tells readers not to read a city centre point as an exact address.
- **Place names:** `place.name` holds today's name per language, and exonyms are fine (`de: Danzig`, `en: Gdańsk`, `pl: Gdańsk`). `name_in_work` holds the name the work uses, which covers historical names such as Danzig in 1924, Königsberg or Leningrad. There is no full history of names with dates, because one name per work is all the map needs.
- **Real-world only:** `lat` and `lon` are required, with WGS84 bounds, and there is no other way to place a pin. A fictional place has no valid file.
- **Optional `wikidata` and `country`** can be used later to dedupe places across characters.

Place data is embedded in each location file; there is no shared `places/` registry. The cost is that Danzig's coordinates get copied for every character who is there. The benefit is that a character folder is self-contained and the contributor never needs to look anything up elsewhere.

## 5. Time spans

**Story time only.** Spans give the in-world dates when the character is at the place. They are not the publication date and not where a film was shot. Publication time is a separate field: `published` on a book and `released` on a movie.

### Notation: `from` and `to` as separate fields, each an EDTF level-1 subset

| Written | Meaning |
|---|---|
| `1924` | year precision |
| `1945-06` | month precision |
| `1945-06-12` | day precision |
| `1945~` | approximate (also `1945-06~`) |
| `1952?` | uncertain |
| `1952%` | approximate and uncertain |
| `..` (only in `to`) | open or unknown end |
| `-0750` | 751 BCE (EDTF year numbering), for ancient works |

Precision is simply how many parts are written, so there is no separate precision field.

`from` and `to` joined as `from/to` is a valid ISO 8601-2 (EDTF) interval. That keeps the format standard-compatible without asking contributors to write the slash.

### Options and their costs

| Option | Example | Cost |
|---|---|---|
| **A. EDTF subset in `from`/`to` (recommended)** | `"from": "1924", "to": "1945~"` | Contributors learn three suffixes (`~ ? ..`). The browser needs a ~20-line parser for the subset. A regex validates it in the schema. Compact and diff-friendly. |
| B. Full EDTF interval string | `"when": "1924/1945~"` | One field, but the slash rules are cryptic, there are more EDTF features to reject, and the regex is harder. |
| C. Explicit fields | `"from": { "year": 1924, "month": 6, "approximate": true }` | Self-explaining, but 3–5 lines per date, and mixed precision needs rules ("month without year?"). Diffs get noisy. |
| D. Year plus `approximate` flag | `"from": 1924, "to": 1945, "approximate": true` | The simplest, but it can't express month or day, or mark one end as unsure. The user rejected this in grill Q3. |

Cross-field rules that live in `scripts/check`, not in the schema:

- `from` ≤ `to`, compared at the coarser precision.
- Spans in one file don't overlap. This is a warning only.

## 6. Room for linking book and film versions (reserved, not built)

- `same_work_as` (on `book.json` and `movie.json`) and `same_character_as` (on `character.json`) are optional arrays of path IDs. The schema allows them now, so adding links later is not a breaking change. The app ignores them in this story.
- Path IDs are already stable and human-readable, so no UUIDs are needed.
- `wikidata` is an optional second key for matching works and characters.
- I'd keep links one-directional (film → book). The UI can make them symmetric, which avoids two files that must agree. This is open choice 4.

## 7. Seed example (full)

`example/books/die-blechtrommel/book.json`

```json
{
  "$schema": "../../../schemas/book.schema.json",
  "title": { "de": "Die Blechtrommel", "en": "The Tin Drum", "fr": "Le Tambour" },
  "original_language": "de",
  "authors": [{ "name": "Günter Grass" }],
  "published": "1959"
}
```

`example/books/die-blechtrommel/oskar-matzerath/character.json`

```json
{
  "$schema": "../../../../schemas/character.schema.json",
  "name": { "de": "Oskar Matzerath" },
  "description": {
    "de": "Erzähler; hört mit drei Jahren auf zu wachsen und trommelt.",
    "en": "The narrator; stops growing at three and drums."
  }
}
```

`example/books/die-blechtrommel/oskar-matzerath/danzig.json`

```json
{
  "$schema": "../../../../schemas/location.schema.json",
  "place": {
    "name": { "de": "Danzig", "en": "Gdańsk", "pl": "Gdańsk", "fr": "Gdańsk" },
    "name_in_work": "Danzig",
    "lat": 54.352, "lon": 18.6466, "scope": "city", "country": "PL"
  },
  "spans": [
    { "from": "1924", "to": "1945~",
      "note": { "de": "Geburt und Kindheit in Langfuhr; verlässt Danzig nach Kriegsende.",
                "en": "Born and raised in Langfuhr; leaves Danzig after the war ends." } }
  ]
}
```

`example/books/die-blechtrommel/oskar-matzerath/duesseldorf.json`

```json
{
  "$schema": "../../../../schemas/location.schema.json",
  "place": {
    "name": { "de": "Düsseldorf", "en": "Düsseldorf", "fr": "Düsseldorf" },
    "lat": 51.2277, "lon": 6.7735, "scope": "city", "country": "DE"
  },
  "spans": [
    { "from": "1945~", "to": "1952~",
      "note": { "de": "Steinmetz, Aktmodell, Jazzmusiker im Zwiebelkeller.",
                "en": "Stonemason, art model, jazz drummer at the Onion Cellar." } }
  ]
}
```

The example files on disk keep these fields one per line; they are compacted here only to save space.

### How sure the plot facts are

A quick web search confirmed the outline:

- Oskar narrates from a mental institution in the early 1950s.
- The Soviet army takes Danzig in 1945 while the family hides in the cellar, and Alfred Matzerath is killed.

Some details I could not confirm from those search results; they come from general knowledge:

- Oskar is born in 1924.
- He leaves Danzig around June 1945.
- He works and plays music in Düsseldorf until about 1952.
- He is then arrested and committed to the institution, where he writes from 1952 to 1954.

That is why the end of Danzig and both ends of Düsseldorf carry `~`. `1924` stays exact, because the novel fixes his birth year.

Two choices were left out on purpose:

- **Oskar's trip with Bebra's front theatre** (Paris and Normandy, around 1943–44) is not seeded. Adding it would split Danzig into two spans.
- **The institution years** (1952–1954) are also not seeded, because the novel doesn't clearly place the institution in Düsseldorf. They would be a later `"from": "1952?", "to": "1954?"`.

Coordinates are the city centres of today's Gdańsk and Düsseldorf. A finer point for Langfuhr (Wrzeszcz) is possible with `scope: district`.

## 8. Trade-offs in short

| Choice | Recommended | Cost |
|---|---|---|
| Nesting | work/character/place, no intermediate folders | renaming a folder changes the IDs |
| One file per place | yes, with `spans[]` | many small files, so many fetches (affects ticket 04) |
| Work file name | `book.json` / `movie.json` | two work schemas instead of one |
| IDs | derived from the path | nothing to drift, but renames break reserved links |
| Languages | map per field | one extra level of nesting |
| Place data | embedded per location | coordinates duplicated across characters |
| Coordinates | named `lat`/`lon`, ≤ 5 decimals, `scope` | the UI converts for GeoJSON |
| Dates | EDTF subset in `from`/`to` | contributors learn `~ ? ..`, and the client needs a small parser |
| Linking | reserved optional arrays | the schema carries fields nobody uses yet |

## 9. Open choices for the user

1. **Place slug:** the name the work uses (`danzig`, recommended) or today's English name (`gdansk`)?
2. **Shared place registry:** keep places embedded (recommended for now) or add a `places/<slug>.json` registry that location files point to? The registry dedupes coordinates but adds a second file per new place.
3. **`"$schema"` line in every data file:** keep it (editor support, recommended) or drop it (less noise for web-UI contributors)?
4. **Link direction later:** one-directional film → book (recommended) or written on both sides?
5. **Required English:** require `en` in every map for a consistent default UI, or allow any single language (recommended, with fallback)?
6. **BCE and pre-1000 years:** keep the signed 4-digit years (`-0750`, recommended), or restrict the format to years 1000–9999 for simplicity?
