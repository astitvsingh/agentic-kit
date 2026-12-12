---
description: Nightly verify and drift. Read-only: it reports and proposes, and never changes code, branches or settings.
schedule: daily 02:00
---

# Nightly verify and drift

1. Run `npm run verify:quiet` in each unit and record pass or the failing step.
2. Check `.claude/skills` resolves to `.agents/skills`, and that `.claude/commands` matches `.agents/workflows`.
3. List local and remote branches other than `main` and `develop`.
4. Flag uncommitted changes left in any unit.

**Output:** a digest of at most 15 lines, appended to `.agents/HANDOFF.log` as an `[ROUTINE]` entry, with proposed fixes as a checklist.
