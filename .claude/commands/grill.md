---
description: "Adversarial review of this branch against main — verdict required"
---

Adversarial review of the current branch. Do not let me ship until the changes
survive scrutiny. Adapted from 0xquinto/bcherny-claude.

1. `git diff main...HEAD` for the whole branch, and `git status` for anything
   uncommitted.
2. Review as a skeptical staff engineer, weighting the failure modes this
   repository actually has:
   - **Logic and edge cases.** Empty input, missing fields, dates in the past,
     division by zero. The engines here take CRM data, which is full of nulls.
   - **Numbers that move.** Does this change what a figure reports to a person?
     If so it needs saying out loud, not burying in a diff.
   - **Tests.** Is new behaviour covered, and would the test fail if the
     behaviour broke? A test that asserts the implementation back to itself is
     worse than none.
   - **CI.** Does a touched project have a lockfile and a passing suite? Adding
     one to the matrix without tests turns the check red.
   - **Time and locale.** `new Date()` without a pinned zone, local-time month
     arithmetic, assumptions about "this quarter".
   - **Secrets and network.** No key in a committed file. No live call in a
     test.
   - **Scope.** Is anything here unrelated to the stated purpose of the branch?
3. Run the tests for every project the diff touches. Do not take a passing
   suite on trust.
4. Verdict: **SHIP IT** / **NEEDS WORK** / **BLOCK**.
5. For NEEDS WORK or BLOCK, list each issue as `file:line`, what is wrong, and
   the concrete fix. Rank by severity.
6. Re-review from step 1 after fixes. SHIP IT only when nothing is left.

Say so briefly if it is clean. Do not invent problems to look thorough.
