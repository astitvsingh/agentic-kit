/** ==============================================================
 * 🔎 Topology detector
 * ---------------------------------------------------------------
 * Inspects a workspace root and decides Mode A (one repository)
 * or Mode B (a folder of sibling repositories, or `services/*`,
 * `apps/*` and `packages/*`). Tool and reference repositories are
 * kept apart from the service table: `agentic-kit` and
 * `ts-blueprint` by default, any name passed in the options, and
 * any unit whose `package.json` sets `"agenticKit": { "role" }`.
 *
 * HOW TO RUN:
 *   import { detectTopology } from "@astitvsingh/agentic-kit";
 *   const topology = detectTopology(process.cwd());
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import type { DetectOptions } from "../types/detect-options.js";
import type { Topology } from "../types/topology.js";
import type { UnitRole } from "../types/unit-role.js";
import type { WorkspaceUnit } from "../types/workspace-unit.js";

/** Tool repositories that never belong in a service table. */
export const DEFAULT_TOOLS: readonly string[] = ["agentic-kit", "ts-blueprint"];

/** Package folders that make a single repository a Mode B workspace. */
export const PACKAGE_FOLDERS: readonly string[] = ["services", "apps", "packages"];

/** The `npm run` scripts listed for each unit when they exist. */
export const STANDARD_SCRIPTS: readonly string[] = ["setup", "check", "verify:quiet", "build"];

const SKIP = new Set(["node_modules", "dist", "docs", "coverage", "templates"]);

/**
 * Reads a `package.json` as a plain record, or `null`.
 *
 * @param dir - Folder that may hold a `package.json`.
 * @returns The parsed object, or `null` when missing or invalid.
 */
function readManifest(dir: string): Record<string, unknown> | null {
  const file = path.join(dir, "package.json");
  if (!existsSync(file)) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(readFileSync(file, "utf8"));
    return parsed !== null && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * Lists the sub-folders of a folder, skipping hidden and build folders.
 *
 * @param dir - Folder to list.
 * @returns Folder names, sorted.
 */
function subfolders(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !entry.name.startsWith(".") && !SKIP.has(entry.name))
    .map((entry) => entry.name)
    .sort();
}

/**
 * Whether a folder looks like a repository or a package.
 *
 * @param dir - Folder to test.
 * @returns True when it has `.git` or `package.json`.
 */
function isUnit(dir: string): boolean {
  return existsSync(path.join(dir, ".git")) || existsSync(path.join(dir, "package.json"));
}

/**
 * Whether a folder is a repository of its own: it has a `.git` folder.
 * A submodule's `.git` file does not count.
 *
 * @param dir - Folder to test.
 * @returns True when `dir/.git` is a directory.
 */
function isNestedRepo(dir: string): boolean {
  const git = path.join(dir, ".git");
  return existsSync(git) && statSync(git).isDirectory();
}

/**
 * Decides a unit's role.
 *
 * @param name - Folder name.
 * @param manifest - Its `package.json`, or `null`.
 * @param tools - Tool names.
 * @param references - Reference names.
 * @returns The role.
 */
function roleOf(
  name: string,
  manifest: Record<string, unknown> | null,
  tools: ReadonlySet<string>,
  references: ReadonlySet<string>,
): UnitRole {
  const flagged = (manifest?.["agenticKit"] as { role?: unknown } | undefined)?.role;
  if (flagged === "tool" || flagged === "reference" || flagged === "service") {
    return flagged;
  }
  if (tools.has(name)) {
    return "tool";
  }
  return references.has(name) ? "reference" : "service";
}

/**
 * Builds one unit from its folder.
 *
 * @param root - Workspace root.
 * @param dir - Unit folder.
 * @param tools - Tool names.
 * @param references - Reference names.
 * @returns The unit.
 */
function toUnit(
  root: string,
  dir: string,
  tools: ReadonlySet<string>,
  references: ReadonlySet<string>,
): WorkspaceUnit {
  const name = path.basename(dir);
  const manifest = readManifest(dir);
  const scriptTable = (manifest?.["scripts"] ?? {}) as Record<string, unknown>;
  const unit: WorkspaceUnit = {
    name,
    path: path.relative(root, dir).split(path.sep).join("/") || ".",
    role: roleOf(name, manifest, tools, references),
    scripts: STANDARD_SCRIPTS.filter((script) => typeof scriptTable[script] === "string"),
    ...(typeof manifest?.["name"] === "string" ? { packageName: manifest["name"] } : {}),
    ...(typeof manifest?.["description"] === "string"
      ? { description: manifest["description"] }
      : {}),
  };
  return unit;
}

/**
 * Detects the topology of a workspace root.
 *
 * A root with sibling repositories or packages is Mode B, even when
 * the root itself has no `package.json`. A root that is itself the
 * only repository is Mode A.
 *
 * @param root - Workspace root.
 * @param options - Extra tool and reference names.
 * @returns The topology, services first.
 * @throws {Error} When the root is not a folder.
 *
 * @example
 * ```ts
 * const { mode, units } = detectTopology("/work/com.udawg", { references: ["udawg-game-bot"] });
 * ```
 */
export function detectTopology(root: string, options: DetectOptions = {}): Topology {
  const absolute = path.resolve(root);
  if (!existsSync(absolute) || !statSync(absolute).isDirectory()) {
    throw new Error(`Not a folder: ${absolute}`);
  }
  const tools = new Set([...DEFAULT_TOOLS, ...(options.tools ?? [])]);
  const references = new Set(options.references ?? []);

  // A root that is itself a repository becomes Mode B through its
  // package folders or through nested repositories (subfolders with
  // their own `.git` folder, which the root's history never holds);
  // a plain workspace folder also counts every sibling unit.
  const rootIsRepo = existsSync(path.join(absolute, ".git"));
  const dirs: string[] = [];
  for (const name of subfolders(absolute)) {
    const dir = path.join(absolute, name);
    if (PACKAGE_FOLDERS.includes(name)) {
      dirs.push(
        ...subfolders(dir)
          .map((child) => path.join(dir, child))
          .filter(isUnit),
      );
    } else if (rootIsRepo ? isNestedRepo(dir) : isUnit(dir)) {
      dirs.push(dir);
    }
  }

  const rank = (unit: WorkspaceUnit): number =>
    unit.role === "service" ? 0 : unit.role === "tool" ? 1 : 2;
  if (dirs.length === 0) {
    // In Mode A the root is the subject itself, so name lists never demote it.
    const none = new Set<string>();
    return { root: absolute, mode: "single-repo", units: [toUnit(absolute, absolute, none, none)] };
  }
  const units = dirs
    .map((dir) => toUnit(absolute, dir, tools, references))
    .sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path));
  return { root: absolute, mode: "multi-repo", units };
}
