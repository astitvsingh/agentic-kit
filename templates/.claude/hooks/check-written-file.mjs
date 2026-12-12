#!/usr/bin/env node

/** ==============================================================
 * 🔎 Written-file check (Claude Code PostToolUse hook)
 * ---------------------------------------------------------------
 * After Claude Code writes or edits a file, checks it for problems
 * a reviewer would bounce: a new source or script file without the
 * SPDX license header, an obvious secret (private key, token
 * assignment), or an AI attribution line. Exits 2 with the problem
 * on stderr so Claude fixes it; exits 0 otherwise.
 *
 * HOW TO RUN:
 *   (registered in .claude/settings.json under hooks.PostToolUse)
 *   echo '{"tool_input":{"file_path":"src/x.ts"}}' | node .claude/hooks/check-written-file.mjs
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** Extensions that need the license header. */
export const SOURCE = new Set([".ts", ".tsx", ".mts", ".cts", ".js", ".mjs", ".cjs", ".sol"]);

/** Folders whose files are generated or vendored. */
const SKIP = /(^|[\\/])(node_modules|dist|docs|coverage|artifacts|typechain-types)[\\/]/;

/**
 * Lists the problems in one written file.
 *
 * @param {string} file - File path.
 * @param {string} text - File contents.
 * @returns {string[]} Problems, empty when clean.
 */
export function problems(file, text) {
  if (SKIP.test(file)) return [];
  const found = [];
  if (SOURCE.has(path.extname(file)) && !text.slice(0, 2000).includes("SPDX-License-Identifier")) {
    found.push("missing the SPDX-License-Identifier license header");
  }
  if (/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(text)) {
    found.push("contains a private key");
  }
  if (/\b(api[_-]?key|secret|token|password)\s*[:=]\s*["'][A-Za-z0-9_-]{20,}["']/i.test(text)) {
    found.push("looks like it hard-codes a secret");
  }
  if (/Co-Authored-By:.*(Claude|anthropic)|Generated with \[?Claude/i.test(text)) {
    found.push("contains an AI attribution line");
  }
  return found;
}

const isMain = path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url);
if (isMain) {
  let raw = "";
  process.stdin.on("data", (chunk) => (raw += chunk));
  process.stdin.on("end", () => {
    let file = "";
    try {
      file = String(JSON.parse(raw)?.tool_input?.file_path ?? "");
    } catch {
      process.exit(0);
    }
    if (!file || !existsSync(file)) process.exit(0);
    const found = problems(file, readFileSync(file, "utf8"));
    if (found.length > 0) {
      process.stderr.write(`${file}: ${found.join("; ")}. Fix it before continuing.\n`);
      process.exit(2);
    }
    process.exit(0);
  });
}
