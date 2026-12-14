/** ==============================================================
 * 🧪 Installer and AGENTS.md tests
 * ---------------------------------------------------------------
 * The installer copies only missing files, keeps a project's own
 * overlay, links `.claude/skills`, merges a real skills folder,
 * and is idempotent. The renderer stays within the startup budget.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readFileSync, realpathSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  detectTopology,
  GENERATED_MARKER,
  installKit,
  gateLine,
  renderAgentsMd,
  runCli,
  skillsLinked,
} from "../../src/index.js";
import { cleanTemp, manifest, tempDir, writeTree } from "./fixtures.js";

afterEach(cleanTemp);

/**
 * A minimal templates folder.
 *
 * @returns Its path.
 */
function templates(): string {
  const dir = tempDir();
  writeTree(dir, {
    ".agents/HANDOFF.log": "# header\n",
    ".agents/skills/alpha/SKILL.md": "---\nname: alpha\n---\n",
    ".claude/agents/explorer.md": "kit explorer\n",
    ".claude/settings.json": "{}\n",
  });
  return dir;
}

describe("installKit", () => {
  it("installs, links skills and is idempotent", () => {
    const target = tempDir();
    writeTree(target, { "svc/package.json": manifest("svc") });
    const first = installKit({ target, templatesDir: templates() });
    expect(first.created).toEqual([
      ".agents/HANDOFF.log",
      ".agents/skills/alpha/SKILL.md",
      ".claude/agents/explorer.md",
      ".claude/settings.json",
      "AGENTS.md",
    ]);
    expect(first.skillsLink).toBe("created");
    expect(
      skillsLinked(path.join(target, ".claude/skills"), path.join(target, ".agents/skills")),
    ).toBe(true);
    expect(readFileSync(path.join(target, "AGENTS.md"), "utf8")).toContain("`svc`");

    const second = installKit({ target, templatesDir: templates() });
    expect(second.created).toEqual([]);
    expect(second.skillsLink).toBe("exists");
  });

  it("keeps the project's own files and AGENTS.md", () => {
    const target = tempDir();
    writeTree(target, { ".claude/settings.json": '{"mine":true}\n', "AGENTS.md": "# Mine\n" });
    const result = installKit({ target, templatesDir: templates() });
    expect(result.kept).toEqual([".claude/settings.json", "AGENTS.md"]);
    expect(readFileSync(path.join(target, ".claude/settings.json"), "utf8")).toContain("mine");
    expect(readFileSync(path.join(target, "AGENTS.md"), "utf8")).toBe("# Mine\n");
  });

  it("moves a real .claude/skills folder into .agents/skills", () => {
    const target = tempDir();
    writeTree(target, { ".claude/skills/project-only/SKILL.md": "---\nname: project-only\n---\n" });
    const result = installKit({ target, templatesDir: templates() });
    expect(result.movedSkills).toEqual(["project-only"]);
    expect(existsSync(path.join(target, ".agents/skills/project-only/SKILL.md"))).toBe(true);
    expect(realpathSync(path.join(target, ".claude/skills/alpha"))).toBe(
      realpathSync(path.join(target, ".agents/skills/alpha")),
    );
  });

  it("refuses to merge two skills with the same name", () => {
    const target = tempDir();
    writeTree(target, {
      ".claude/skills/alpha/SKILL.md": "mine\n",
      ".agents/skills/alpha/SKILL.md": "kit\n",
    });
    expect(() => installKit({ target, templatesDir: templates() })).toThrow(/both exist/);
  });

  it("writes nothing in a dry run", () => {
    const target = tempDir();
    const result = installKit({ target, templatesDir: templates(), dryRun: true });
    expect(result.created).toContain("AGENTS.md");
    expect(result.skillsLink).toBe("planned");
    expect(existsSync(path.join(target, "AGENTS.md"))).toBe(false);
  });
});

describe("renderAgentsMd", () => {
  it("starts with the marker and stays under 60 lines for 20 units", () => {
    const root = tempDir();
    const files: Record<string, string | null> = { "agentic-kit/.git": null };
    for (let i = 0; i < 20; i += 1)
      files[`svc-${String(i).padStart(2, "0")}/package.json`] = manifest(`s${String(i)}`);
    writeTree(root, files);
    const text = renderAgentsMd(detectTopology(root));
    expect(text.startsWith(GENERATED_MARKER)).toBe(true);
    expect(text.trimEnd().split("\n").length).toBeLessThan(60);
    expect(text).toContain("`agentic-kit` (tool)");
    expect(text).toContain("Mode B");
    expect(text).toContain("npm run gh:tls:check");
    expect(text).toContain(".agents/rules/gh-proxied-shell.md");
  });
});

describe("runCli", () => {
  it("prints usage and fails without a command", () => {
    const out: string[] = [];
    expect(runCli([], (line) => out.push(line))).toBe(1);
    expect(out.join("\n")).toContain("Usage: agentic-kit");
  });

  it("detects and dry-runs an install", () => {
    const target = tempDir();
    writeTree(target, { "svc/package.json": manifest("svc") });
    const out: string[] = [];
    expect(runCli(["detect", "--target", target, "--json"], (line) => out.push(line))).toBe(0);
    expect(JSON.parse(out.join("\n"))).toMatchObject({ mode: "multi-repo" });
    out.length = 0;
    expect(runCli(["install", "--target", target, "--dry-run"], (line) => out.push(line))).toBe(0);
    expect(out.join("\n")).toContain("would create AGENTS.md");
  });

  it("reports an error with exit 1", () => {
    const out: string[] = [];
    expect(
      runCli(["detect", "--target", path.join(tempDir(), "missing")], (l) => out.push(l)),
    ).toBe(1);
    expect(out[0]).toMatch(/^agentic-kit: Not a folder/);
  });
});

describe("gateLine", () => {
  const unit = (name: string, scripts: string[]): WorkspaceUnit => ({
    name,
    path: name,
    role: "service",
    scripts,
  });

  it("names verify:quiet only when every unit has it", () => {
    expect(gateLine([unit("a", ["verify:quiet"])])).toContain("runs the gate and prints only");
    expect(gateLine([unit("a", ["check"])])).toContain("No unit has `verify:quiet` yet");
    const mixed = gateLine([unit("a", ["verify:quiet"]), unit("b", ["check"])]);
    expect(mixed).toContain("`b` lack it");
    expect(mixed).not.toContain("`a`");
  });
});
