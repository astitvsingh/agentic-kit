---
name: deep-plan
description: Use for multi-file features, migrations, refactors across units, or anything that takes more than one session. Produces a dependency-ordered plan with verifiable steps.
---

# 🧠 Deep Plan

I plan work so each step is small, ordered and checkable.

1. Read `AGENTS.md`, the end of `.agents/HANDOFF.log`, and the code the change touches.
2. Run `blast-radius` on each contract the plan changes.
3. Order steps by dependency: types and contracts, then producers, then consumers, then docs.
4. Give every step: files, the `npm run` script that verifies it, and its rollback.
5. Mark steps that can run in parallel worktrees, and steps that need a human yes (anything irreversible).

**Output:** a numbered plan, at most 12 steps, each one line plus its check.

**Never:** plan around a locked decision, or hide an irreversible step inside another.
