#!/usr/bin/env node
/** ==============================================================
 * 🖥️ agentic-kit CLI
 * ---------------------------------------------------------------
 * The `agentic-kit` command. `install` puts the kit into a target
 * workspace or repository, `detect` prints the topology, and
 * `--dry-run` reports without writing. Exits 1 on any error.
 *
 * HOW TO RUN:
 *   agentic-kit install --target .. --reference udawg-game-bot
 *   agentic-kit detect --target .. --json
 *   npm run plugin:install -- --target ..
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { runCli } from "./cli/run-cli.js";

const self = realpathSync(fileURLToPath(import.meta.url));
const invoked = process.argv[1] ? realpathSync(process.argv[1]) : "";
if (self === invoked) {
  process.exitCode = runCli(process.argv.slice(2), (line) => process.stdout.write(`${line}\n`));
}
