# Changelog

Changesets writes the entries for each release here.

## 0.3.0

### Minor Changes

- 56ae2e7: ✨ I added `agentic-kit agents-cli <install|check|auth-login|setup>`, which runs the agent-CLI scripts bundled in the package, so a project that uses the kit from npm no longer needs a clone of this repository to install, check or sign in to the Claude Code and Antigravity CLIs.
- fc34f1b: Add `npm run agents:cli:setup` (install, PATH, then sign in) and `npm run agents:cli:auth:login` (official sign-in for each signed-out CLI); `agents:cli:check` now reports the sign-in state

## 0.2.1

### Patch Changes

- 31e74f2: Keep a git-tracked workspace root in Mode B: subfolders with their own `.git` folder count as units, so `plugin:install` no longer renders a single-repo `AGENTS.md` there

## 0.2.0

### Minor Changes

- d7bdb2f: Add `agents:cli:install` and `agents:cli:check`: install Claude Code and the Antigravity CLI with their official installers and put them on the user PATH
- 55fa20e: Bundle gh-proxied-shell and coordination rules in templates and AGENTS.md renderer

### Patch Changes

- 7be6e75: Align template coordination.md with 10-point dual-agent protocol

## 0.1.0

### Minor Changes

- 3c17e46: First kit release: the agentic-kit CLI and library (topology detector for single-repo and multi-repo workspaces, AGENTS.md renderer, idempotent installer, skills link), the templates/ content (16 skills, 9 routed subagents, 5 read-only routines, handoff/ship/audit workflows, core rule, Claude Code settings and guard hooks, MCP template), a Claude Code plugin manifest, and the verify:quiet, skills:link, plugin:install and gh:pr:list scripts

### Patch Changes

- 467b0e3: AGENTS.md names `npm run verify:quiet` only for units that have it and falls back to `npm run check` for the rest, the skill, workflows and CLAUDE.md say the same, and `.claude-plugin/marketplace.json` lets Claude Code install the plugin straight from this repo
