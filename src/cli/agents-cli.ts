/** ==============================================================
 * 🖥️ agents-cli command
 * ---------------------------------------------------------------
 * Runs the bundled agent-CLI scripts (`.devenv/tools/agents/cli/`)
 * from the installed package, so a workspace that uses the kit
 * from npm needs no clone of this repository. `install`, `check`,
 * `auth-login` and `setup` map to the scripts behind
 * `npm run agents:cli:*`, and every other flag is passed through.
 *
 * HOW TO RUN:
 *   agentic-kit agents-cli check
 *   agentic-kit agents-cli install --only agy --yes
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Action name to the bundled script, relative to the package root. */
export const AGENTS_CLI_SCRIPTS: Readonly<Record<string, string>> = Object.freeze({
  install: ".devenv/tools/agents/cli/install.mjs",
  check: ".devenv/tools/agents/cli/check.mjs",
  "auth-login": ".devenv/tools/agents/cli/auth/login.mjs",
  setup: ".devenv/tools/agents/cli/setup.mjs",
});

/** The package root: two folders above `dist/cli/` (or `src/cli/`). */
export const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * Resolves an action to its bundled script.
 * @param action - `install`, `check`, `auth-login` or `setup`.
 * @param root - Package root.
 * @returns The absolute script path, or `undefined` for an unknown action.
 * @example
 * ```ts
 * agentsCliScript("check"); // ".../.devenv/tools/agents/cli/check.mjs"
 * ```
 */
export function agentsCliScript(
  action: string | undefined,
  root = packageRoot,
): string | undefined {
  const relative = action === undefined ? undefined : AGENTS_CLI_SCRIPTS[action];
  return relative === undefined ? undefined : path.join(root, relative);
}

/**
 * Runs one bundled script with the remaining flags.
 * @param args - Arguments after `agents-cli`: the action, then its flags.
 * @param print - Line writer for usage errors.
 * @returns The script's exit code, or 1 on bad usage.
 */
export function runAgentsCli(args: readonly string[], print: (line: string) => void): number {
  const [action, ...rest] = args;
  const script = agentsCliScript(action);
  if (script === undefined) {
    print(`Usage: agentic-kit agents-cli <${Object.keys(AGENTS_CLI_SCRIPTS).join("|")}> [flags]`);
    return 1;
  }
  if (!existsSync(script)) {
    print(`agentic-kit: ${script} is missing from this install`);
    return 1;
  }
  const result = spawnSync(process.execPath, [script, ...rest], { stdio: "inherit" });
  return result.status ?? 1;
}
