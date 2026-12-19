Label: ready-for-human
Blocked by: 2-walking-skeleton#05, 2-walking-skeleton#06

# 01: Public deploy on GitHub Pages, with a privacy notice

## What to build

Every push to `main` publishes the map at `gratinierer.github.io/figurenatlas/`, through a minimal Action that only generates the index and deploys. Before anything goes public, the site carries a privacy notice that says which services receive visitors' IP addresses (story 2's spec, `.stories/done/2-walking-skeleton/spec.md`: "Deployment", "Map page"; its tickets 03 and 04; its user stories 1, 11, 12, 37–39).

Scope:
- One GitHub Actions workflow on push to `main`: check out, run the index generator (Node, standard library, no install), then upload and deploy with GitHub's official Pages actions. It runs no validation, tests, installs or other build.
- The workflow uploads the site folder `web/` as it is: the page, the privacy notice, the committed MapLibre files, the loader, `books/`, `movies/`, `schemas/` and the generated index. Repo tooling, story documents and agent docs sit outside `web/`, so they are never published and no copy step is needed (story 2's spec "Deployment", site folder).
- The privacy notice page names:
  - the site operator as the controller: Miro Rybysc, contact `botanisch_polymer.0n@icloud.com`;
  - OpenFreeMap: an independent controller, with access logs kept without IP addresses for 7 days, servers at Hetzner in DE and FI, delivered via Cloudflare under EU Standard Contractual Clauses;
  - GitHub, as the Pages host.

  It states legitimate interest under Art. 6(1)(f) DSGVO as the basis and says that no cookies are set. The map page links to it.

The first push and the browser smoke check are the user's, so this ticket is `ready-for-human` for its last step. An agent may build the workflow and the notice, but never pushes.

## Acceptance criteria

- [ ] The workflow has only the checkout, generate-index and Pages upload/deploy steps.
- [ ] The workflow triggers only on push to `main` (no `pull_request_target` or fork trigger; `SECURITY_RULES.md` rule 13), grants exactly `contents: read`, `pages: write` and `id-token: write` and uses no secret besides `GITHUB_TOKEN` (rule 2), and uses only `actions/*` actions, each pinned to a version tag or commit SHA (rule 12).
- [ ] After the user pushes, the workflow run is green and the site is live at `gratinierer.github.io/figurenatlas/`.
- [ ] Manual smoke check on the live URL: both Oskar pins show, popups open with the right text, zoom and pan work, the map credit is visible, and the privacy notice is linked and reachable.
- [ ] The privacy notice names Miro Rybysc as the controller, with the contact address `botanisch_polymer.0n@icloud.com`.
- [ ] No cookies are set (the browser storage view is empty for the site).
- [ ] The generated index is served live but absent from the repo.
