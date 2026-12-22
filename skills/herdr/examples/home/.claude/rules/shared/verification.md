# Verification

- Verify before reporting done by running the real check: build, tests with an
  explicit `N passed`, or parse checks. Zero tests run is not a pass. If it
  can't run here, say so.
- Review the diff for code quality and functional behaviour before committing —
  advise-only. Reviewers work `git diff HEAD` and inspect untracked additions;
  commit only once that check has run, unless the work is genuinely at risk of
  being lost.
