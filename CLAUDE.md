# CLAUDE.md

Conventions for this repository. Update it when Claude gets something wrong,
so the same correction is not needed twice.

## What this repository is

A set of independent RevOps experiments, each a top-level directory, plus the
portfolio site that lists them. There is no shared build, no monorepo tooling
and no root `package.json`. Each project installs and tests itself.

| Directory | What it is |
|---|---|
| `deal-inspection/` | Whether a pipeline is genuine buying intent, from CRM evidence |
| `forecast-variance-explainer/` | What moved the forecast week on week, deal by deal |
| `revops-forecasting-tool/` | Pipeline forecasting, embedded in HubSpot as a CRM card |
| `portfolio/` | The static site at chaimohan.xyz, deployed from `main` by Vercel |

## Before you commit

Run the tests for every project you touched. There is no root test command:

```sh
cd <project>/backend && npm test
```

| Project | Runner |
|---|---|
| `deal-inspection/backend` | `node --test` |
| `forecast-variance-explainer/backend` | `node --test` |
| `revops-forecasting-tool/backend` | `jest`, pinned to `TZ=UTC` |

CI runs all three on every pull request via `.github/workflows/tests.yml`.

## Code conventions

- **CommonJS, not ESM.** `require`/`module.exports` throughout the backends.
  The one exception is `portfolio/scripts/sync-projects.mjs`.
- **No TypeScript.** Plain JavaScript with JSDoc where a shape is worth
  documenting, as in `deal-inspection/backend/src/adapters/schema.js`.
- **Node 18+**, Node 20 in CI. `fetch` is built in; do not add `node-fetch`.
- **Few dependencies.** Two of the three backends have no test dependency at
  all. Prefer the standard library over a package.
- **Comments explain why, not what.** A comment restating the code is noise; a
  comment naming the reason for a threshold or a guard earns its place.

## Things that are easy to get wrong here

**Never add a project to the CI matrix before it has tests.** Both `jest` and
`node --test` exit non-zero on "no tests found", so the check goes red on the
first run. This is exactly how `revops-forecasting-tool` sat excluded.

**`npm ci` needs a lockfile.** A project without `package-lock.json` cannot be
added to CI. Commit the lockfile.

**Date bucketing in `revops-forecasting-tool` is local-time.** It uses
`getMonth`/`getFullYear`, so a deal closing at UTC midnight on 1 January lands
in the previous quarter west of Greenwich. The test script pins `TZ=UTC`;
the underlying arithmetic is still unfixed.

**`revops-forecasting-tool/backend/src/index.js` calls `app.listen()` at
require time.** Importing it in a test opens a real socket for the whole run.
Mount the router on a bare express app instead, as the route tests do.

**The portfolio page is generated from a literal array.** `PROJECTS` in
`portfolio/index.html` is parsed by `portfolio/scripts/sync-projects.mjs` with
a regex, and verified by the weekly workflow. Keep the formatting it writes:
one card per two lines, single quotes. A card needs `name`, `dir`, `cat` and
`desc`, and `cat` must be a key in `CATEGORIES` or the weekly run fails.

**A new top-level directory joins the site automatically.** The Monday
workflow cards any directory not in the script's `SKIP` set, guessing name,
description and category. Add scratch directories to `SKIP`.

## Git

- Work on `claude/<topic>` branches. Never commit to `main`.
- **Do not open a pull request unless asked.** Push the branch and say so.
- One concern per pull request. If a fix and a refactor are both needed, that
  is two branches.
- Commit messages say what changed and why, in prose. If the change moves
  numbers a person reports to someone else, say so in the message.

## Writing tests

- Name the behaviour, not the function: `a rejected fetch is not cached, so
  the next call retries`, not `test withCache error`.
- A test that locks in a known defect is named for the defect and says in a
  comment that it documents rather than endorses it. Fixing the defect is a
  separate change, because it moves reported numbers.
- No network in tests. Inject `fetchImpl` or mock the client module.
- Prefer one assertion that would catch a real regression over five that
  restate the implementation.

## Reporting work

State what was verified and how. "Tests pass" means they were run, with the
output to show it. If a step was skipped, say which and why. A green check
that only proves a preview deployed is not evidence the code works.
