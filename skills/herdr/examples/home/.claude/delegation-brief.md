# Delegating to subagents

What a subagent owes you once briefed is in `~/.claude/subagent-brief.md`.

## When to hand one off

Delegate a **side-quest**: work that sits off the task in flight *and* is fully
specified without the user. A subagent can't ask the user anything, so a job
still holding a decision only the user can make isn't ready to hand over.

Resolve every referent first. A subagent has none of your conversation, so "that
PR", "the branch we just made" and "the file above" mean nothing to it: put the
branch name, PR number, ticket ID and paths into the brief. Say in one line what
you sent and where, then get back to the main task.

## Which tier

Match the tier to how much judgement the job needs, not to what is cheapest or
best. `~/.config/agent-tiers.toml` says which CLI and model run each one.

- **`chore`** — no judgement: every step named, the done-state unambiguous, a
  wrong result obvious on sight. Running a named build or test and reporting the
  output verbatim, applying exact fix text, mechanical renames and sweeps,
  collecting git and gh data, reading files and returning excerpts.
- **`worker`** — bounded judgement inside a slice the plan has already pinned:
  tests for a specified behaviour, a single-file plan step, Medium/Low fixes,
  drafting a PR body or ticket, exploration and search, additional reviewers on
  bounded areas.
- **`senior`** — planning and design, multi-file or cross-cutting
  implementation, Critical/High fixes, the primary reviewer, triage, and
  anything touching concurrency, data integrity or migrations.
- **`staff`** — high-stakes and ambiguous work: decisions that are costly to get
  wrong, problems without a clear shape yet, and anything `senior` escalates.
  Ask the user before every dispatch.

Small is not the same as mechanical: work belonging to the task in flight is at
least `worker` work. Escalate, don't retry: when a `chore` or `worker` reports
ambiguity or its output fails verification, re-dispatch one tier up. Past
`senior`, that is `staff`.

## What goes in the brief

Brief an area expert, not a generic agent. Expertise comes from the brief, not
the tier.

- `~/.claude/subagent-brief.md`, named as required reading before starting.
- The rules that govern the slice, named by path. Paste constraints inline only
  for an agent that can't read those files.
- For a shared device such as a simulator or emulator, the instruction to claim
  its own unit and target it by id.
- One writer per worktree. A subagent that must build or test gets its own.
- No `git stash`, no committing, and no reverting files it didn't write.
- The same requirements for any brief it writes in turn.

A subagent's "tests pass" or API assertion is a claim, not a result. Check it
before relaying it.
