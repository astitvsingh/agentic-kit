#!/usr/bin/env node

/** ==============================================================
 * 🤫 Quiet verify
 * ---------------------------------------------------------------
 * Runs `npm run check` with its output captured. On success it
 * prints one line; on failure it prints only the failing step and
 * the last 80 lines of output, then exits with the gate's code.
 * Agents use it so a passing gate costs almost no context.
 *
 * HOW TO RUN:
 *   npm run verify:quiet
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `verify:quiet` — the full gate, failures only.
 *
 * @module verify-quiet
 *
 * @example
 * //   npm run verify:quiet
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { logError, logOk, readPackageIdentity, repoRoot } from "../../lib/tool-lib.mjs";

/**
 * Picks the failing step and the tail of the output.
 *
 * @param {string} output - Combined stdout and stderr.
 * @param {number} [tail] - Lines to keep.
 * @returns {{ step: string | null, lines: string[] }} Failure summary.
 */
export function summarizeFailure(output, tail = 80) {
  const lines = output.replace(/\r\n/g, "\n").split("\n");
  const marker = lines.map((line) => line.match(/check failed at (\S+)/)).find(Boolean);
  return {
    step: marker ? marker[1] : null,
    lines: lines.filter((l) => !/^npm notice/.test(l)).slice(-tail),
  };
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const { name, version } = readPackageIdentity();
  const result = spawnSync("npm run check", {
    cwd: repoRoot,
    shell: true,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
  if (result.status === 0) {
    logOk(`verify:quiet passed for ${name}@${version}`);
  } else {
    const { step, lines } = summarizeFailure(`${result.stdout ?? ""}\n${result.stderr ?? ""}`);
    process.stdout.write(`${lines.join("\n")}\n`);
    logError(`verify:quiet failed${step ? ` at ${step}` : ""} for ${name}@${version}`);
    process.exitCode = result.status ?? 1;
  }
}
