# herdr

Makes an agent delegate through [Herdr](https://herdr.dev/) terminals instead of its own in-process subagents. You can watch each child agent, type to it, and mix CLIs, so Claude Code can hand work to Codex and the other way round.

## Requirements

- [herdr-core](https://herdr.dev/core/), which provides the `hc` command. The older `herdr` terminal multiplexer is a different program and won't work. Check with `hc --skill`, which prints the manual.
- An agent started inside an `hc` terminal, for example with `hc run claude`. `$HC_TERMINAL_ID` is set when you're in one.
- At least one of Claude Code (`claude`), Codex (`codex`), OpenCode (`opencode`) or Antigravity (`agy`), signed in.
- Python 3.11 or later, for `agent-tiers-sync`.
- Git, for worktrees.

## Install

```sh
npx skills add bencmorrison/skills -g --skill herdr
```

## Setup

The commands below assume the skill is at `~/.claude/skills/herdr`. Change the path if yours is elsewhere.

1. Copy the example files into your home folder. This keeps any file you already have and prints its name. Compare those with the example, because the skill relies on what's in them:

   ```sh
   cd ~/.claude/skills/herdr/examples/home && find . -type f -exec sh -c '
     for f; do
       if [ -e "$HOME/$f" ]; then echo "kept your $f"
       else mkdir -p "$HOME/$(dirname "$f")" && cp "$f" "$HOME/$f"
       fi
     done' sh {} +
   ```

2. Edit `~/.config/agent-tiers.toml`. Remove the CLIs you don't have, and set the models you want. Every tier needs at least one option, and `staff` only comes with Claude, so give it another if you don't use Claude Code.

3. Generate the Herdr templates. Run this again whenever you change that file. It deletes templates it made earlier that the config no longer lists, and stops rather than overwrite one you wrote:

   ```sh
   python3 ~/.claude/skills/herdr/scripts/agent-tiers-sync
   ```

4. Run `hc templates` and check that your tiers are listed, such as `senior-claude`.

## What it does

- **Outside Herdr:** before an agent first delegates in a session, it asks whether to use native subagents or have you restart inside Herdr. With a global install, that applies to every session. Scripted runs with nobody to ask use native subagents.
- **Git:** a child that edits files gets its own branch and worktree, in `.worktrees/<project>/<branch>` beside your project. The agent brings the child's changes into your working tree, then removes that worktree and branch. If a child needs your uncommitted changes, the agent asks before committing them.
- **Prompts:** folder-trust and permission prompts in child terminals are left for you to answer.

## Codex and worktrees

Codex's `workspace-write` sandbox only lets a child edit inside the folder it was launched in, and worktrees sit outside that. Allow the worktrees folder with `args`, using a full path and one `--add-dir` for each folder you keep projects in:

```toml
{ cli = "codex", args = "--add-dir /home/you/code/.worktrees" }
```

Git commands that write, such as `git add` and `git commit`, are still blocked by the sandbox and need approval. The other CLIs may also ask before editing outside the launch folder.

## The files

| File | What it's for |
| --- | --- |
| `~/.config/agent-tiers.toml` | Which CLI and model run each tier |
| `~/.config/herdr-core/templates/<tier>-<name>.md` | Launch templates, generated from the file above |
| `~/.claude/delegation-brief.md` | When to delegate, which tier to pick, and what goes in a brief |
| `~/.claude/subagent-brief.md` | What a child agent must do and report |
| `~/.claude/agents/{chore,worker,senior,staff}.md` | The role each tier plays; Claude Code also loads these as native subagents, on the model set in each file |
| `~/.claude/rules/shared/{scope,comments,verification}.md` | Rules that briefs name as required reading |

The examples are my own preferences with the personal parts removed. Edit them to suit you, but keep the paths and tier names, because the skill refers to them. Claude Code loads everything in `~/.claude/rules/`, so those three rules will apply to your normal sessions too.

## Extra launch flags

`args` adds flags to an option's launch command:

```toml
{ cli = "codex", args = "--search --approve-for-me" }
```

`--search` turns on live web search. `--approve-for-me` sends Codex's approval requests to automatic review instead of to you, so it's off unless you add it.

## Using shale

If [shale](https://github.com/bencmorrison/shale) manages `~/.config/agent-tiers.toml`, `agent-tiers-sync` writes the templates into the same layer and runs `shale apply`. Pass `--config` or `--out` to skip that.
