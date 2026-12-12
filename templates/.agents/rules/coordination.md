---
trigger: always_on
description: Parallel multi-agent coordination via GitHub claims, worktrees, and state-change logging.
---

<!--
Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
SPDX-License-Identifier: Apache-2.0
-->

# 🤝 Parallel Agent Coordination

1. GitHub is the claim lock. Before coding on an issue: self-assign, add your agent label (`✴️ ACC` or `🛸 AAG` when configured), move its board card to `🏗️ In Progress`, check open PRs (`gh:org:prs` or `gh:pr:list`), then append `CLAIM <repo> #<n> <agent>` to `.agents/HANDOFF.log`.
2. Log one line per state transition in `.agents/HANDOFF.log` (`CLAIM`, `BLOCKED`, `MERGED`, `RELEASE`, `HANDOFF`) plus a 3–5 line session-end summary (`Done / State / Next / Blockers`). Keep verbose output and reasoning on the issue or PR.
3. Record any sandbox bypass (such as running `gh` or git hooks outside the container sandbox) in the log entry.
4. One agent per repository working tree; concurrent work in the same repo requires a separate `git worktree`.
5. Cross-review open PRs from the other agent via `npm run gh:comment:create` before merge.
6. Never execute irreversible actions (releases, tags, deploys, deletes) without explicit user confirmation.
