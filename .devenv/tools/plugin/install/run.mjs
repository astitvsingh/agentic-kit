#!/usr/bin/env node

/** ==============================================================
 * 🧰 Plugin install
 * ---------------------------------------------------------------
 * Installs the kit into `--target <dir>` (default: this repo) with
 * the compiled CLI: copies missing `templates/` files, renders the
 * topology-aware `AGENTS.md`, links `.claude/skills` and starts
 * `.agents/HANDOFF.log`. It builds `dist/` first when it is
 * missing. Every other argument goes to `agentic-kit install`
 * (`--tool`, `--reference`, `--dry-run`, `--json`).
 *
 * HOW TO RUN:
 *   npm run plugin:install -- --target ..
 *   npm run plugin:install -- --target .. --reference udawg-game-bot --dry-run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `plugin:install` — install the kit into a workspace.
 *
 * @module plugin-install
 *
 * @example
 * //   npm run plugin:install -- --target ..
 */

import { existsSync } from "node:fs";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  repoRoot,
  run,
  runNpmScript,
} from "../../../lib/tool-lib.mjs";

boxBanner("🧰 plugin:install");
const args = forwardedArgs();
const at = args.indexOf("--target");
if (at >= 0 && args[at + 1]) {
  args[at + 1] = path.resolve(repoRoot, args[at + 1]);
} else {
  args.push("--target", repoRoot);
}
const cli = path.join(repoRoot, "dist", "cli.js");
if (!existsSync(cli) && runNpmScript("tsc:build") !== 0) {
  logError("tsc:build failed; cannot run the CLI.");
  process.exit(1);
}
logGo(`agentic-kit install ${args.join(" ")}`);
try {
  run(`node ${JSON.stringify(cli)} install ${args.map((a) => JSON.stringify(a)).join(" ")}`);
  boxDone("plugin:install");
} catch {
  logError("agentic-kit install failed.");
  process.exitCode = 1;
}
