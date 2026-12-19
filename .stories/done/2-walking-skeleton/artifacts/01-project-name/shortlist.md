# 01: Project name: naming shortlist

Ticket: `issues/01-project-name.md` · Story: `story.md` (Uncertainties, "Project name")
Checked: 2026-12-19

## Question

What should the project be called instead of the working title `character_map`? It is a crowd-sourced, client-only web map of characters from books and films, each pinned to real places with time spans, and its data is multilingual (de/en/fr …). The name also becomes the GitHub repo name, the page title and the README heading.

## Candidates

How the checks were done:
- **GitHub repo free?** "free" means `gh repo view gratinierer/<name>` failed, so the name is available for the rename. Similar repos were looked up with `gh search repos <name> --limit 5`.
- **Clash notes** come from one web search per name, so they are a quick look, not a trademark search.
- **Domains** were not checked.

| Name | Style | Meaning | Clash notes | GitHub repo free? |
|---|---|---|---|---|
| `fictomap` | Short coinage, neutral | fiction + map | No web hits for the exact term. The nearest is fictionalmaps.com, a tool for drawing fantasy maps that looks unmaintained. No repos found. | yes, no similar repos |
| `fabula-map` | Evocative, Latin / narratology | *fabula* means the story's own chronology of events (Russian Formalism, fabula vs. syuzhet), which is exactly what a place + time span records. The word reads the same in de/en/fr/it. | No product found. "Fabula map" appears only as a term in academic narratology, for example Lancaster's *Chronotopic Cartographies*. No repos found. | yes, no similar repos |
| `figurenatlas` | Descriptive, German | atlas of (fictional) figures, i.e. characters | No web hits for the term. One tiny fan repo uses the word in its description (`staubi0815/skulduggery-atlas`, 0★). English speakers find it harder to read and spell. | yes, no similar repos |
| `story-atlas` | Descriptive, English | atlas of stories | Generic. Esri "Story Maps" and atlas.co "story maps" are big products in the same space, so the name could be confused with them and is hard to find in search. | yes, only unrelated `*-atlas` repos |
| `literary-atlas` | Descriptive, English | atlas of literature | **Clash:** *Literary Atlas* is Cardiff University's live project (literaryatlas.wales). Also ETH's "Literary Atlas of Europe" and several small repos with the same name (`huohua51/literary-atlas` and others). It also leaves out films. | yes, but the name is crowded |
| `fiktionsatlas` | Descriptive, German | atlas of fiction | No hits. The concept is close to ETH's literary atlas, but there is no name clash. German-only spelling. | yes, no similar repos |
| `charactlas` | Short coinage, English | character + atlas | No hits. The portmanteau is hard to pronounce and easy to misspell ("charatlas"). | yes, no similar repos |
| `storypins` | Short coinage, English | pins of stories on a map | **Clash:** "Story Pins" was a Pinterest feature (later renamed Idea Pins), and it dominates search results. | yes, no similar repos |
| `inkpins` | Evocative coinage | ink (books) + pins (map) | No real product. There are small "InkPin" notes-app repos (0★) and a legacy "InkPin Pages" site. "Ink" suggests books only, not films. | yes, a few tiny same-name repos |
| `whereabouts` | Evocative, English | where a character is at a given time | **Clash:** `k8snetworkplumbingwg/whereabouts` (Kubernetes IPAM plugin, ~400★), `ajl2718/whereabouts` (geocoder), and an MCP server. It is a common word and impossible to find in search. | yes, but heavily used |
| `spurensuche` | Evocative, German | "search for traces" | Many German school and regional projects share the name (several `Spurensuche` repos). It is a common word, with no link to fiction. | yes, but the name is crowded |

## Recommended top 3

1. **`fictomap`**: short, easy to pronounce in de/en/fr, and covers books *and* films because it says "fiction". It has no web or GitHub clash and is easy to find in search. It reads well as a URL: `gratinierer.github.io/fictomap/`. The only weak point is that it sounds a little generic and technical.
2. **`fabula-map`**: the most meaningful name. *Fabula* is the narratology term for a story's events in chronological order, which is literally what character + place + time span records. The Latin word works in every target language, and there is no clash. The weak points are the hyphen and that people outside literary studies may not know the term.
3. **`figurenatlas`**: the clearest German name ("Figur" covers book and film characters), with no clash and a pleasant sound. Weak points: it is less approachable for English and French contributors, and as the international project grows, a German-only name may hold it back.

Avoid `literary-atlas` (an existing project with that name, and books only), `whereabouts` and `storypins` (strong clashes), and `spurensuche` (a crowded common word).

## What the pick decides

The chosen name becomes the new name of the repo `gratinierer/character_map`, which is renamed **before the first Pages deploy**. That fixes the Pages URL as `gratinierer.github.io/<name>/`. The name also becomes the page `<title>` and the README heading. Renaming again later would break the published URL, because GitHub redirects repo URLs but not Pages URLs.
