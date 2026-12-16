#!/usr/bin/env node

/** ==============================================================
 * 🚀 Agent CLI setup
 * ---------------------------------------------------------------
 * The one command for a new machine: runs `agents:cli:install`
 * (official installers + user PATH), then `agents:cli:auth:login`
 * (official sign-in for each CLI that is signed out). Every flag
 * goes to both (`--only claude|agy`, `--yes`, `--no-browser`). It
 * stops when the install step fails.
 *
 * HOW TO RUN:
 *   npm run agents:cli:setup
 *   npm run agents:cli:setup -- --only agy --yes
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `agents:cli:setup` — install, then sign in.
 *
 * @module agents-cli-setup
 *
 * @example
 * //   npm run agents:cli:setup
 */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  runNpmScript,
} from "../../../lib/tool-lib.mjs";

boxBanner("🚀 agents:cli:setup");
const args = forwardedArgs();
if (runNpmScript("agents:cli:install", args) !== 0) {
  logError("agents:cli:install failed; not signing in.");
  process.exit(1);
}
if (runNpmScript("agents:cli:auth:login", args) !== 0) {
  logError("agents:cli:auth:login did not finish.");
  process.exit(1);
}
boxDone("agents:cli:setup");
