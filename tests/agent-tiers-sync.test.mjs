import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const script = resolve(dirname(fileURLToPath(import.meta.url)), "../skills/herdr/scripts/agent-tiers-sync");

function sync(t, toml, setup) {
  const dir = mkdtempSync(join(tmpdir(), "agent-tiers-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const config = join(dir, "tiers.toml");
  const out = join(dir, "templates");
  mkdirSync(out);
  writeFileSync(config, toml);
  setup?.(out);
  const run = spawnSync(script, ["--config", config, "--out", out], { encoding: "utf8" });
  return { run, out };
}

const commandOf = (out, name) => readFileSync(join(out, name), "utf8").match(/^command: (.*)$/m)[1];

test("each cli gets its command, with and without a model", (t) => {
  const { run, out } = sync(t, `
[senior]
summary = "Senior."
options = [
  { cli = "claude", model = "opus" },
  { cli = "codex", model = "gpt-x" },
  { cli = "opencode" },
  { cli = "antigravity", model = "gem" },
  { cli = "claude", name = "claude-plain" },
]`);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(commandOf(out, "senior-claude.md"), "claude --agent senior --model opus");
  assert.equal(commandOf(out, "senior-codex.md"), "codex --no-daemon -m gpt-x");
  assert.equal(commandOf(out, "senior-opencode.md"), "opencode");
  assert.equal(commandOf(out, "senior-antigravity.md"), "agy --model gem");
  assert.equal(commandOf(out, "senior-claude-plain.md"), "claude --agent senior");
  assert.match(readFileSync(join(out, "senior-codex.md"), "utf8"), /~\/\.claude\/agents\/senior\.md/);
});

test("without a model, the description says where the model comes from", (t) => {
  const { run, out } = sync(t, `
[senior]
options = [{ cli = "claude" }, { cli = "codex" }]`);
  assert.equal(run.status, 0, run.stderr);
  assert.match(readFileSync(join(out, "senior-claude.md"), "utf8"), /on the model set in ~\/\.claude\/agents\/senior\.md/);
  assert.match(readFileSync(join(out, "senior-codex.md"), "utf8"), /on its configured default model/);
});

test("ask_first and use_for reach the description", (t) => {
  const { run, out } = sync(t, `
[staff]
summary = "Staff."
ask_first = true
options = [{ cli = "claude", model = "fable", use_for = "the hard ones" }]`);
  assert.equal(run.status, 0, run.stderr);
  const text = readFileSync(join(out, "staff-claude.md"), "utf8");
  assert.match(text, /Pick this option for: the hard ones/);
  assert.match(text, /Ask the user before each launch\./);
});

test("stale generated templates go, hand-written ones stay", (t) => {
  const { run, out } = sync(t, `
[chore]
options = [{ cli = "claude" }]`, (dir) => {
    writeFileSync(join(dir, "chore-old.md"), "---\nname: chore-old\ngenerated: agent-tiers-sync\n---\n");
    writeFileSync(join(dir, "mine.md"), "---\nname: mine\ncommand: x\n---\n");
  });
  assert.equal(run.status, 0, run.stderr);
  assert.ok(!existsSync(join(out, "chore-old.md")));
  assert.ok(existsSync(join(out, "mine.md")));
  assert.ok(existsSync(join(out, "chore-claude.md")));
});

test("a model on opencode is refused", (t) => {
  const { run } = sync(t, `
[worker]
options = [{ cli = "opencode", model = "x" }]`);
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /opencode has no model flag/);
});

test("an unknown cli is refused", (t) => {
  const { run } = sync(t, `
[worker]
options = [{ cli = "cursor" }]`);
  assert.notEqual(run.status, 0);
  assert.match(run.stderr, /unknown cli 'cursor'/);
});

test("args are added after the model", (t) => {
  const { run, out } = sync(t, `
[senior]
options = [{ cli = "codex", model = "gpt-x", args = "--search --approve-for-me" }]`);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(commandOf(out, "senior-codex.md"), "codex --no-daemon -m gpt-x --search --approve-for-me");
});

test("args that aren't a one-line string are refused", (t) => {
  for (const args of ['["--search"]', '"a\\nb"']) {
    const { run } = sync(t, `
[senior]
options = [{ cli = "codex", args = ${args} }]`);
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /must be a one-line string/);
  }
});

function homeWithConfig(t, prefix) {
  const dir = mkdtempSync(join(tmpdir(), "agent-tiers-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, prefix, ".config"), { recursive: true });
  mkdirSync(join(dir, "bin"));
  writeFileSync(join(dir, prefix, ".config/agent-tiers.toml"), '[chore]\noptions = [{ cli = "claude" }]\n');
  return dir;
}

function runIn(home) {
  const python = spawnSync("python3", ["-c", "import sys; print(sys.executable)"], { encoding: "utf8" }).stdout.trim();
  return spawnSync(python, [script], { encoding: "utf8", env: { HOME: home, PATH: join(home, "bin") } });
}

function fakeShale(home, whichOutput) {
  const path = join(home, "bin/shale");
  writeFileSync(path, `#!/bin/sh\nif [ "$1" = which ]; then echo "${whichOutput}"; else echo "$1" > "$HOME/shale-ran"; fi\n`);
  chmodSync(path, 0o755);
}

test("without shale, the home folder is used", (t) => {
  const home = homeWithConfig(t, ".");
  const run = runIn(home);
  assert.equal(run.status, 0, run.stderr);
  assert.ok(existsSync(join(home, ".config/herdr-core/templates/chore-claude.md")));
});

test("with shale providing the config, its layer is used and applied", (t) => {
  const home = homeWithConfig(t, "layer");
  fakeShale(home, `winner agents ${join(home, "layer/.config/agent-tiers.toml")}`);
  const run = runIn(home);
  assert.equal(run.status, 0, run.stderr);
  assert.ok(existsSync(join(home, "layer/.config/herdr-core/templates/chore-claude.md")));
  assert.equal(readFileSync(join(home, "shale-ran"), "utf8").trim(), "apply");
});

test("with shale not providing the config, the home folder is used", (t) => {
  const home = homeWithConfig(t, ".");
  fakeShale(home, "no layer provides it");
  const run = runIn(home);
  assert.equal(run.status, 0, run.stderr);
  assert.ok(existsSync(join(home, ".config/herdr-core/templates/chore-claude.md")));
  assert.ok(!existsSync(join(home, "shale-ran")));
});
