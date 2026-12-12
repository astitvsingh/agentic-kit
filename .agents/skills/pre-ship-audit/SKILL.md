---
name: pre-ship-audit
description: Use before publishing or finishing a pull request, or when asked is this ready to ship. Audits the branch diff against the repo rules.
---

# 🔍 Pre-Ship Audit

I check the branch the way a strict reviewer would.

1. Read `git diff develop...HEAD` and the commit list.
2. Check: Conventional Commits, one concern per PR, license headers on new source files, one principal per file, no secrets, no stray files.
3. Check docs and script tables match the change, and a changeset exists unless it is docs or chores.
4. Run `npm run verify:quiet`.
5. Use the `diff-reviewer` agent for a second read on risky diffs.

**Output:** blocking findings first, then nits, each with `path:line`.

**Never:** approve with a failing gate or an unexplained file in the diff.
