---
description: "Run every check this repo has, and say what each one proves"
---

Verify the repository. Adapted from 0xquinto/bcherny-claude, rewritten for
what actually exists here — there is no typecheck, no build and no lint.

1. **Tests, per project.** There is no root test command:

   ```sh
   cd deal-inspection/backend && npm test
   cd forecast-variance-explainer/backend && npm test
   cd revops-forecasting-tool/backend && npm test
   ```

   Install first where `node_modules` is absent. Report pass counts, not a
   summary word.

2. **Workflows parse.**

   ```sh
   python3 -c "import yaml,glob;[yaml.safe_load(open(f)) for f in glob.glob('.github/workflows/*.yml')]"
   ```

3. **The portfolio page still renders.** Its `PROJECTS` array is parsed by a
   regex and checked by the weekly workflow, so a formatting change can break
   the Monday run without breaking the page:

   ```sh
   node portfolio/scripts/sync-projects.mjs check
   ```

   If the page itself changed, open it in headless Chromium and look at it.
   Do not assume CSS is right because it parsed.

4. **Nothing secret is staged.** `git diff --cached` for tokens, keys and
   `.env` files.

Report each check as passed, failed with its output, or not run with the
reason. "Everything looks good" without the numbers behind it is not a report.
