#!/usr/bin/env node

/** ==============================================================
 * 📋 Open pull requests
 * ---------------------------------------------------------------
 * Lists this repo's open pull requests in one compact line each:
 * number, base and head, author, CI state, review state, age and
 * title. Read-only. `--json` prints the raw list.
 *
 * HOW TO RUN:
 *   npm run gh:pr:list
 *   npm run gh:pr:list -- --json
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `gh:pr:list` — open pull requests, one line each.
 *
 * @module gh-pr-list
 *
 * @example
 * //   npm run gh:pr:list
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  boxBanner,
  boxDone,
  forwardedArgs,
  logError,
  logInfo,
  logSkip,
  run,
} from "../../../lib/tool-lib.mjs";

/**
 * Summarizes a PR's checks.
 *
 * @param {{ status?: string, conclusion?: string, state?: string }[]} rollup - statusCheckRollup.
 * @returns {string} green, failing, pending or none.
 */
export function ciState(rollup) {
  if (!rollup?.length) return "none";
  const states = rollup.map((c) => (c.conclusion || c.state || c.status || "").toUpperCase());
  if (states.some((s) => ["FAILURE", "ERROR", "CANCELLED", "TIMED_OUT"].includes(s)))
    return "failing";
  if (states.every((s) => ["SUCCESS", "NEUTRAL", "SKIPPED"].includes(s))) return "green";
  return "pending";
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  boxBanner("📋 gh:pr:list");
  const fields =
    "number,title,author,baseRefName,headRefName,createdAt,reviewDecision,statusCheckRollup,isDraft";
  let prs = [];
  try {
    prs = JSON.parse(
      run(`gh pr list --state open --limit 100 --json ${fields}`, { inherit: false }),
    );
  } catch {
    logError("Could not list pull requests (is gh authenticated?).");
    process.exit(1);
  }
  if (forwardedArgs().includes("--json")) {
    process.stdout.write(`${JSON.stringify(prs, null, 2)}\n`);
  } else if (prs.length === 0) {
    logSkip("No open pull requests.");
  } else {
    for (const pr of prs) {
      const days = Math.floor((Date.now() - Date.parse(pr.createdAt)) / 86_400_000);
      const draft = pr.isDraft ? " draft" : "";
      logInfo(
        `#${pr.number} [${pr.baseRefName} ← ${pr.headRefName}] ${pr.author?.login ?? "?"} ci=${ciState(pr.statusCheckRollup)} review=${pr.reviewDecision || "NONE"} ${days}d${draft} — ${pr.title}`,
      );
    }
  }
  boxDone(`gh:pr:list (${prs.length})`);
}
