Label: ready-for-agent
Blocked by: 06

# 08: The check command

## What to build

A maintainer runs one local command before merging and learns whether the data tree is valid. On success it prints nothing. On failure it names the file and the broken rule and exits non-zero. It never runs in CI (spec: "Check command"; user stories 32–36, 46).

Scope:
- `scripts/check` validates every data file against the schema its file name selects. It uses Ajv (JSON Schema draft 2020-12) as a local dev dependency.
- The cross-field rules:
  - the title includes the work's original language;
  - `from` ≤ `to`, compared at the coarser precision, with `..` always valid as `to`;
  - every work folder holds its work file and at least one character;
  - every character folder holds `character.json` and at least one place;
  - folder and file names match the slug pattern;
  - no stray files sit where the layout allows none.
- The warnings, which print but leave the exit code unchanged: more than 5 coordinate decimals, and overlapping spans in one file.
- It runs all `node:test` tests.
- Nothing is added to the GitHub Action.

## Acceptance criteria

- [ ] On the real tree (the seed), the check prints nothing and exits 0.
- [ ] Seam-1 fixture tests have one failing tree per rule:
  - a schema violation for each of the four file types;
  - a title without its original language;
  - `from` after `to`, including at mixed precision;
  - a work without characters, and a character without places;
  - a bad slug;
  - a stray file.

  Each test asserts a non-zero exit and that the message names the file and the rule.
- [ ] One fixture per warning passes with exit 0 and prints the warning.
- [ ] A failing test makes the check fail.
- [ ] The dev dependencies install locally with one documented command, and the deploy workflow installs nothing.
