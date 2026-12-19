# Security rules

<!-- Hard rules the Security axis of /review-code checks. -->

Last reviewed: 2026-12-19

figurenatlas is a static, client-only site on GitHub Pages, built from contributed JSON data. These rules are hard: a change that breaks one needs a recorded waiver.

## Secrets and credentials

1. No secrets in the repo: no API keys, tokens, passwords or private keys, in code, data, config, workflows or history. The site needs none.
2. The deploy workflow uses only the automatic `GITHUB_TOKEN`, with the least permissions it needs (`contents: read`, `pages: write`, `id-token: write`) and no other secrets.

## Third parties and privacy

3. The published site loads code (scripts, styles, workers, fonts it bundles) only from its own origin. No CDN, analytics or other third-party script. Libraries are committed to the repo at a pinned version.
4. The only third-party requests the site makes are to the services the privacy notice names: OpenFreeMap for the map style, tiles and glyphs, and GitHub as the Pages host. Adding another one requires updating the privacy notice in the same change.
5. The site sets no cookies and writes nothing to `localStorage`, `sessionStorage`, IndexedDB or other client storage for tracking. Caching that the browser or map library does on its own is allowed.
6. No tracking, fingerprinting or analytics of any kind. The site collects no personal data and has no forms.
7. The privacy notice stays accurate: it names every party that receives visitors' IP addresses.

## Untrusted data

8. Contributed data (everything under the site's `books/` and `movies/`) is untrusted input. Text from it is inserted into the page as text only (for example `textContent`, or a library's text-only API), never as HTML (`innerHTML`, `insertAdjacentHTML`, HTML popups built from data strings) and never evaluated.
9. URLs built from data are not loaded, fetched or linked, except for the reserved Wikidata IDs, which must match their schema pattern and are only ever turned into a `https://www.wikidata.org/wiki/<id>` link.
10. The loader fetches only same-origin paths listed in the generated index and matching the data layout. It never follows paths that escape the site folder (`..`, absolute URLs).

## Supply chain and CI

11. Dev dependencies (such as the schema validator) are used locally only, pinned by a committed lockfile, and never shipped to the site or installed in the deploy workflow.
12. The deploy workflow runs only steps from GitHub's own `actions/*` organisation, pinned to a version tag or a commit SHA, plus the repo's standard-library index generator. It runs no third-party action and installs nothing.
13. The deploy workflow triggers only on pushes to `main`, never on `pull_request_target` or on forks.
