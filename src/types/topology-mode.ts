/** ==============================================================
 * 🧭 Topology mode
 * ---------------------------------------------------------------
 * Whether a workspace is one repository (Mode A) or a folder of
 * sibling repositories and packages (Mode B).
 *
 * HOW TO RUN:
 *   import type { TopologyMode } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * `single-repo` is Mode A: one repository at the root. `multi-repo`
 * is Mode B: a workspace of sibling repositories or `services/*`,
 * `apps/*` and `packages/*` folders.
 */
export type TopologyMode = "single-repo" | "multi-repo";
