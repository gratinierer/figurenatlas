# 3-public-deploy

Authored: 2026-12-19 by claude-opus-5-5

GitHub issue: https://github.com/gratinierer/figurenatlas/issues/3

## Goal

Publish the figurenatlas map on GitHub Pages through a minimal Action, with a privacy notice page linked from the map, before anything goes public.

## Origin

Split out of story 2 (`.stories/done/2-walking-skeleton/`) on the user's instruction, 2026-12-19: its ticket 10 moved here unchanged as ticket 01, apart from its references, so story 2 could close with the walking skeleton built and reviewed locally. The decisions it builds on (site folder `web/`, deployment, privacy notice contents and controller, security rules 2, 4, 7, 12 and 13) are in story 2's spec and were reviewed there, last in story 2's review at `ce9b498b20c4` (clean).

## Frame

- **Reading:** story 2's spec ("Deployment", "Map page", "Privacy notice page"), `SECURITY_RULES.md`, `web/`.
- **Touches:** a new workflow under `.github/workflows/`, a privacy notice page in `web/`, a link from `web/index.html`.
- **In:** everything in ticket 01.
- **Out:** everything story 2's spec lists as out of scope.
- **Uncertainties:** none; story 2 settled them.
