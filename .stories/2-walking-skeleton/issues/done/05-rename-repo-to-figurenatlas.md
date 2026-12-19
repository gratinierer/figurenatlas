Label: ready-for-human

# 05: Rename the repo to figurenatlas

## What to build

The project lives under its real name before anything is published. The GitHub repo `gratinierer/character_map` becomes `gratinierer/figurenatlas`, so the Pages site will be served at `gratinierer.github.io/figurenatlas/` from the first deploy on. GitHub redirects old repo URLs but not a Pages URL, which is why this comes first (spec: "Name and repository"; ticket 01).

This is a repository setting only the user can approve. The agent stops for the user's explicit go-ahead before renaming.

## Acceptance criteria

- [x] The user has explicitly approved the rename.
- [x] `gh repo view gratinierer/figurenatlas` resolves, and the old name redirects to it.
- [x] The local `origin` remote points at the new URL.
- [x] The repo reference in the agent docs (the GitHub repo line) names `gratinierer/figurenatlas`.
- [x] Pages is configured to deploy from GitHub Actions (no branch deploy).

## Comments

- 2026-12-19: Done on the user's explicit instruction ("do the rename now").
  - `gh repo rename figurenatlas`: `gratinierer/character_map` → `gratinierer/figurenatlas`. The old name resolves to the new repo.
  - The `origin` remote is now `https://github.com/gratinierer/figurenatlas.git`.
  - `docs/agents/github.md` names the new repo.
  - Pages was enabled with `build_type: workflow`, so it deploys from GitHub Actions, at `https://gratinierer.github.io/figurenatlas/`. HTTPS is enforced. Nothing is deployed yet, because nothing has been pushed (ticket 10).
  - The local checkout folder is still `/workspaces/character_map`. That's out of scope here and only a local path.
