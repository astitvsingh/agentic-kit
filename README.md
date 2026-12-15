# @astitvsingh/agentic-kit

[![CI](https://github.com/astitvsingh/agentic-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/astitvsingh/agentic-kit/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-26-brightgreen.svg)](https://nodejs.org/)
[![Docs](https://img.shields.io/badge/docs-GitHub%20Pages-0A66C2.svg)](https://astitvsingh.github.io/agentic-kit/)

This kit sets up Claude Code and Antigravity the same way, in one repository or in a whole multi-repo workspace. It installs one set of skills that both agents share, subagents with a pinned model and effort, read-only routines, guard hooks, and a topology-aware `AGENTS.md`. I built it from [`itsaorg/ts-blueprint`](https://github.com/itsaorg/ts-blueprint), so it keeps that repo's Node 26 toolchain, Git Flow scripts and release flow, and it uses its own kit on itself.

## 🗂️ Table Of Contents

- [@astitvsingh/agentic-kit](#astitvsinghagentic-kit)
  - [🗂️ Table Of Contents](#️-table-of-contents)
  - [📋 Requirements](#-requirements)
  - [🚀 Install the kit into a workspace](#-install-the-kit-into-a-workspace)
  - [🤖 Install the agent CLIs](#-install-the-agent-clis)
  - [🧭 Mode A and Mode B](#-mode-a-and-mode-b)
  - [📦 What it installs](#-what-it-installs)
  - [🧠 Model and effort routing](#-model-and-effort-routing)
  - [🧩 Use it as a Claude Code plugin](#-use-it-as-a-claude-code-plugin)
  - [🧪 Library API](#-library-api)
  - [⌨️ Key scripts](#️-key-scripts)
  - [🗺️ Layout](#️-layout)
  - [🔗 Links](#-links)

## 📋 Requirements

- Node.js 26 (see `.nvmrc`; CI and `engines.node` are this major only)
- npm, Git, and Git Flow AVH for the branch scripts
- On Windows, Git Bash. The skills link is a directory junction, so it needs no admin rights.

## 🚀 Install the kit into a workspace

Clone this repo inside the workspace you want to set up, then install into its parent:

```bash
npm run setup
npm run plugin:install -- --target .. --dry-run          # see what it would write
npm run plugin:install -- --target .. --reference legacy-app
```

The installer is idempotent and non-destructive:

- It copies only the `templates/` files the target does not have yet. A project's own agents, commands, hooks and settings stay exactly as they are.
- It renders `AGENTS.md` from the topology. A later run rewrites it only while it still starts with the generated marker, so hand-edited copies are kept.
- It links `.claude/skills` to `../.agents/skills`. When `.claude/skills` is a real folder, its skills move into `.agents/skills` first, and a name clash stops the install so nothing is overwritten.
- It starts `.agents/HANDOFF.log`, the append-only log the two agents use to hand work to each other.

`--tool <name>` and `--reference <name>` mark repositories that are not services. A repo can also mark itself with `"agenticKit": { "role": "tool" }` in its `package.json`.

## 🤖 Install the agent CLIs

The handoff watcher starts the other agent with `claude -p` or `agy -p`, so both CLIs must be on PATH. I install them with their official installers only:

| CLI         | Command  | Windows (PowerShell)                                    | macOS and Linux                                                | Lands in                                   |
| :---------- | :------- | :------------------------------------------------------ | :------------------------------------------------------------- | :----------------------------------------- |
| Claude Code | `claude` | `irm https://claude.ai/install.ps1 \| iex`              | `curl -fsSL https://claude.ai/install.sh \| bash`              | `%USERPROFILE%\.local\bin`, `~/.local/bin` |
| Antigravity | `agy`    | `irm https://antigravity.google/cli/install.ps1 \| iex` | `curl -fsSL https://antigravity.google/cli/install.sh \| bash` | `%LOCALAPPDATA%\agy\bin`, `~/.local/bin`   |

```bash
npm run agents:cli:check                     # what is installed and on PATH; changes nothing
npm run agents:cli:install                   # asks before each installer and each PATH change
npm run agents:cli:install -- --only agy --yes
```

On Windows the script adds the folder to the user `Path` (kept as `REG_EXPAND_SZ`). On macOS and Linux it appends one marked `export PATH` line to `~/.zshrc`, `~/.bashrc` (`~/.bash_profile` on macOS) or `~/.profile`. Open a new terminal afterwards, and sign in once with `claude` and `agy` before a script calls them with `-p`. Docs: [Claude Code setup](https://code.claude.com/docs/en/setup), [Antigravity CLI](https://antigravity.google/docs/cli).

## 🧭 Mode A and Mode B

| Mode                    | When                                                                              | `AGENTS.md` shows                                                                                  |
| :---------------------- | :-------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------- |
| A, single repo          | The target is one repository                                                      | The repo's package, verified scripts and purpose                                                   |
| B, multi-repo workspace | The target holds sibling repositories, or `services/*`, `apps/*` and `packages/*` | A Service & Contract Table with one row per service, and the tool and reference repos listed apart |

`agentic-kit` and `ts-blueprint` always count as tools. `npm run plugin:install -- --target .. --dry-run --json` prints what the detector found.

## 📦 What it installs

| Path                                         | What it is                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| :------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENTS.md`                                  | The guide both agents read first, under 60 lines                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `.agents/rules/core-standards.md`            | The Antigravity always-on rule: script-first, atomic diffs, headers, the gate                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `.agents/rules/professional-advice.md`       | Disclaimer first and a referral to a licensed professional for legal, tax, accounting and finance; drafts only; original creative work                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| `.agents/CATALOG.md`                         | Every skill grouped by department, with its lead subagent                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `.agents/skills/`                            | 69 skills, each under 45 lines, grouped in `.agents/CATALOG.md`. Engineering: planning (`grill-me`, `blast-radius`, `deep-plan`, `contract-sync`), execution (`surgical-refactor`, `root-cause-debug`, `write-tests`, `verify-quiet`), ops (`pre-ship-audit`, `ts-blueprint-ship`, `safe-ops`), reverse engineering (`binary-re`, `net-protocol-re`) and media (`graphic-design`, `video-editing`, `3d-animation`). Business: sales, marketing, advertising, accounting, financials, bizdev / management & scaling, legal & compliance, tax and customer support. Creative: idea, character, story, script, screenplay, storyboard, cinematographer, director, producer and stage director |
| `.agents/workflows/` and `.claude/commands/` | `handoff`, `ship` and `audit`, the same text for both agents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `.agents/routines/`                          | 5 read-only report-and-propose routines: nightly verify and drift, dependency and CVE triage, docs and contracts, issue and PR triage, release readiness                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `.agents/HANDOFF.log`                        | The cross-agent log                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `.claude/CLAUDE.md`                          | Imports `AGENTS.md` and pins the routing, under 40 lines                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `.claude/agents/`                            | 21 subagents with pinned `model` and `effort`: 9 engineering, 12 department leads                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `.claude/settings.json`                      | `sonnet` / `medium`, 10k thinking tokens, attribution off, script-first permissions and the two hooks                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `.claude/hooks/`                             | `guard-bash.mjs` blocks raw and destructive commands; `check-written-file.mjs` flags missing license headers, secrets and AI attribution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `mcp.template.json`                          | GitHub, filesystem, Playwright and Blender MCP servers, all disabled until you turn them on                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

## 🧠 Model and effort routing

| Work                             | Subagents                                        | Model / effort      |
| :------------------------------- | :----------------------------------------------- | :------------------ |
| Default session                  | —                                                | `sonnet` / `medium` |
| Discovery, logs, dependency maps | `explorer`, `log-sifter`, `dep-mapper`           | `haiku` / `low`     |
| Diffs, tests, media              | `diff-reviewer`, `test-writer`, `media-pipeline` | `sonnet` / `medium` |
| Security, reverse engineering    | `security-auditor`, `reverse-engineer`           | `opus` / `medium`   |
| Architecture, stubborn bugs      | `architect`                                      | `opus` / `high`     |

No subagent pins `xhigh`. That level is for a person typing `/effort xhigh`.

## 🧩 Use it as a Claude Code plugin

`.claude-plugin/plugin.json` exposes the commands, subagents, skills and hooks from `templates/` as a Claude Code plugin, for people who want the shared baseline without copying files. The installer stays the way to get `AGENTS.md`, the Antigravity files and the handoff log.

## 🧪 Library API

```ts
import { detectTopology, installKit, renderAgentsMd } from "@astitvsingh/agentic-kit";

const topology = detectTopology("/work/acme", { references: ["legacy-app"] });
console.log(renderAgentsMd(topology));
installKit({ target: "/work/acme", dryRun: true });
```

The `agentic-kit` command does the same: `agentic-kit detect --target .. --json` and `agentic-kit install --target ..`. The TypeDoc site has the full API.

## ⌨️ Key scripts

| Script                                     | Purpose                                                          |
| :----------------------------------------- | :--------------------------------------------------------------- |
| `npm run setup`                            | Install, Husky hooks, labels, Git Flow, and `skills:link`        |
| `npm run check`                            | Typecheck, format, lint, layout, tests, build                    |
| `npm run verify:quiet`                     | The same gate, printing only failures                            |
| `npm run skills:link [-- --target <dir>]`  | Link `.claude/skills` to `.agents/skills` and verify it resolves |
| `npm run plugin:install -- --target <dir>` | Install the kit into a workspace or repo                         |
| `npm run agents:cli:install`               | Install `claude` and `agy` and put them on PATH                  |
| `npm run gh:pr:list`                       | Open PRs, one line each, with CI and review state                |
| `npm run npm:pack:smoke`                   | Dry-run pack, asserting `dist/` and `templates/` ship            |
| `npm run docify:typedoc`                   | Regenerate the Pages site into `docs/`                           |

The full script table lives in [CONTRIBUTING](.github/CONTRIBUTING.md).

## 🗺️ Layout

```text
.agents/  .claude/  AGENTS.md   The kit installed on this repo (dogfooded from templates/)
.claude-plugin/                 Claude Code plugin manifest
.devenv/                        Script library (prepare, setup, lib, tools, deps, utils)
templates/                      What plugin:install copies into a target
src/                            Topology detector, AGENTS.md renderer, installer, CLI
tests/                          Unit, consumer and devenv tests
docs/                           TypeDoc GitHub Pages site (tracked)
```

`templates/` is the source of truth. A test fails when the dogfooded copy at the repo root drifts from it.

## 🔗 Links

- [Contributing](.github/CONTRIBUTING.md)
- [How-to FAQ](.github/HOW-TO.md)
- [Support](.github/SUPPORT.md)
- [Code of Conduct](.github/CODE_OF_CONDUCT.md)
- [Security](.github/SECURITY.md)
- [Citation](.github/CITATION.cff)
- [License](LICENSE)
