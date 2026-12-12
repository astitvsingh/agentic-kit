---
description: Read-only health audit of the repo or workspace: gate, drift, branches, dependencies and docs.
---

# 🔍 Audit

1. Run `npm run verify:quiet` in each unit (or `npm run check` where it is missing).
2. Check `.claude/skills` resolves to `.agents/skills`, and that `AGENTS.md` matches the units on disk.
3. List branches other than `main` and `develop`, and open PRs older than 7 days.
4. Use the `security-auditor` agent on anything that touches auth, secrets or infra.
5. Report findings by severity and propose fixes. Change nothing.
