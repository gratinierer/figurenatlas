# 04 Data delivery: spike pointer

**Branch:** `proto/2-04-data-delivery` (local, not pushed), commit `4b32067`. The folder there is `proto-data-delivery/`, and the full comparison is in `proto-data-delivery/NOTES.md`.

**Question:** a static GitHub Pages site can't list directories, and the Action only deploys (no build, no validation; `scripts/check` runs locally). How does the browser get the `books|movies/<work>/<character>/<place>.json` tree?

## How to run

```sh
git -C /workspaces/character_map worktree add ../character_map-proto-2-04 proto/2-04-data-delivery
cd /workspaces/character_map-proto-2-04
python3 -m http.server -d proto-data-delivery 8000   # http://localhost:8000/ , switch with ?mode=index|bundle|github
python3 proto-data-delivery/gen.py --check           # drift check: silent when fresh, exit 1 when stale
python3 proto-data-delivery/gen.py                   # regenerate index.json and data.json
```

Remove it afterwards with `git -C /workspaces/character_map worktree remove ../character_map-proto-2-04`.

The page renders the full loaded state as text: works → characters → locations with spans, plus the request count and any problems. The loader `load.js` has no map dependency.

Verification was done with curl and Node 24 only, with no browser rendering:
- All page and data URLs return 200 when served.
- A loads the seed in 5 requests and B in 1, with the same result.
- C was tested only with a mocked API response. The real repo has nothing pushed yet, and the API answers 409.
- The drift scenarios were run (edit, add and delete without regenerating); their results are in the table below.

## Summary of NOTES.md

| Option | Web-UI contributor forgets to regenerate | Drift | Requests | Cache | Repo noise | Deploy-only CI |
|---|---|---|---|---|---|---|
| **A** committed `index.json` (paths), fetch each file | edits are live anyway; an added file is missing until regenerated; a deleted file gives a 404 that is logged and skipped | file list only, caught by `scripts/check` | 1 + N (seed: 5) | per file, Pages `max-age=600` + ETag | one line per add/remove | ✔ |
| B committed `data.json` bundle | **every** change is invisible until regenerated | all content | 1 | whole bundle refetched on any edit | every diff doubled; parallel PRs conflict | ✔ |
| C GitHub trees API at runtime | n/a | none (but `main` vs the deployed site can differ during a deploy) | 1 API + N; **60/h per IP** unauthenticated, 304s count too | API 60 s | none | ✔, but tied to the repo name and branch, and breaks locally and on forks |
| D1 hand-kept lists in parent files | like A, with more files to edit by hand | like A | 1 + more | as A | small | ✔ |
| D2 generate the index in the deploy job | n/a | none | 1 + N | as A | none | ✘ adds a ~1 s step; free on public repos, but against grill Q7 |
| D3 Jekyll branch-deploy with a Liquid `index.json` | n/a | none | 1 + N | as A | none | ✘ a server-side build, untested |

## Recommendation

**A: a committed `index.json` listing data file paths, generated locally, drift-checked by `scripts/check` (`--check` is silent when fresh, exits non-zero when stale), with the browser fetching each file.**

- The most common contribution, editing an existing file, never needs regeneration.
- Forgetting to regenerate costs a missing or 404'd file, never stale content.
- The generated file is tiny.
- If web-UI drift turns out to hurt, D2 is the escape hatch, and it is the user's call.

**Finding for 02:**
- The seed files' relative `$schema` paths are one level too deep for the real layout, where `schemas/` sits beside `books/`.
- The correct paths are `../../schemas/…` for a work file and `../../../schemas/…` for character and location files. The prototype's copies are fixed.

Verdict: D2, `index.json` generated in the deploy job, not committed. Chosen by the user over the recommended A. Recorded in `issues/done/04-data-delivery.md`, 2026-12-19.
