/** ==============================================================
 * ⚙️ Install options
 * ---------------------------------------------------------------
 * Options for `installKit`.
 *
 * HOW TO RUN:
 *   import type { InstallOptions } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { DetectOptions } from "./detect-options.js";

/**
 * Where and how to install the kit.
 */
export interface InstallOptions extends DetectOptions {
  /** Workspace or repository root to install into. */
  readonly target: string;
  /** Kit templates folder. Defaults to the package's own `templates/`. */
  readonly templatesDir?: string;
  /** Report what would change and write nothing. */
  readonly dryRun?: boolean;
}
