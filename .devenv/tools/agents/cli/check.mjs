#!/usr/bin/env node

/** ==============================================================
 * 🔎 Agent CLI check
 * ---------------------------------------------------------------
 * Reports whether Claude Code (`claude`) and the Antigravity CLI
 * (`agy`) are installed, where they live, whether new terminals
 * will find them on PATH, and their versions. Changes nothing.
 * Exits 1 when either one is missing or off PATH.
 *
 * HOW TO RUN:
 *   npm run agents:cli:check
 *   npm run agents:cli:check -- --only agy
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `agents:cli:check` — read-only report on the agent CLIs.
 *
 * @module agents-cli-check
 *
 * @example
 * //   npm run agents:cli:check
 */

import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logInfo,
  logOk,
} from "../../../lib/tool-lib.mjs";
import { CLIS, inspect, isSignedIn } from "./clis.mjs";

/**
 * Picks the CLIs named by `--only claude|agy` (all when absent).
 *
 * @param {string[]} args - Forwarded argv.
 * @returns {typeof CLIS} Selected definitions.
 * @throws {Error} When `--only` names an unknown CLI.
 */
export function selectClis(args) {
  const at = args.indexOf("--only");
  if (at < 0) {
    return CLIS;
  }
  const id = args[at + 1];
  const cli = CLIS.find((c) => c.id === id);
  if (!cli) {
    throw new Error(`--only takes ${CLIS.map((c) => c.id).join(" or ")}, got ${id ?? "nothing"}`);
  }
  return [cli];
}

const isMain = process.argv[1]?.replace(/\\/g, "/").endsWith("agents/cli/check.mjs");
if (isMain) {
  boxBanner("🔎 agents:cli:check");
  let ready = true;
  for (const state of selectClis(forwardedArgs()).map(inspect)) {
    logInfo(`${state.cli.name} (${state.cli.id}) — ${state.dir}`);
    if (!state.installed) {
      logError(`not installed. Run: npm run agents:cli:install -- --only ${state.cli.id}`);
      ready = false;
      continue;
    }
    logOk(`installed: ${state.version ?? "version unknown"}`);
    if (state.onPath) {
      logOk(`on this shell's PATH: ${state.onPath}`);
    }
    if (state.dirOnUserPath || state.onPath) {
      logOk("new terminals will find it");
    } else {
      logError(`not on the user PATH. Run: npm run agents:cli:install -- --only ${state.cli.id}`);
      ready = false;
    }
    if (isSignedIn(state.cli.id, state.onPath ?? state.binary)) {
      logOk("signed in");
    } else {
      logError(`not signed in. Run: npm run agents:cli:auth:login -- --only ${state.cli.id}`);
      ready = false;
    }
  }
  if (!ready) {
    process.exitCode = 1;
  }
  boxDone("agents:cli:check");
}
