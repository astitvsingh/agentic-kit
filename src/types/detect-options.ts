/** ==============================================================
 * ⚙️ Detect options
 * ---------------------------------------------------------------
 * Options for `detectTopology`.
 *
 * HOW TO RUN:
 *   import type { DetectOptions } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Extra classification for units the detector cannot tell apart.
 */
export interface DetectOptions {
  /** Folder names to treat as tools. Adds to `agentic-kit` and `ts-blueprint`. */
  readonly tools?: readonly string[];
  /** Folder names to treat as reference repositories. */
  readonly references?: readonly string[];
}
