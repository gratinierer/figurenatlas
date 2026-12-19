# 2-walking-skeleton: code review

Code reviews of this story's issues. The journal lists every pass: `code-review` runs of `/review-code`,
`check` rows for each `scripts/check` run or skip, and `walkthrough` passes of
`/address-code-review-findings`. The findings table lists what each run found and what became of it. Rows are never
deleted or renumbered: a fixed finding flips to `resolved`.

Statuses: `open` / `resolved` / `wontfix` / `superseded` / `advisory`.
Axes: `standards` / `spec` / `security`.
Conventions: `docs/agents/issue-tracker.md`, section "Code review file".

## Review journal

| Date | Kind | Reviewed | By | Findings | Notes |
|---|---|---|---|---|---|
| 2026-12-19T15:40 | code-review | 06, 07, 08, 09 @ a49509f..b6b4d23 | claude-sonnet-5-5 (dispatched; code by claude-opus-5-5) | 6 new: 3 standards, 3 spec, 0 security (5 advisory) | auto round 1, caller mode (implement-story), commit filter `(#2)`; same-family reviewers (no other vendor available), weaker independence |
| 2026-12-19T15:40 | check | @ b6b4d23 | scripts/check | — | caller-supplied baseline: skeleton, nothing checked (at run start, a49509f; filled by issue 08 during the run) |
| 2026-12-19T15:50 | walkthrough | — | claude-opus-5-5 (address-code-review-findings auto, inside review-code auto loop) | 0 new, 1 resolved, 0 still open | auto walkthrough, not a review pass; C4 fixed |
| 2026-12-19T16:00 | code-review | 06, 07, 08, 09 @ b6b4d23..c73cc2f | claude-sonnet-5-5 (dispatched; code by claude-opus-5-5, fixes by orchestrator claude-opus-5-5) | 2 new: 0 standards, 2 spec, 0 security (2 advisory) | auto round 2, fix range (C4 fix c7dd309); advisories C1, C2, C5, C6 re-audited, unchanged; same-family reviewers, weaker independence |
| 2026-12-19T16:00 | check | @ c73cc2f | scripts/check | — | loop end check: green |

## Findings

| # | Status | Axis | Affects | Description | Comments |
|---|---|---|---|---|---|
| C1 | advisory | standards | 06, 08, web/loader.js:3, scripts/check-data.js | Possible Duplicated Code: the slug and data-layout rule is written twice, as a regex in the loader and as `SLUG` plus directory walking in the checker, so they can drift and a file the check accepts could be ignored by the loader. failed test: no cited rule (the loader must stay browser-safe and Node-testable) and no concrete failure shown. | 2026-12-19: found. |
| C2 | advisory | standards | 07, web/index.html:44 | Possible Mysterious Name: `const text = (map) => pickText(...)` names its parameter `map`, shadowing the MapLibre `map` instance. failed test: no cited rule and no failure; the shadow is harmless in that scope. | 2026-12-19: found. |
| C3 | advisory | standards | 08, scripts/check | Possible deviation from CODING_STANDARDS.md rule 2 ("Node for tooling"): the check command is a bash wrapper that launches Node, adding a bash dependency. failed test: the rule's intent is the tooling language, which the wrapper only launches; no failure shown. | 2026-12-19: found. |
| C4 | resolved | spec | 07, web/index.html:21 | The page passes only the primary subtag (`navigator.language.split("-")[0]`) to `pickText`, though the schema's `langCode` allows regional keys like `pt-BR`, so a `pt-BR` entry is never shown to a `pt-BR` browser (issue 07: "Text appears in the browser's language where the data has it"). | 2026-12-19: found. 2026-12-19: auto: fixed — `pickText` now tries the full UI tag, then its primary subtag, then `en`, the original language and the first entry, and the page passes the full `navigator.language`; new seam-2 test for `pt-BR`, `pt-PT` and `de-AT`; `scripts/check` green. |
| C5 | advisory | spec | 07, web/loader.js formatDate | A signed year with a month or day renders as "750-03 BCE" rather than readable text. failed test: the spec and issue name no month or day BCE form and no wrong output is cited. | 2026-12-19: found. |
| C6 | advisory | spec | 07, web/index.html popup lines | With a `de` browser the Danzig popup shows only "Danzig", because `name.de` equals `name_in_work`; this follows the "when it differs" rule and the seed. failed test: no spec line violated and no wrong behaviour. | 2026-12-19: found. |
| C7 | advisory | spec | 07, web/loader.js pickText | Language matching is case-sensitive, so a `pt-br` browser tag would not match a `pt-BR` key. failed test: the spec states no case rule, and browsers normally report `pt-BR`. | 2026-12-19: found. |
| C8 | advisory | spec | 07, web/loader.js pickText | A bare `pt` browser tag does not find a `pt-BR`-only entry, and `zh-Hant-TW` reduces to `zh`, skipping a `zh-Hant` entry. failed test: the spec's fallback order requires neither match. | 2026-12-19: found. |
