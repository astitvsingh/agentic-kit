#!/usr/bin/env node

/** ==============================================================
 * ⚠️ Deprecate reservation
 * ---------------------------------------------------------------
 * Marks the name-reservation publishes (`0.0.0` and any `0.0.0-*`
 * prerelease, such as `0.0.0-stage`) as deprecated once a real
 * release (>=0.1.0) exists on npm. Confirms interactively unless you
 * pass `-y`. Refuses while latest is still a reservation version so
 * you do not deprecate the only published version by mistake, and
 * skips versions that are already deprecated.
 *
 * HOW TO RUN:
 *   npm run npm:deprecate:reservation
 *   node .devenv/tools/npm/publish/deprecate-reservation.mjs
 *   node .devenv/tools/npm/publish/deprecate-reservation.mjs -y
 *
 * ---------------------------------------------------------------
 * Copyright 2025-2026 © Astitv Singh <https://github.com/astitvsingh>.
 * Author: Astitv Singh <https://github.com/astitvsingh>
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * npm script `npm:deprecate:reservation` — deprecate name-reservation `0.0.0` and `0.0.0-*`.
 *
 * @module npm-deprecate-reservation
 *
 * @example
 * // After a real release is on npm:
 * //   npm run npm:deprecate:reservation
 */

import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  askYesNo,
  boxBanner,
  boxDone,
  hasYesFlag,
  isInteractive,
  logError,
  logGo,
  logInfo,
  logOk,
  logSkip,
  readPackageIdentity,
  readPublishedVersion,
  requireNpmWhoami,
  run,
} from "../../../lib/tool-lib.mjs";

/** @type {string} Semver used only to reserve the scoped name. */
const RESERVATION_VERSION = "0.0.0";

/** @type {string} Message installers see for the deprecated reservation. */
const DEPRECATE_REASON =
  "Name-reservation scaffold only. Install a released version (>=0.1.0), not 0.0.0 or a 0.0.0-* prerelease.";

/**
 * Tells whether a version is the reservation or one of its prereleases.
 *
 * @param {string} version - A semver string from the registry.
 * @returns {boolean} True for `0.0.0` and `0.0.0-*`.
 *
 * @example
 * isReservationVersion("0.0.0-stage"); // true
 */
export function isReservationVersion(version) {
  return version === RESERVATION_VERSION || version.startsWith(`${RESERVATION_VERSION}-`);
}

/**
 * Picks the reservation versions that still need a deprecation.
 *
 * @param {string[]} versions - Every version the registry lists.
 * @param {Record<string, string>} deprecated - Version to its current deprecation message.
 * @returns {string[]} Reservation versions without a deprecation, in registry order.
 *
 * @example
 * reservationTargets(["0.0.0-stage", "0.0.0", "0.1.0"], { "0.0.0": "x" }); // ["0.0.0-stage"]
 */
export function reservationTargets(versions, deprecated) {
  return versions.filter((version) => isReservationVersion(version) && !deprecated[version]);
}

/**
 * Reads every published version and its deprecation message.
 *
 * @param {string} name - Package name.
 * @returns {{ versions: string[], deprecated: Record<string, string> }} Registry view.
 */
function readRegistryVersions(name) {
  const parse = (text) => (text ? JSON.parse(text) : null);
  const list = parse(run(`npm view "${name}" versions --json`, { inherit: false }));
  const versions = Array.isArray(list) ? list : list ? [list] : [];
  /** @type {Record<string, string>} */
  const deprecated = {};
  for (const version of versions.filter(isReservationVersion)) {
    const message = parse(
      run(`npm view "${name}@${version}" deprecated --json`, { inherit: false }),
    );
    if (typeof message === "string" && message) deprecated[version] = message;
  }
  return { versions, deprecated };
}

/**
 * Deprecates the reservation versions when a newer release is already published.
 *
 * @returns {Promise<void>}
 */
async function main() {
  const { name, version } = readPackageIdentity();
  boxBanner(`▶️  npm:deprecate:reservation — ${name}@${version}`);
  logInfo(`Reservation target: ${name}@${RESERVATION_VERSION}`);

  const user = requireNpmWhoami();
  logOk(`npm whoami: ${user}`);

  const { versions, deprecated } = readRegistryVersions(name);
  if (!versions.some(isReservationVersion)) {
    logSkip(`${name} has no reservation version on npm; nothing to deprecate.`);
    process.exitCode = 0;
    return;
  }

  const latest = readPublishedVersion(name);
  if (!latest) {
    logError(`Could not read latest version for ${name}.`);
    process.exitCode = 1;
    return;
  }
  logInfo(`Registry latest: ${latest}`);

  if (isReservationVersion(latest)) {
    logError(
      `Latest on npm is still ${latest}. Publish a real release (>=0.1.0) first, then re-run.`,
    );
    process.exitCode = 1;
    return;
  }

  const targets = reservationTargets(versions, deprecated);
  if (targets.length === 0) {
    logSkip("Every reservation version is already deprecated.");
    process.exitCode = 0;
    return;
  }
  const specs = targets.map((version) => `${name}@${version}`);

  const autoYes = hasYesFlag();
  if (!autoYes) {
    if (!isInteractive()) {
      logError("Refusing without a TTY. Re-run interactively or pass -y.");
      process.exitCode = 1;
      return;
    }
    const confirmed = await askYesNo(
      `Deprecate ${specs.join(", ")} with reason: "${DEPRECATE_REASON}"?`,
      false,
    );
    if (!confirmed) {
      logSkip("Deprecate cancelled by user.");
      process.exitCode = 0;
      return;
    }
  }

  for (const spec of specs) {
    logGo(`Deprecating ${spec}…`);
    run(`npm deprecate "${spec}" "${DEPRECATE_REASON}"`);
    logOk(`Deprecated ${spec}.`);
  }
  logInfo(`Verify: npm view ${name}@${RESERVATION_VERSION} deprecated`);
  boxDone("npm:deprecate:reservation");
  process.exitCode = 0;
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    logError(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  });
}
