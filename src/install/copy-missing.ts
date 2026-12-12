/** ==============================================================
 * 📋 Copy missing files
 * ---------------------------------------------------------------
 * Copies a template tree into a target, file by file, and never
 * overwrites a file that already exists. That keeps a project's own
 * overlay (its agents, commands, hooks and settings) exactly as it
 * is. `.claude/skills` is skipped: it is a link, made by
 * `linkSkills`.
 *
 * HOW TO RUN:
 *   import { copyMissing } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { copyFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Copies every file under `from` into `to` that `to` does not have.
 *
 * @param from - Template folder.
 * @param to - Target folder.
 * @param dryRun - Report only.
 * @returns Relative paths created and kept, with `/` separators.
 *
 * @example
 * ```ts
 * const { created } = copyMissing("templates", "/work/repo");
 * ```
 */
export function copyMissing(
  from: string,
  to: string,
  dryRun = false,
): { created: string[]; kept: string[] } {
  const created: string[] = [];
  const kept: string[] = [];
  const walk = (rel: string): void => {
    for (const entry of readdirSync(path.join(from, rel), { withFileTypes: true })) {
      const child = rel ? `${rel}/${entry.name}` : entry.name;
      if (child === ".claude/skills") {
        continue;
      }
      if (entry.isDirectory()) {
        walk(child);
        continue;
      }
      const dest = path.join(to, child);
      if (existsSync(dest)) {
        kept.push(child);
        continue;
      }
      created.push(child);
      if (!dryRun) {
        mkdirSync(path.dirname(dest), { recursive: true });
        copyFileSync(path.join(from, child), dest);
      }
    }
  };
  walk("");
  return { created: created.sort(), kept: kept.sort() };
}
