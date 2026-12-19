# Coding standards

<!-- Repo-specific conventions the Standards axis of /review-code checks against. The codebase-design skill's MINIMAL-CHANGE.md applies everywhere; add only what is specific here. -->

Last reviewed: 2026-12-19

1. **Plain static files.** The site runs as plain HTML, CSS and ES modules in the browser, with no bundler, transpiler or build step. Anything the site needs is committed inside the site folder.
2. **Node for tooling.** Repo tooling (the index generator, the check command, tests) is Node. The index generator uses only Node's standard library, because the deploy workflow runs it without installing anything.
3. **Tests use `node:test`** and drive public seams (the check command on a data tree; the generator plus loader on a fixture tree), asserting behaviour, not internals.
4. **Quiet tools.** Tools print nothing on success; on failure they name the file and the broken rule and exit non-zero. Warnings print but don't change the exit code.
5. **Deterministic output.** Generated files are sorted, with fixed formatting, UTF-8 and a trailing newline, so the same input always gives the same bytes.
6. **Data files** follow the adopted format: path-derived IDs, language maps for text, named `lat`/`lon`, EDTF-subset dates, a relative `"$schema"` line, two-space JSON indentation.
7. **No map dependency outside the map page.** The loader and its helpers stay free of MapLibre so they can be tested under Node.
