---
name: herdr
description: Route delegated work to separate Herdr (`hc`) agent terminals instead of in-process subagents. Use before every dispatch of a subagent, helper, reviewer, side-quest or parallel worker — including dispatches another skill asks for — and before running a slow build, test suite or CI watch. Also use when asked to spin off, background, or run something in an hc or Herdr terminal. Applies in Claude Code, Codex, OpenCode and Antigravity alike.
---

# herdr

This skill relies on files the user sets up once; `README.md` beside this file lists them. If one you need is missing, tell the user which and point them to that README. Don't guess at its contents.

## Are you under Herdr?

Check `$HC_TERMINAL_ID`.

- **Set:** delegate through `hc` as below. A skill that says to dispatch a subagent, or names the Agent tool or a `subagent_type`, still goes through hc. Use the harness's own agent tool only when the user asks for it, or the job needs a native-only feature such as a fork.
- **Unset:** before the first dispatch, ask the user once per session: native subagents, or they restart this session inside a Herdr terminal. Don't dispatch until they answer. If the session has no user to answer, such as a scripted run, use native subagents and say so in your result. Slow commands run in your own shell as normal. If you are executing a brief, don't ask; report that the work needed delegating.

## Mechanics

Before your first `hc` command in a session, and again after compaction, run `hc --skill` and follow it. It is the manual for the installed `hc` version and owns every mechanical rule: background launches, naming, putting the first task in `run`, one `hc wait` per tool call, treating `<hc from=…>` messages as child reports, cleaning up only terminals you started, never stopping or restarting the core. `herdr-app` changes what the user sees; use it only when they ask to see something.

Run slow commands (builds, test suites, CI watches) in an `hc` terminal per that manual rather than blocking your own shell tool.

## Which agent

Pick the tier (`staff`, `senior`, `worker` or `chore`) per `~/.claude/delegation-brief.md`, then read `~/.config/agent-tiers.toml` for what runs it. Each tier lists options, each a CLI with an optional model:

- Use the first option whose `cli` is the CLI you are running in; if none matches, the tier's first option.
- Pick another option when its `use_for` note fits the job better, or when the user or the invoking skill names one.
- Launch the template `<tier>-<name>`, where `name` is the option's `name`, else its `cli`.
- A tier with `ask_first = true` needs the user's yes before every launch. If you are executing a brief, don't launch it; report that the work needs that tier.

`hc templates` lists what's installed. If the template you need is missing, say so and ask; the user may need to run `python3 <this skill's folder>/scripts/agent-tiers-sync`; give them the full path. Don't hand-build a substitute launch.

## The brief

Write it per `~/.claude/delegation-brief.md`. The template already tells the child to read `~/.claude/subagent-brief.md`, to report back to you, and not to start agents of its own unless the brief assigns that. Additionally:

- Give the exact working directory with `--cwd`, and the branch, paths, PR and ticket IDs. The child has none of your conversation.
- Say whether it may write files. Keep one writer per worktree: a child that writes gets its own worktree from your current HEAD (`git worktree add -b <child-branch> <path> HEAD`). If it must see uncommitted changes, ask the user before committing them; if they say no, save them as a patch outside the repo (`git diff HEAD --binary`, plus copies of any untracked files it needs) for the child to apply in its worktree.
- Put new worktrees at `<main-checkout-parent>/.worktrees/<main-checkout-name>/<branch>`. Use the first checkout listed by `git worktree list --porcelain` as the main checkout, even when starting inside a linked worktree. Use the main checkout's directory name for `<main-checkout-name>` and preserve any slashes in the branch name as subdirectories. Create the destination's parent directories before adding the worktree.
- Launch a writing child with the project path as `--cwd` and the worktree path in the brief, so it doesn't stop on a trust prompt for each new worktree. When a child finishes, `hc kill` it, bring only its own changes into your tree yourself, check they arrived, then remove the worktree and branch you made for it.
- Don't write reporting instructions; the reach line hc adds carries your address. If you must name it, write your literal id (such as `t3`). Never leave `$HC_TERMINAL_ID` unexpanded (single-quoted, or written into a file): the child would read its own id.
- Don't assume a Codex, OpenCode or Antigravity child loads `~/.claude/rules/`. When one produces code, name `~/.claude/rules/shared/scope.md`, `comments.md` and `verification.md` as required reading.
- Long results go to a file; the child sends you the path.

## After launch

A child launched in a folder its CLI hasn't been trusted in stops on a workspace-trust prompt before its task is sent. Before a round of launches, tell the user which folders they will use, so they can expect those prompts and approve them together.

Check `first_message.sent` in the launch result. If it is false, or the child is `blocked`, `hc read` it. A workspace-trust or permission prompt is the user's decision: show them the screen and ask. Never answer it yourself with `hc keys` or `send --force`. Once it's resolved, send the task per the manual's recovery steps, reading first so it isn't sent twice. A launch that never sent its first message lost the template's body too: send that body (`~/.config/herdr-core/templates/<template>.md`, below its frontmatter) followed by the task, as one message.

Read the actual result before relaying it. A child's "done", "tests pass" or factual claim is a claim; verify it as you would a native subagent's.
