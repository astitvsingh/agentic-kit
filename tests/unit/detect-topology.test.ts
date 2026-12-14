/** ==============================================================
 * 🧪 Topology detector tests
 * ---------------------------------------------------------------
 * Mode A versus Mode B, package folders, and how tool and
 * reference repositories stay out of the service table.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { detectTopology } from "../../src/index.js";
import { cleanTemp, manifest, tempDir, writeTree } from "./fixtures.js";

afterEach(cleanTemp);

describe("detectTopology", () => {
  it("sees a lone repository as Mode A", () => {
    const root = tempDir();
    writeTree(root, {
      ".git": null,
      "package.json": manifest("solo"),
      "src/index.ts": "",
      tests: null,
    });
    const topology = detectTopology(root);
    expect(topology.mode).toBe("single-repo");
    expect(topology.units).toHaveLength(1);
    expect(topology.units[0]).toMatchObject({ path: ".", packageName: "solo", role: "service" });
    expect(topology.units[0]?.scripts).toEqual(["setup", "check"]);
  });

  it("sees sibling repositories as Mode B and sorts services first", () => {
    const root = tempDir();
    writeTree(root, {
      "com-acme-api/.git": null,
      "com-acme-api/package.json": manifest("@acme/api"),
      "com-acme-web/.git": null,
      "agentic-kit/package.json": manifest("@x/agentic-kit"),
      "legacy-bot/.git": null,
      notes: null,
    });
    const topology = detectTopology(root, { references: ["legacy-bot"] });
    expect(topology.mode).toBe("multi-repo");
    expect(topology.units.map((u) => `${u.role}:${u.path}`)).toEqual([
      "service:com-acme-api",
      "service:com-acme-web",
      "tool:agentic-kit",
      "reference:legacy-bot",
    ]);
  });

  it("honors an agenticKit role in package.json", () => {
    const root = tempDir();
    writeTree(root, {
      "tpl-web/package.json": manifest("tpl-web", { agenticKit: { role: "tool" } }),
      "svc/package.json": manifest("svc"),
    });
    const roles = detectTopology(root).units.map((u) => [u.name, u.role]);
    expect(roles).toEqual([
      ["svc", "service"],
      ["tpl-web", "tool"],
    ]);
  });

  it("reads services/, apps/ and packages/ inside a monorepo", () => {
    const root = tempDir();
    writeTree(root, {
      ".git": null,
      "package.json": manifest("mono"),
      "apps/web/package.json": manifest("web"),
      "packages/core/package.json": manifest("core"),
      "examples/demo/package.json": manifest("demo"),
    });
    const topology = detectTopology(root);
    expect(topology.mode).toBe("multi-repo");
    expect(topology.units.map((u) => u.path)).toEqual(["apps/web", "packages/core"]);
  });

  it("keeps a git-tracked workspace root in Mode B through its nested repositories", () => {
    const root = tempDir();
    writeTree(root, {
      ".git": null,
      "package.json": manifest("workspace"),
      ".agents/rules": null,
      "com-acme-api/.git": null,
      "com-acme-api/package.json": manifest("@acme/api"),
      "agentic-kit/.git": null,
      "agentic-kit/package.json": manifest("@x/agentic-kit"),
      "vendored/package.json": manifest("vendored"),
      "sub/.git": "gitdir: ../.git/modules/sub",
    });
    const topology = detectTopology(root);
    expect(topology.mode).toBe("multi-repo");
    expect(topology.units.map((u) => `${u.role}:${u.path}`)).toEqual([
      "service:com-acme-api",
      "tool:agentic-kit",
    ]);
  });

  it("rejects a missing folder", () => {
    expect(() => detectTopology(path.join(tempDir(), "nope"))).toThrow(/Not a folder/);
  });
});
