#!/usr/bin/env node

/** ==============================================================
 * 🔑 Agent CLI sign-in
 * ---------------------------------------------------------------
 * Checks whether Claude Code (`claude auth status`) and the
 * Antigravity CLI (`agy login --status`) are signed in. For each
 * CLI that is not, it asks, then runs the official sign-in in this
 * terminal (`claude auth login`, `agy login`). Skips CLIs that are
 * missing or already signed in. `--no-browser` goes to `agy login`.
 * Exits 1 when a sign-in fails.
 *
 * HOW TO RUN:
 *   npm run agents:cli:auth:login
 *   npm run agents:cli:auth:login -- --only agy --no-browser
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `agents:cli:auth:login` — sign in to the agent CLIs.
 *
 * @module agents-cli-auth-login
 *
 * @example
 * //   npm run agents:cli:auth:login
 */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logGo,
  logOk,
  logSkip,
} from "../../../../lib/tool-lib.mjs";
import { selectClis } from "../check.mjs";
import { confirm, inspect, isSignedIn, loginArgs, runLogin } from "../clis.mjs";

boxBanner("🔑 agents:cli:auth:login");
const args = forwardedArgs();
let failed = false;
for (const cli of selectClis(args)) {
  const state = inspect(cli);
  if (!state.installed) {
    logSkip(`${cli.name} is not installed. Run: npm run agents:cli:install -- --only ${cli.id}`);
    continue;
  }
  const binary = state.onPath ?? state.binary;
  if (isSignedIn(cli.id, binary)) {
    logOk(`${cli.name} is signed in.`);
    continue;
  }
  if (!(await confirm(`Sign in to ${cli.name} now?`))) {
    logSkip(`${cli.id} stays signed out.`);
    continue;
  }
  logGo(`${cli.id} ${loginArgs(cli.id, args).join(" ")}`);
  if (runLogin(cli.id, binary, args) && isSignedIn(cli.id, binary)) {
    logOk(`${cli.name} is signed in.`);
  } else {
    logError(`${cli.name} sign-in did not finish. See ${cli.docs}`);
    failed = true;
  }
}
if (failed) {
  process.exitCode = 1;
}
boxDone("agents:cli:auth:login");
