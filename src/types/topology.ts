/** ==============================================================
 * 🗺️ Topology
 * ---------------------------------------------------------------
 * What the detector found at a workspace root.
 *
 * HOW TO RUN:
 *   import type { Topology } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { TopologyMode } from "./topology-mode.js";
import type { WorkspaceUnit } from "./workspace-unit.js";

/**
 * The workspace shape that `AGENTS.md` describes.
 */
export interface Topology {
  /** Absolute workspace root. */
  readonly root: string;
  /** Mode A or Mode B. */
  readonly mode: TopologyMode;
  /** Every unit found, services first, sorted by path. */
  readonly units: readonly WorkspaceUnit[];
}
