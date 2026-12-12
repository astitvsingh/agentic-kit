---
trigger: always_on
description: Script-first, small diffs, verified changes. Applies to every task in this workspace.
---

# 📏 Core Standards

1. Read `AGENTS.md` first, and the end of `.agents/HANDOFF.log` before multi-step work.
2. Run commands only through `npm run <script>` or `./.devenv` scripts. When none exists, add a script first.
3. Never run raw `npx`, `npm ci`, `npm publish`, `git tag`, `git push --force`, `pnpm`, `yarn` or `bun`.
4. Keep diffs atomic: one concern per change, no drive-by formatting.
5. One principal type per source file (`npm run layout:check`).
6. Every new source or script file starts with the Apache-2.0 header:
   `Copyright 2026 <Author>.` and `SPDX-License-Identifier: Apache-2.0`.
7. Run `npm run verify:quiet` (or `npm run check`) before saying done.
8. Ask before anything irreversible: deploys, deletes, releases, force pushes, spending money.
9. Never print, log or commit secrets.
10. Before ending, append a 3–5 line `[ANTIGRAVITY]` or `[CLAUDE]` entry to `.agents/HANDOFF.log`.
