Label: ready-for-agent
Blocked by: 08

# 09: Licences and README

## What to build

A visitor to the repo knows what figurenatlas is, where it lives and how to contribute, and what they license by contributing (spec: "Licences and README"; user stories 29, 43).

Scope:
- `LICENSE` holds MIT for the code. A data licence file holds CC BY 4.0 for everything under `books/` and `movies/`.
- The README has:
  - the name, a one-line description and the live URL;
  - a short contributor section: the folder layout, how to add a work, a character and a place (copying a file in GitHub's web editor), the slug rules, the date notation (`~ ? % ..`), and how to run the check locally;
  - a licence note.

## Acceptance criteria

- [ ] Both licence files exist, with the code/data split stated in the README.
- [ ] Following the README's contributor steps, adding a new place file for Oskar passes the check without other changes.
- [ ] The README names `gratinierer.github.io/figurenatlas/` as the live URL.
