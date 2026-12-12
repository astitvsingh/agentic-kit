#!/usr/bin/env node

/** ==============================================================
 * 🛡️ Bash guard (Claude Code PreToolUse hook)
 * ---------------------------------------------------------------
 * Blocks raw tool commands that bypass the repo's `npm run`
 * scripts, and destructive commands, before Claude Code runs them.
 * Reads the hook JSON on stdin and exits 2 with a reason on stderr
 * to block; exits 0 to allow. Read-only git (status, log, diff,
 * show, branch, fetch --prune) always passes.
 *
 * HOW TO RUN:
 *   (registered in .claude/settings.json under hooks.PreToolUse)
 *   echo '{"tool_input":{"command":"npx tsc"}}' | node .claude/hooks/guard-bash.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import path from "node:path";
import { fileURLToPath } from "node:url";

/** Each rule: a pattern on one shell segment and why it is blocked. */
export const RULES = [
  [/^npx\s/, "raw npx: use the matching npm run script"],
  [/^npm\s+(ci|publish)\b/, "npm ci / npm publish: use npm run setup or the release scripts"],
  [/^(pnpm|yarn|bun)\b/, "this workspace uses npm only"],
  [/^git\s+push\b.*\s(--force|-f|--force-with-lease)\b/, "force push"],
  [/^git\s+tag\b/, "raw git tag: use npm run git:tag:version"],
  [/^git\s+(checkout\s+-b|switch\s+-c|flow)\b/, "raw branch commands: use the gf:* scripts"],
  [/^git\s+reset\s+--hard\b/, "git reset --hard discards work"],
  [/^git\s+merge\b.*--squash\b/, "squash merges: pull requests merge with a merge commit"],
  [
    /^rm\s+-[a-z]*r[a-z]*f?\s+(\/|~|\$HOME|\.\.?)(\s|$)/,
    "recursive delete of a root, home or parent folder",
  ],
  [/(curl|wget)\b.*\|\s*(sh|bash)\b/, "piping a download into a shell"],
];

/**
 * Splits a command line into segments at `&&`, `||`, `;` and `|`.
 *
 * @param {string} command - Full command line.
 * @returns {string[]} Trimmed segments.
 */
export function segments(command) {
  return command
    .split(/&&|\|\||;|\n/)
    .flatMap((part) => (/(curl|wget)\b/.test(part) ? [part] : part.split("|")))
    .map((part) => part.trim().replace(/^(sudo|env\s+\S+=\S+)\s+/, ""))
    .filter(Boolean);
}

/**
 * Returns the reason a command is blocked, or null.
 *
 * @param {string} command - Full command line.
 * @returns {string | null} Reason, or null to allow.
 */
export function blockReason(command) {
  for (const segment of segments(command)) {
    for (const [pattern, reason] of RULES) {
      if (pattern.test(segment)) return `${reason} (in: ${segment.slice(0, 80)})`;
    }
  }
  return null;
}

const isMain = path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url);
if (isMain) {
  let raw = "";
  process.stdin.on("data", (chunk) => (raw += chunk));
  process.stdin.on("end", () => {
    let command = "";
    try {
      command = String(JSON.parse(raw)?.tool_input?.command ?? "");
    } catch {
      process.exit(0);
    }
    const reason = blockReason(command);
    if (reason) {
      process.stderr.write(
        `Blocked: ${reason}. Use an npm run or ./.devenv script; if none exists, add one first.\n`,
      );
      process.exit(2);
    }
    process.exit(0);
  });
}
