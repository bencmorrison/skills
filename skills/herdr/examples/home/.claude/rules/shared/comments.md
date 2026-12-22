---
paths:
  - "**/*.{swift,m,mm,h,c,cc,cpp,hpp,java,kt,kts,js,jsx,ts,tsx,py,rb,go,rs,sh,bash,zsh}"
---

# Comments in code

*Why this over that* goes in the commit message. This covers what's left worth
writing into the file.

## The test

A comment earns its place only if deleting it causes a nameable mistake.
Restating code, describing behaviour, headers, rejected alternatives and
decoration don't qualify. Comment lines approaching code lines is too many
regardless.

## What earns one

- **Invariants that fail silently with no local evidence** — ordering
  requirements, a lock that must be held, an assumption another subsystem
  relies on. The next reader breaks these without ever seeing them, and the
  commit message is not in front of them.
- **Workarounds**, with a reference — ticket or issue URL — so the next
  person can tell when it is safe to remove.
- **Non-obvious choices where the obvious implementation is wrong.** Say what
  breaks, not how the code works.
- **Public API documentation**, in the language's doc format, where the project
  already does it.

## Defaults

- Default to no comments on a change, beyond what earns one above. Flagged
  comments are deleted, not reworded. A deliberately empty block, such as a
  `catch`, keeps a one-line note.
- Behavioural documentation lives on the interface, not the implementation.
- A reviewer-prompted explanation goes in the PR-thread reply, never an in-code
  comment. Design-choice rationale doesn't belong in code either.
- Before finishing, list the comments you added and judge each one.

## Density

A better name beats a comment every time. If a block needs a paragraph to be
understandable, the fix is almost always to extract and name it, not to explain
it.

## Tests

Test code is governed unchanged. A test whose purpose is not obvious should be
renamed, not commented.
