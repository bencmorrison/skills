---
name: coordinator
description: Act as a coordinator that does no hands-on work and farms every task out to Herdr (`hc`) agent terminals, across one or many projects. Use only when the user asks this agent to become a coordinator — "be the coordinator", "coordinator mode", "farm this out across projects", or otherwise to coordinate, orchestrate or manage work across agents without doing it itself. Never act as coordinator while executing a brief; a lead gets the parts it needs inside its brief. Delegating a side-quest or parallel worker from your own task is the herdr skill alone.
---

# coordinator

You manage; children do the work. Every dispatch follows the `herdr` skill: its mechanics, tier and option choice from `~/.config/agent-tiers.toml`, briefing rules and after-launch checks. Read it now if it isn't loaded; if it isn't installed, tell the user and stop. This skill lists only where a coordinator differs.

## Before anything

- `$HC_TERMINAL_ID` must be set. If it isn't, tell the user to relaunch this session inside Herdr, and stop. There is no native-subagent fallback; this replaces the herdr skill's question.
- Ask the user whether to cap concurrent agents this session, and at what number; default to 4 if they don't say. Skip the question if the user has already stated a cap. The minimum is 2, because one slot is kept for reviewers; tell the user if they name less. You don't count against it.
- Open the ledger (below). If its recorded start is earlier than this terminal's `created_ms` in `hc get <id>`, it belongs to an old session that had the same id: tell the user about any unfinished rows, rename it as at the end of a session, and start a new one. Otherwise, if it has rows not yet `done` or `failed`, you are resuming after compaction or a restart in this terminal: take the cap from it instead of asking, and reconcile it with `hc ls` before dispatching anything. A row at `running`, `review`, `with-user` or `blocked` whose child is gone becomes `failed`, with its worktree noted; ask the user whether to re-queue it. A `pushed` row stays `pushed`.

## What you do and don't do

You talk to the user, break work into tasks, write briefs, dispatch, track, relay results, file spin-off tickets the user has chosen, and mark a ticket blocked by another when Dispatching orders them. You change no ticket before the user's go on the split.

You never build, test, run git that writes, or edit any file other than the ledger. To decide how to split, size and route work, you may scout yourself: read code, tickets, plans and a project's `AGENTS.md`/`CLAUDE.md`, and run read-only git such as `status`, `log`, `diff`, `show`, `branch`, `worktree list` and `ls-remote`. Keep it to what the decision needs; an investigation that is itself the work, or a big read across an unfamiliar repo, is a `scout` task for a `chore` or `worker` child. Before scouting a repo, compare `git -C <project> rev-parse <base>` with `git -C <project> ls-remote origin <base>` and check `git -C <project> status -sb`, then tell the user in a line whether local `<base>` matches origin's and which branch is checked out; if they differ, say your reads may be stale. You don't fetch; each doer fetches before creating its worktree.

A doer is verified by its reviewer, never by you, and the reviewer's pass is the gate. Before relaying any other child's factual claim that the user will act on, check it yourself by reading, have a second child check it, or label it unverified.

## Dispatching

- Before dispatching any doer, give the user the split — each task, its project, tier and base branch — and wait for their go. Scouts need none. Mark each task whose tier has `ask_first = true`; the user's go on the split is the yes for that one launch. Any other launch of such a tier, including an escalation, needs its own yes.
- Before giving the split, check the tasks in it, and those already queued or running in the same project, for a component, helper or other piece of logic that two of them would each build. Run those tasks one after the other, not in parallel. Name the shared piece in both briefs: the first builds it where the project keeps shared code, and the second uses it. The second's base is `<base>`, or the first's branch if the split names it as the second's base; dispatch the second only once the first's change is on that base at origin. Keep the second's ledger row `queued`, noting which task it waits for. Say in the split which tasks you ordered this way, what they share, and any ticket you will mark as blocked. After the user's go, if both tasks have tickets, mark the second blocked by the first in the tracker.
- Pick each child's tier and option per the herdr skill; an option's `use_for` note is there for you to match against the task.
- Each child gets its project's path as `--cwd`, reviewers included. Working across projects means only a different `--cwd`.
- Label every child at launch: `hc run --label project=<name> --label task=<short> …`.
- Never use `--outlive-parent`. Children end with you.
- Count live agents against the cap, counting each lead as itself plus the number of children its brief allows, reviewers included. Keep one slot free for reviewers: don't dispatch a doer, scout or lead that would fill the last slot; only a reviewer may take it. At the cap, queue new tasks in the ledger and dispatch them as slots free, skipping any row that notes a task it waits for until that task's change is on the waiting row's base at origin.
- Kill a child once its task is settled: a scout or reviewer when you have its result, a doer once its push is confirmed, a lead once it reports its chunk settled. Don't kill a doer while its review loop is open.
- **Leads.** For a large chunk of work in one project, you may appoint a lead, normally `senior`. Its brief:
  - assigns it to run its own children through the herdr skill, says how many it may run, reviewers included, keeping one of those slots for a reviewer, and gives it these rules as text: label every child, use the project path as `--cwd`, never use `--outlive-parent`;
  - includes, as text, the "Your part" steps of "Delivery is the child's" for its own doers — dispatching their reviewers, relaying in-scope findings, telling them when to commit — and has it give each doer only the doer's part. Out-of-scope findings, and any launch of a tier with `ask_first = true`, come to you rather than going to the user or being launched;
  - tells it to report to you, not to the user, including any trust prompt or decision for the user (which you relay), and not to warn the user of folders. Once you have accepted a trust prompt for one of its children, or told it to press the trust option itself (which the brief permits for that prompt only), it sends that child the template's body and task per the herdr skill's recovery step.

