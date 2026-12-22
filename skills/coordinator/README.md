# coordinator

Turns an agent into a coordinator. It splits work into tasks, sends each one to its own agent terminal, has another agent review the result, and reports back to you. It can work across several projects at once, and never edits your code itself.

## Requirements

- The [`herdr` skill](../herdr/README.md), with its setup finished. This skill uses the same tiers, templates, briefs and rules.
- An agent already running inside a Herdr terminal. Without one, the skill stops.
- Projects with an `origin` remote you can push to.
- The [GitHub CLI](https://cli.github.com/) (`gh`), signed in, if you want child agents to open pull requests on GitHub.

## Install

```sh
npx skills add bencmorrison/skills -g --skill herdr --skill coordinator
```

## Using it

Ask for it directly, such as "be the coordinator for this". It won't start on its own.

1. It asks how many agents may run at once. The default is 4 and the minimum is 2.
2. It shows you how it would split the work, and waits for your go.
3. Each task runs in its own worktree on a new branch from `origin`.
4. A separate agent reviews each change. Once it passes, the agent that wrote it **commits and pushes**, and opens a pull request if that project's rules call for one.

Your go in step 2 covers those commits, pushes and pull requests. You aren't asked again for each one.

If you use an issue tracker the agent can reach, it may also mark tickets as blocked by each other after your go, and file tickets for extra work you choose to split off.

It accepts folder-trust prompts for the projects it launches agents in. Every other permission prompt comes to you. Codex children need approval for each commit; see [Codex and worktrees](../herdr/README.md#codex-and-worktrees).

## Files it writes

It tracks tasks in `~/.local/state/hc-coordinator/`, or under `$XDG_STATE_HOME` if you set it. That lets it pick up where it left off after its context is compacted. Worktrees go in `.worktrees/` beside each project. It lists the ones still on disk when it finishes, and leaves removing them to you.
