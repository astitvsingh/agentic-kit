/** ==============================================================
 * 🧪 agents-cli command tests
 * ---------------------------------------------------------------
 * Checks that every `agentic-kit agents-cli` action maps to a
 * script that exists and is shipped in the npm package, and that
 * bad usage prints the usage line without running anything.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AGENTS_CLI_SCRIPTS,
  agentsCliScript,
  packageRoot,
  runAgentsCli,
} from "../../src/cli/agents-cli.js";
import { runCli } from "../../src/cli/run-cli.js";

describe("agents-cli", () => {
  it("maps every action to a script that exists", () => {
    for (const action of Object.keys(AGENTS_CLI_SCRIPTS)) {
      const script = agentsCliScript(action);
      expect(script).toBeDefined();
      expect(existsSync(script ?? "")).toBe(true);
    }
  });

  it("ships the scripts and their library in the npm package", () => {
    const files = (
      JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf8")) as {
        files: string[];
      }
    ).files;
    expect(files).toContain(".devenv/tools/agents/cli/");
    expect(files).toContain(".devenv/lib/tool-lib.mjs");
  });

  it("prints usage and fails for a missing or unknown action", () => {
    const lines: string[] = [];
    expect(runAgentsCli([], (line) => lines.push(line))).toBe(1);
    expect(runAgentsCli(["nope"], (line) => lines.push(line))).toBe(1);
    expect(lines.every((line) => line.includes("install|check|auth-login|setup"))).toBe(true);
    expect(agentsCliScript(undefined)).toBeUndefined();
  });

  it("is reachable from the main CLI", () => {
    const lines: string[] = [];
    expect(runCli(["agents-cli", "nope"], (line) => lines.push(line))).toBe(1);
    expect(lines[0]).toContain("agents-cli");
  });
});
