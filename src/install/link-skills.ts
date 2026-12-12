/** ==============================================================
 * 🔗 Skills link
 * ---------------------------------------------------------------
 * Points `.claude/skills` at `../.agents/skills`, so Claude Code and
 * Antigravity read one set of skills. Windows gets a directory
 * junction (no admin rights needed), Unix and macOS a relative
 * `dir` symlink. A real `.claude/skills` folder is merged first:
 * each skill it holds moves into `.agents/skills` unless a skill of
 * that name is already there, in which case the folder is left in
 * place and the link is not made.
 *
 * HOW TO RUN:
 *   import { linkSkills } from "@astitvsingh/agentic-kit";
 *   linkSkills(process.cwd());
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import {
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import path from "node:path";

/**
 * Whether `.claude/skills` already resolves to `.agents/skills`.
 *
 * @param link - The `.claude/skills` path.
 * @param target - The `.agents/skills` path.
 * @returns True when it resolves there.
 */
export function skillsLinked(link: string, target: string): boolean {
  try {
    return realpathSync(link) === realpathSync(target);
  } catch {
    return false;
  }
}

/**
 * Creates or verifies the `.claude/skills` link under a root.
 *
 * @param root - Workspace or repository root.
 * @param dryRun - Report only.
 * @returns What happened and the skills moved out of a real folder.
 * @throws {Error} When a real `.claude/skills` holds a skill that `.agents/skills` also has.
 *
 * @example
 * ```ts
 * const { status } = linkSkills("/work/repo");
 * ```
 */
export function linkSkills(
  root: string,
  dryRun = false,
): { status: "created" | "exists" | "planned"; moved: string[] } {
  const target = path.join(root, ".agents", "skills");
  const link = path.join(root, ".claude", "skills");
  if (skillsLinked(link, target)) {
    return { status: "exists", moved: [] };
  }

  const moved: string[] = [];
  const present = existsSync(link) || isDanglingLink(link);
  if (present && lstatSync(link).isDirectory() && !lstatSync(link).isSymbolicLink()) {
    for (const skill of readdirSync(link)) {
      if (existsSync(path.join(target, skill))) {
        throw new Error(
          `.claude/skills/${skill} and .agents/skills/${skill} both exist; merge them by hand, then rerun.`,
        );
      }
      moved.push(skill);
    }
  }
  if (dryRun) {
    return { status: "planned", moved };
  }

  mkdirSync(target, { recursive: true });
  mkdirSync(path.dirname(link), { recursive: true });
  for (const skill of moved) {
    cpSync(path.join(link, skill), path.join(target, skill), { recursive: true });
  }
  if (present) {
    rmSync(link, { recursive: true, force: true });
  }
  if (process.platform === "win32") {
    symlinkSync(target, link, "junction");
  } else {
    symlinkSync(path.relative(path.dirname(link), target), link, "dir");
  }
  if (!skillsLinked(link, target)) {
    throw new Error(`.claude/skills does not resolve to ${target}`);
  }
  return { status: "created", moved };
}

/**
 * Whether a path is a symlink whose target is gone.
 *
 * @param file - Path to test.
 * @returns True for a dangling link.
 */
function isDanglingLink(file: string): boolean {
  try {
    return lstatSync(file).isSymbolicLink() && !existsSync(file);
  } catch {
    return false;
  }
}