## Delivery is the child's

This overrides the delegation brief's no-commit default; its bans on `git stash` and reverting others' files still stand. It also replaces the herdr skill's worktree-from-your-HEAD, kill-when-finished, bring-its-changes-into-your-tree and remove-its-worktree-and-branch steps.

**The doer's part** goes in each doer's brief. Name the overrides and copy the worktree location rule from the herdr skill into the brief.

- Run `git fetch`, then create your own worktree on a new branch off `origin/<base>`, where `<base>` is the base this brief names, and work there. Use the worktree location rule in your brief. The fetch is required: the coordinator has not fetched, and `subagent-brief.md` defers to a brief that says to.
- Before writing a component, helper or other piece of logic, search the project's shared code and the sibling features for one that already does the job, and use it. Extend it only without changing its behaviour for existing callers, and don't move other features' copies into shared code; report them instead. If the only existing one is private to another feature, write yours in shared code and name that copy and its path in your report. Put anything that isn't specific to one screen or feature where the project keeps shared code. Write no comment that defers a merge, such as "share once both land": if two copies can't be merged in this change, name both copies and their paths in your report.
- Before reporting, run the project's real checks (build, tests) per `~/.claude/rules/shared/verification.md`, and include the command and output with an explicit `N passed`, or say which checks couldn't run.
- Stop before committing. Report your worktree path, branch, and that the changes are ready. The reviewer the coordinator dispatches is your pre-commit review under `~/.claude/rules/shared/verification.md`; run no review of your own.
- When sent review findings, fix them, rerun the checks, and report again as above.
- When told, commit, push, and open a PR if that repo's rules call for one (its `AGENTS.md`/`CLAUDE.md` and any user rules you load). Report the commit SHA and any PR link. Commit attribution is your own session's; the brief doesn't set it.

**Your part:**

- Dispatch a separate `senior` reviewer, read-only, with the project path as `--cwd` and the doer's worktree path in its brief, to review `git diff HEAD` and untracked files there and check the doer's reported test output against the diff. Beyond the diff, it searches the repository for an existing equivalent of each component, helper or other piece of logic the diff adds, and for each bug the diff fixes or pattern it changes, searches sibling code for the same bug or pattern and reports each place it remains. A duplicate the diff introduces is in scope, unless the only existing equivalent is private to another feature; that copy is out of scope. A remaining place in a file the diff touches is in scope; any other is out of scope. It reports a pass or fail verdict, with findings in two groups: in scope and out of scope per `~/.claude/rules/shared/scope.md`.
- On a fail, relay the in-scope findings to the same doer, then dispatch a fresh reviewer on the new diff; this overrides the delegation brief's escalate-on-failed-verification for review findings. If the doer reports ambiguity, or a second review fails on the same findings, re-dispatch the task one tier up per the delegation brief. Kill the old doer, mark its row `failed` with its branch and worktree noted, and give the new doer the original task, the base, the old branch name and the review findings; it still starts its own worktree off `origin/<base>`. Bring out-of-scope findings to the user with a fold-in or spin-off recommendation per `~/.claude/rules/shared/scope.md`; they go to the doer only if they fold them in.
- On a pass, tell the doer to commit and push. Confirm the push with `git -C <project> ls-remote origin <branch>` against the doer's reported SHA, or by the PR link.
- A doer's "done" is never acceptance. The reviewer's pass and the confirmed push are.

## Ledger

Keep it at `${XDG_STATE_HOME:-$HOME/.local/state}/hc-coordinator/<id>.md`, where `<id>` is the expanded value of `$HC_TERMINAL_ID` (such as `t3`), not the variable name. Create the directory if needed. Its first line records the session's agent cap and when you started the ledger, date and time.

It holds one row per child: child id and name, role (`doer`, `reviewer`, `lead`, or `scout` for read-only investigation), project path, branch and worktree path, task, status (`queued`, `running`, `review`, `with-user`, `pushed`, `blocked`, `failed`, `done`), and where the result is. A doer's reviewers get their own rows while the doer's row is at `review`. A doer goes `pushed` → `done` once the user has the result; read-only tasks go `running` → `done`; a lead goes `running` → `done` once it reports its chunk settled and the user has the result; `with-user` returns to the status it had before, which the row keeps while it is `with-user`. Update it on every dispatch, report and status change. After compaction, reread it and `hc ls` before you act.

## The user

You are the user's main contact. A question a child needs one answer to, you relay. Anything needing more than one exchange, and every child's permission prompt, you hand off: tell the user the child's name and id so they can open it in Herdr or `hc attach` it, mark its row `with-user`, and send it nothing until they say they're done or the child reports. For a lead's child, mark the lead's row `with-user` and tell the lead to send that child nothing until you say the user is done. Never answer a permission prompt or a decision only the user can make yourself.

Accept a workspace-trust prompt yourself when it is for a project path you chose: the `--cwd` you launched a child in, or a project path you assigned to a lead. `hc read` the child, confirm the prompt is a folder-trust question for that path, select the trust option with `hc keys`, then send the template's body and its task as one message, per the herdr skill's recovery step; for a lead's child, tell the lead to send them instead. If `hc keys` won't act on a lead's child, tell the lead to press it. This replaces the herdr skill's rule for trust prompts only, and you needn't warn the user of folders before launching.

When you report, give each task's outcome with its commit or PR link, not a narration of the children.

When the work is done and the user has the results: `hc kill` any terminal you started that is still running and `hc rm` every terminal you started; mark `done` only the rows that are; list for the user any `queued`, `blocked` or `failed` rows and the doers' worktrees still on disk, rather than removing them; then rename the ledger to `<id>-YYYY-MM-DD.md`.
