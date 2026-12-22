# Scope discipline

Governs what happens when work in flight turns up something outside its scope —
found by you, by a reviewer subagent, or incidentally while reading.

## The gate

- Scope is the ticket, agreed plan or named artefact. Anything outside it is
  recorded and surfaced with a recommendation, never actioned, however small.
- Work the user has put in one ticket stays in one ticket; don't recommend
  splitting it.

## Recommending fold-in or spin-off

The call is the user's. Get the recommendation right and it's usually a one-word
confirmation.

**Fold into the current change** when either holds:

- It blocks the scoped work from being correct, testable, or verifiable.
- It is small *and* lives in code the change already touches.

**Spin off** otherwise, and particularly when the fix reaches into files the
change doesn't touch. Widening the diff costs the reviewer more than the fix
saves, even when the fix itself is a few lines.

The fold-in/spin-off call is the user's. Once they've chosen to **spin off**, file the
ticket without asking a second time — just say what you filed. Fold-in and drop
never produce one.

A subagent can't reach the user. If you're executing a brief, an out-of-scope finding
goes in your result for the agent that briefed you to raise — surfacing it there
is what "surface it" means for you.

## Once decided

Declined, dropped or removed stays that way. Don't re-raise, re-add or reword
back in. If it later blocks, say so once.
