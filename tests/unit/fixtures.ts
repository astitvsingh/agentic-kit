/** ==============================================================
 * 🧪 Test fixtures
 * ---------------------------------------------------------------
 * Builds throwaway workspaces in the OS temp folder for the
 * detector and installer tests, and removes them afterwards.
 *
 * HOW TO RUN:
 *   (imported by tests/unit/*.test.ts)
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

/** Temp folders made by `tempDir`, removed by `cleanTemp`. */
const made: string[] = [];

/**
 * Makes an empty temp folder.
 *
 * @returns Absolute path.
 */
export function tempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "agentic-kit-"));
  made.push(dir);
  return dir;
}

/**
 * Removes every temp folder made so far.
 */
export function cleanTemp(): void {
  for (const dir of made.splice(0)) rmSync(dir, { recursive: true, force: true });
}

/**
 * Writes files under a root, creating folders.
 *
 * @param root - Root folder.
 * @param files - Relative path to contents; `null` makes an empty folder.
 */
export function writeTree(root: string, files: Record<string, string | null>): void {
  for (const [rel, text] of Object.entries(files)) {
    const full = path.join(root, rel);
    if (text === null) {
      mkdirSync(full, { recursive: true });
    } else {
      mkdirSync(path.dirname(full), { recursive: true });
      writeFileSync(full, text);
    }
  }
}

/**
 * A `package.json` body.
 *
 * @param name - Package name.
 * @param extra - Extra fields.
 * @returns JSON text.
 */
export function manifest(name: string, extra: Record<string, unknown> = {}): string {
  return JSON.stringify({
    name,
    description: `${name} package`,
    scripts: { check: "x", setup: "x" },
    ...extra,
  });
}
