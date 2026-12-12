/** ==============================================================
 * 📦 Workspace unit
 * ---------------------------------------------------------------
 * One repository or package the topology detector found.
 *
 * HOW TO RUN:
 *   import type { WorkspaceUnit } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import type { UnitRole } from "./unit-role.js";

/**
 * A repository or package inside the workspace.
 */
export interface WorkspaceUnit {
  /** Folder name, such as `com-udawg-api`. */
  readonly name: string;
  /** Path from the workspace root, with `/` separators. */
  readonly path: string;
  /** How the unit is treated. */
  readonly role: UnitRole;
  /** `package.json` `name`, when there is one. */
  readonly packageName?: string;
  /** `package.json` `description`, when there is one. */
  readonly description?: string;
  /** The verified `npm run` scripts it has, out of the standard set. */
  readonly scripts: readonly string[];
}
