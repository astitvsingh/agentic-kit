---
trigger: always_on
description: How two agents (✴️ ACC and 🛸 AAG) claim, share, and hand off work in parallel.
---

<!--
Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
SPDX-License-Identifier: Apache-2.0
-->

# 🤝 Two-agent coordination

1. The project board and repository issues are the work queue; architecture/plan docs change only for a decision, scope change, or milestone order.
2. Before claiming, I rescan: the end of `.agents/HANDOFF.log`, open PRs (`gh:org:prs` or `gh:pr:list`), board state (`gh:project:inspect` when configured), and `git status` in the target repo.
3. I claim on GitHub first: assign the maintainer account, add my agent label (`✴️ ACC` or `🛸 AAG`), and move the card to `🏗️ In Progress` (`npm run gf:feature:start` does the move). I open the pull request early.
4. Then I append one line to `.agents/HANDOFF.log`: `CLAIM <repo> #<n> <label>`.
5. The log gets one line per state change (`CLAIM`, `BLOCKED`, `MERGED`, `RELEASE`, `HANDOFF`) and a 3–5 line entry (`Done / State / Next / Blockers`) when a session ends, noting any sandbox bypass. Command output and reasoning go into issue and pull request comments.
6. One agent per repo at a time; a second agent in the same repo works in its own `git worktree`.
7. When both agents have PRs open, each reviews the other's with `npm run gh:comment:create` before merge (as a comment, not approval, when sharing an account).
8. Releases, tags, deploys, deletes, and anything irreversible wait for explicit user confirmation.
9. I never edit another agent's log entry; `.agents/HANDOFF.log` is append-only.
10. A session ends with a ready-to-paste prompt for the other agent starting with the rule-2 rescan, granting full access and rules, and telling it to end with a prompt back.
