/** ==============================================================
 * 🏷️ Unit role
 * ---------------------------------------------------------------
 * How a repository or package in a workspace is treated: product
 * code in the service table, or a local tool or reference repo.
 *
 * HOW TO RUN:
 *   import type { UnitRole } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * `service` units fill the Service & Contract Table. `tool` units
 * (such as `agentic-kit` or `ts-blueprint`) and `reference` units
 * (such as a legacy codebase kept for reading) are listed apart.
 */
export type UnitRole = "service" | "tool" | "reference";
