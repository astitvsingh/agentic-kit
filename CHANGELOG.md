# Changelog

Changesets writes the entries for each release here.

## 0.1.0

### Minor Changes

- 3c17e46: First kit release: the agentic-kit CLI and library (topology detector for single-repo and multi-repo workspaces, AGENTS.md renderer, idempotent installer, skills link), the templates/ content (16 skills, 9 routed subagents, 5 read-only routines, handoff/ship/audit workflows, core rule, Claude Code settings and guard hooks, MCP template), a Claude Code plugin manifest, and the verify:quiet, skills:link, plugin:install and gh:pr:list scripts

### Patch Changes

- 467b0e3: AGENTS.md names `npm run verify:quiet` only for units that have it and falls back to `npm run check` for the rest, the skill, workflows and CLAUDE.md say the same, and `.claude-plugin/marketplace.json` lets Claude Code install the plugin straight from this repo
