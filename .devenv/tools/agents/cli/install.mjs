#!/usr/bin/env node

/** ==============================================================
 * 🛠️ Agent CLI install
 * ---------------------------------------------------------------
 * Installs Claude Code (`claude`) and the Antigravity CLI (`agy`)
 * with their official installers only, then puts each install
 * folder on the user PATH so `claude -p` and `agy -p` work from any
 * new terminal. It asks before every download and every PATH
 * change, and skips whatever is already done.
 *
 *   Claude Code  https://claude.ai/install.ps1 | install.sh
 *   Antigravity  https://antigravity.google/cli/install.ps1 | install.sh
 *
 * HOW TO RUN:
 *   npm run agents:cli:install
 *   npm run agents:cli:install -- --only claude
 *   npm run agents:cli:install -- --yes
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `agents:cli:install` — interactive installer for the
 * two agent CLIs.
 *
 * @module agents-cli-install
 *
 * @example
 * //   npm run agents:cli:install -- --only agy --yes
 */

import {
  askYesNo,
  boxBanner,
  boxDone,
  forwardedArgs,
  hasYesFlag,
  isInteractive,
  logError,
  logGo,
  logInfo,
  logOk,
  logSkip,
  run,
} from "../../../lib/tool-lib.mjs";
import { selectClis } from "./check.mjs";
import { addToUserPath, inspect, installerCommand } from "./clis.mjs";

/**
 * @typedef {"install" | "path" | "none"} Step
 */

/**
 * Steps one CLI still needs, from its inspected state.
 *
 * @param {{ installed: boolean, onPath: string | null, dirOnUserPath: boolean }} state
 * @returns {Step[]} `install`, `path`, or `none`.
 */
export function plan(state) {
  if (!state.installed) {
    return ["install", "path"];
  }
  if (state.onPath || state.dirOnUserPath) {
    return ["none"];
  }
  return ["path"];
}

/**
 * Asks yes/no, or answers yes with `--yes`, or no without a TTY.
 *
 * @param {string} label - Question.
 * @returns {Promise<boolean>} Answer.
 */
async function confirm(label) {
  if (hasYesFlag()) {
    logInfo(`${label} → yes (--yes)`);
    return true;
  }
  if (!isInteractive()) {
    logSkip(`${label} → no (no terminal; pass --yes)`);
    return false;
  }
  return askYesNo(label, true);
}

const isMain = process.argv[1]?.replace(/\\/g, "/").endsWith("agents/cli/install.mjs");
if (isMain) {
  boxBanner("🛠️ agents:cli:install");
  let failed = false;
  for (const cli of selectClis(forwardedArgs())) {
    let state = inspect(cli);
    const steps = plan(state);
    logInfo(`${cli.name} (${cli.id}) — ${steps.join(", ")} — docs: ${cli.docs}`);
    if (steps[0] === "none") {
      logOk(`${cli.id} is ready: ${state.version ?? state.onPath ?? state.binary}`);
      continue;
    }
    if (steps.includes("install")) {
      const command = installerCommand(cli);
      if (!(await confirm(`Install ${cli.name} with its official installer?`))) {
        logSkip(`${cli.id} not installed.`);
        continue;
      }
      logGo(command);
      try {
        run(command);
      } catch {
        logError(`The ${cli.name} installer failed. See ${cli.docs}`);
        failed = true;
        continue;
      }
      state = inspect(cli);
      if (!state.installed) {
        logError(`${cli.id} is still missing at ${state.binary}.`);
        failed = true;
        continue;
      }
    }
    if (!state.onPath && !state.dirOnUserPath) {
      if (await confirm(`Add ${state.dir} to your user PATH?`)) {
        logOk(`Added to ${addToUserPath(state.dir)}`);
      } else {
        logSkip(`${state.dir} stays off PATH.`);
      }
    }
    logOk(`${cli.id}: ${state.version ?? "installed"}`);
  }
  logInfo("Open a new terminal (or restart your editor) so it picks up the new PATH.");
  logInfo(
    "Sign in once interactively (`claude`, `agy`) before scripts call `claude -p` or `agy -p`.",
  );
  if (failed) {
    process.exitCode = 1;
  }
  boxDone("agents:cli:install");
}
