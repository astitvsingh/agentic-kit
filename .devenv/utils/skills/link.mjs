#!/usr/bin/env node

/** ==============================================================
 * 🔗 Skills link
 * ---------------------------------------------------------------
 * Points `.claude/skills` at `../.agents/skills` in this repo, or in
 * `--target <dir>`, so Claude Code and Antigravity share one set of
 * skills: a junction on Windows, a relative `dir` symlink on Unix
 * and macOS. It verifies the link resolves and exits non-zero when
 * it does not. A second run only verifies.
 *
 * HOW TO RUN:
 *   npm run skills:link
 *   npm run skills:link -- --target ..
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `skills:link` — link `.claude/skills` to `.agents/skills`.
 *
 * @module skills-link
 *
 * @example
 * //   npm run skills:link
 */

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  realpathSync,
  rmSync,
  symlinkSync,
} from "node:fs";
import path from "node:path";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logOk,
  logSkip,
  repoRoot,
} from "../../lib/tool-lib.mjs";

/**
 * Whether `link` resolves to `target`.
 *
 * @param {string} link - `.claude/skills`.
 * @param {string} target - `.agents/skills`.
 * @returns {boolean} True when linked.
 */
export function resolvesTo(link, target) {
  try {
    return realpathSync(link) === realpathSync(target);
  } catch {
    return false;
  }
}

boxBanner("🔗 skills:link");
const args = forwardedArgs();
const at = args.indexOf("--target");
const root = path.resolve(repoRoot, at >= 0 && args[at + 1] ? args[at + 1] : ".");
const target = path.join(root, ".agents", "skills");
const link = path.join(root, ".claude", "skills");
if (resolvesTo(link, target)) {
  logSkip(
    `.claude/skills already resolves to .agents/skills (${readdirSync(target).length} skills)`,
  );
  boxDone("skills:link");
} else {
  /** @returns {boolean} True when .claude/skills is a real folder with files. */
  const isRealFolder = () => {
    try {
      return (
        lstatSync(link).isDirectory() &&
        !lstatSync(link).isSymbolicLink() &&
        readdirSync(link).length > 0
      );
    } catch {
      return false;
    }
  };
  const real = isRealFolder();
  if (real) {
    logError(
      ".claude/skills is a real folder with files. Run npm run plugin:install, which merges it first.",
    );
    process.exitCode = 1;
  } else {
    mkdirSync(target, { recursive: true });
    mkdirSync(path.dirname(link), { recursive: true });
    rmSync(link, { recursive: true, force: true });
    if (process.platform === "win32") symlinkSync(target, link, "junction");
    else symlinkSync(path.relative(path.dirname(link), target), link, "dir");
    if (resolvesTo(link, target) && existsSync(link)) {
      logOk(`.claude/skills -> ../.agents/skills (${readdirSync(link).length} skills)`);
      boxDone("skills:link");
    } else {
      logError(".claude/skills does not resolve to .agents/skills");
      process.exitCode = 1;
    }
  }
}
