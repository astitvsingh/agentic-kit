/** ==============================================================
 * 🧰 Kit installer
 * ---------------------------------------------------------------
 * Installs the kit into a workspace or repository, idempotently:
 * copies the missing `templates/` files (never overwriting the
 * project's own), renders a topology-aware `AGENTS.md` (rewritten
 * only while it still carries the generated marker), links
 * `.claude/skills` to `../.agents/skills`, and starts
 * `.agents/HANDOFF.log`. A second run changes nothing unless the
 * topology changed.
 *
 * HOW TO RUN:
 *   import { installKit } from "@astitvsingh/agentic-kit";
 *   installKit({ target: "..", references: ["udawg-game-bot"] });
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GENERATED_MARKER, renderAgentsMd } from "../agents-md/render-agents-md.js";
import { detectTopology } from "../topology/detect-topology.js";
import type { InstallOptions } from "../types/install-options.js";
import type { InstallResult } from "../types/install-result.js";
import { copyMissing } from "./copy-missing.js";
import { linkSkills } from "./link-skills.js";

/**
 * The package's own `templates/` folder, from `dist/install/` or `src/install/`.
 *
 * @returns Absolute path.
 */
export function defaultTemplatesDir(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "templates");
}

/**
 * Installs the kit.
 *
 * @param options - Target, templates and detector options.
 * @returns What was created, kept and linked.
 * @throws {Error} When the target or templates folder is missing.
 *
 * @example
 * ```ts
 * const result = installKit({ target: "/work/com.udawg", dryRun: true });
 * console.log(result.created);
 * ```
 */
export function installKit(options: InstallOptions): InstallResult {
  const target = path.resolve(options.target);
  const templates = path.resolve(options.templatesDir ?? defaultTemplatesDir());
  const dryRun = options.dryRun === true;
  if (!existsSync(templates)) {
    throw new Error(`No templates folder at ${templates}`);
  }
  const topology = detectTopology(target, options);

  const { created, kept } = copyMissing(templates, target, dryRun);

  const agentsFile = path.join(target, "AGENTS.md");
  const agentsText = renderAgentsMd(topology);
  if (!existsSync(agentsFile)) {
    created.push("AGENTS.md");
    if (!dryRun) writeFileSync(agentsFile, agentsText);
  } else {
    const current = readFileSync(agentsFile, "utf8").replace(/\r\n/g, "\n");
    if (current.startsWith(GENERATED_MARKER) && current !== agentsText) {
      created.push("AGENTS.md");
      if (!dryRun) writeFileSync(agentsFile, agentsText);
    } else {
      kept.push("AGENTS.md");
    }
  }

  // `.agents/HANDOFF.log` ships in templates/, so copyMissing starts it.
  const link = linkSkills(target, dryRun);
  return {
    created: created.sort(),
    kept: kept.sort(),
    skillsLink: link.status,
    movedSkills: link.moved,
    topology,
  };
}
