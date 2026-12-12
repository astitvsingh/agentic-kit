/** ==============================================================
 * 🧾 Install result
 * ---------------------------------------------------------------
 * What `installKit` did, path by path.
 *
 * HOW TO RUN:
 *   import type { InstallResult } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { Topology } from "./topology.js";

/**
 * Paths are relative to the target, with `/` separators.
 */
export interface InstallResult {
  /** Files the install wrote. */
  readonly created: readonly string[];
  /** Files that already existed and were kept as they are. */
  readonly kept: readonly string[];
  /** What happened to `.claude/skills`. */
  readonly skillsLink: "created" | "exists" | "planned";
  /** Skills moved from a real `.claude/skills` folder into `.agents/skills`. */
  readonly movedSkills: readonly string[];
  /** The topology `AGENTS.md` was rendered from. */
  readonly topology: Topology;
}
