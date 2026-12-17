/** ==============================================================
 * 🖥️ CLI runner
 * ---------------------------------------------------------------
 * Parses `agentic-kit` arguments and runs `install`, `detect` or
 * `agents-cli`.
 * It writes through the `print` callback and returns the exit
 * code, so tests run it without a child process.
 *
 * HOW TO RUN:
 *   import { runCli } from "@astitvsingh/agentic-kit";
 *   process.exitCode = runCli(["detect", "--target", "."], console.log);
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { installKit } from "../install/install-kit.js";
import { runAgentsCli } from "./agents-cli.js";
import { detectTopology } from "../topology/detect-topology.js";

/** Help text. */
export const USAGE = [
  "Usage: agentic-kit <install|detect|agents-cli> [--target <dir>] [--tool <name>]... [--reference <name>]... [--dry-run] [--json]",
  "  install   copy the kit, render AGENTS.md, link .claude/skills, start .agents/HANDOFF.log",
  "  detect    print the workspace topology (Mode A or Mode B) and its units",
  "  agents-cli <install|check|auth-login|setup> [flags]  install, check or sign in to the Claude Code and Antigravity CLIs",
].join("\n");

/**
 * Collects every value of a repeated flag.
 *
 * @param args - Arguments.
 * @param flag - Flag name.
 * @returns Values in order.
 */
function many(args: readonly string[], flag: string): string[] {
  const out: string[] = [];
  args.forEach((arg, index) => {
    const value = args[index + 1];
    if (arg === flag && value !== undefined && !value.startsWith("--")) {
      out.push(value);
    }
  });
  return out;
}

/**
 * Runs the CLI.
 *
 * @param args - Arguments after the command name.
 * @param print - Line writer.
 * @returns Exit code: 0 on success, 1 on error or bad usage.
 *
 * @example
 * ```ts
 * runCli(["install", "--target", "..", "--dry-run"], console.log);
 * ```
 */
export function runCli(args: readonly string[], print: (line: string) => void): number {
  const [command] = args;
  if (command === undefined || command === "--help" || command === "-h") {
    print(USAGE);
    return command === undefined ? 1 : 0;
  }
  if (command === "agents-cli") return runAgentsCli(args.slice(1), print);
  const target = many(args, "--target").at(-1) ?? process.cwd();
  const detect = { tools: many(args, "--tool"), references: many(args, "--reference") };
  try {
    if (command === "detect") {
      const topology = detectTopology(target, detect);
      if (args.includes("--json")) {
        print(JSON.stringify(topology, null, 2));
      } else {
        print(`${topology.mode} at ${topology.root}`);
        for (const unit of topology.units) {
          print(
            `  ${unit.role.padEnd(9)} ${unit.path}${unit.packageName ? ` (${unit.packageName})` : ""}`,
          );
        }
      }
      return 0;
    }
    if (command === "install") {
      const dryRun = args.includes("--dry-run");
      const result = installKit({ target, dryRun, ...detect });
      if (args.includes("--json")) {
        print(JSON.stringify({ ...result, topology: result.topology.mode }, null, 2));
        return 0;
      }
      const verb = dryRun ? "would create" : "created";
      print(`${result.topology.mode} at ${result.topology.root}`);
      for (const file of result.created) print(`  ${verb} ${file}`);
      print(`  kept ${String(result.kept.length)} existing file(s)`);
      for (const skill of result.movedSkills)
        print(`  moved .claude/skills/${skill} to .agents/skills/`);
      print(`  .claude/skills -> ../.agents/skills: ${result.skillsLink}`);
      return 0;
    }
    print(USAGE);
    return 1;
  } catch (error) {
    print(`agentic-kit: ${error instanceof Error ? error.message : String(error)}`);
    return 1;
  }
}
