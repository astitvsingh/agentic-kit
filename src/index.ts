/** ==============================================================
 * 📦 agentic-kit package root
 * ---------------------------------------------------------------
 * Public entry for the dual-agent kit: the topology detector, the
 * AGENTS.md renderer, the installer and the CLI runner.
 *
 * HOW TO RUN:
 *   import { detectTopology, installKit } from "@astitvsingh/agentic-kit";
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Public entry for `@astitvsingh/agentic-kit`.
 *
 * @example
 * ```ts
 * import { installKit } from "@astitvsingh/agentic-kit";
 * installKit({ target: "..", references: ["udawg-game-bot"] });
 * ```
 *
 * @packageDocumentation
 */
export type * from "./types/index.js";
export {
  gateLine,
  GENERATED_MARKER,
  padTable,
  renderAgentsMd,
} from "./agents-md/render-agents-md.js";
export { runCli, USAGE } from "./cli/run-cli.js";
export { copyMissing } from "./install/copy-missing.js";
export { defaultTemplatesDir, installKit } from "./install/install-kit.js";
export { linkSkills, skillsLinked } from "./install/link-skills.js";
export {
  DEFAULT_TOOLS,
  detectTopology,
  PACKAGE_FOLDERS,
  STANDARD_SCRIPTS,
} from "./topology/detect-topology.js";
