<!-- agentic-kit:generated (edit .agents/ or rerun npm run plugin:install) -->

# 🤖 agentic-kit — Agent Guide

**Mode A (single repository):** one repository at this root.

## 📦 Service & Contract Table

| Unit | Package                    | Scripts                        | Contract / purpose                                                                        |
| :--- | :------------------------- | :----------------------------- | :---------------------------------------------------------------------------------------- |
| `.`  | `@astitvsingh/agentic-kit` | `setup` `check` `verify:quiet` | Dual-agent kit for Claude Code and Antigravity: shared skills, routed subagents, routines |

## ⚙️ Commands

- `npm run setup` installs and wires hooks. `npm run check` is the full gate, the same as CI.
- `npm run verify:quiet` runs the gate and prints only failures.
- I use only `npm run` and `./.devenv` scripts. When a command has no script, I add one first.
- In a shell with an HTTPS proxy and `SSL_CERT_FILE`, I run `npm run gh:tls:check` before `gh` scripts; `.agents/rules/gh-proxied-shell.md` says what to do when it fails.

## 🗺️ Routing

- `.agents/skills/` holds every skill. `.claude/skills` links to it.
- `.agents/rules/` (Antigravity) and `.claude/CLAUDE.md` (Claude Code) pin the shared rules.
- `.agents/workflows/` and `.claude/commands/` hold `handoff`, `ship` and `audit`.
- `.agents/routines/` holds read-only report-and-propose routines.

## 🤝 Cross-Agent Rules

1. Before multi-step work, I read the end of `.agents/HANDOFF.log`.
2. Before I end, I append a 3–5 line `[CLAUDE]` or `[ANTIGRAVITY]` entry to it.
3. I scope every search to the folder I change first, then widen.
4. Parallel edits each get their own Git worktree.
5. A second agent is called single-hop and read-only (`claude -p`, `agy -p`).
6. I never run destructive or raw commands, and I never print or commit secrets.
