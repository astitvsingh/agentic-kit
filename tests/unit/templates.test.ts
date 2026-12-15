/** ==============================================================
 * 🧪 Kit content tests
 * ---------------------------------------------------------------
 * Keeps the shipped content honest: startup files under their line
 * budgets, 16 skills with trigger descriptions, 9 subagents with a
 * valid pinned model and effort, workflows mirrored as commands,
 * and the repo's own dogfooded copy in step with `templates/`.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const tpl = path.join(repo, "templates");
const lines = (file: string): number => readFileSync(file, "utf8").trimEnd().split("\n").length;
const front = (file: string): Record<string, string> => {
  const match = /^---\n([\s\S]*?)\n---/.exec(readFileSync(file, "utf8").replace(/\r\n/g, "\n"));
  const out: Record<string, string> = {};
  for (const line of (match?.[1] ?? "").split("\n")) {
    const at = line.indexOf(":");
    if (at > 0) out[line.slice(0, at).trim()] = line.slice(at + 1).trim();
  }
  return out;
};

/**
 * Lists files under a folder, relative, with `/` separators.
 *
 * @param dir - Folder.
 * @returns Sorted relative paths.
 */
function files(dir: string): string[] {
  const out: string[] = [];
  const walk = (rel: string): void => {
    for (const name of readdirSync(path.join(dir, rel))) {
      const child = rel ? `${rel}/${name}` : name;
      if (statSync(path.join(dir, child)).isDirectory()) walk(child);
      else out.push(child);
    }
  };
  walk("");
  return out.sort();
}

describe("startup budgets", () => {
  it("keeps CLAUDE.md, the core rule and every SKILL.md small", () => {
    expect(lines(path.join(tpl, ".claude/CLAUDE.md"))).toBeLessThan(40);
    expect(lines(path.join(tpl, ".agents/rules/core-standards.md"))).toBeLessThan(35);
    expect(lines(path.join(tpl, ".agents/rules/gh-proxied-shell.md"))).toBeLessThan(35);
    expect(lines(path.join(tpl, ".agents/rules/coordination.md"))).toBeLessThan(35);
    for (const skill of readdirSync(path.join(tpl, ".agents/skills"))) {
      expect(lines(path.join(tpl, ".agents/skills", skill, "SKILL.md")), skill).toBeLessThan(45);
    }
  });

  it("keeps the dogfooded AGENTS.md under 60 lines", () => {
    expect(lines(path.join(repo, "AGENTS.md"))).toBeLessThan(60);
  });
});

describe("skills", () => {
  it("ships 69 skills whose names match their folders", () => {
    const skills = readdirSync(path.join(tpl, ".agents/skills")).sort();
    expect(skills).toHaveLength(69);
    for (const skill of skills) {
      const meta = front(path.join(tpl, ".agents/skills", skill, "SKILL.md"));
      expect(meta["name"]).toBe(skill);
      expect(meta["description"]?.startsWith("Use ")).toBe(true);
    }
  });
});

describe("catalog and advice rule", () => {
  it("lists every skill in CATALOG.md exactly once", () => {
    const listed = readFileSync(path.join(tpl, ".agents/CATALOG.md"), "utf8")
      .split("\n")
      .filter((row) => row.startsWith("| ") && !row.startsWith("| Department"))
      .flatMap((row) =>
        [...(row.split("|")[2] ?? "").matchAll(/`([a-z0-9-]+)`/g)].map((m) => m[1]),
      );
    const skills = readdirSync(path.join(tpl, ".agents/skills")).sort();
    expect([...listed].sort()).toEqual(skills);
  });

  it("opens every legal, tax, accounting, compliance and finance skill with a disclaimer", () => {
    const advice = /^(legal|tax|acct|fin|compliance)-/;
    for (const skill of readdirSync(path.join(tpl, ".agents/skills")).filter((s) =>
      advice.test(s),
    )) {
      const text = readFileSync(path.join(tpl, ".agents/skills", skill, "SKILL.md"), "utf8");
      expect(text, skill).toMatch(/\*\*Not [a-z ,]+advice\.\*\*/);
      expect(text, skill).toContain(".agents/rules/professional-advice.md");
    }
  });
});

describe("subagents", () => {
  const pins: Record<string, [string, string]> = {
    explorer: ["haiku", "low"],
    "log-sifter": ["haiku", "low"],
    "dep-mapper": ["haiku", "low"],
    "diff-reviewer": ["sonnet", "medium"],
    "test-writer": ["sonnet", "medium"],
    "media-pipeline": ["sonnet", "medium"],
    "security-auditor": ["opus", "medium"],
    "reverse-engineer": ["opus", "medium"],
    architect: ["opus", "high"],
    "chief-of-staff": ["sonnet", "medium"],
    "sales-rep": ["sonnet", "medium"],
    marketer: ["sonnet", "medium"],
    "ad-buyer": ["sonnet", "medium"],
    bookkeeper: ["sonnet", "medium"],
    "finance-analyst": ["opus", "medium"],
    "bizdev-lead": ["sonnet", "medium"],
    "legal-researcher": ["opus", "medium"],
    "tax-researcher": ["opus", "medium"],
    "support-agent": ["haiku", "low"],
    "writers-room": ["sonnet", "medium"],
    "film-crew": ["sonnet", "medium"],
  };

  it("pins model and effort on all 21 and never xhigh", () => {
    const agents = readdirSync(path.join(tpl, ".claude/agents")).map((f) => f.replace(/\.md$/, ""));
    expect(agents.sort()).toEqual(Object.keys(pins).sort());
    for (const [name, [model, effort]] of Object.entries(pins)) {
      const file = path.join(tpl, ".claude/agents", `${name}.md`);
      expect(front(file)).toMatchObject({ name, model, effort });
      expect(readFileSync(file, "utf8")).not.toMatch(/xhigh|manager|junior|senior/i);
    }
  });
});

describe("workflows and settings", () => {
  it("mirrors every Antigravity workflow as a Claude command", () => {
    const flows = readdirSync(path.join(tpl, ".agents/workflows")).sort();
    expect(flows).toEqual(["audit.md", "handoff.md", "ship.md"]);
    for (const flow of flows) {
      expect(readFileSync(path.join(tpl, ".claude/commands", flow), "utf8")).toBe(
        readFileSync(path.join(tpl, ".agents/workflows", flow), "utf8"),
      );
    }
  });

  it("ships five routines with a README", () => {
    expect(readdirSync(path.join(tpl, ".agents/routines")).sort()).toHaveLength(6);
  });

  it("pins sonnet/medium and turns attribution off", () => {
    const settings = JSON.parse(
      readFileSync(path.join(tpl, ".claude/settings.json"), "utf8"),
    ) as Record<string, unknown>;
    expect(settings).toMatchObject({
      model: "sonnet",
      effortLevel: "medium",
      env: { MAX_THINKING_TOKENS: "10000" },
      attribution: { commit: "", pr: "", sessionUrl: false },
    });
  });
});

describe("dogfooding", () => {
  it("keeps the repo root in step with templates/", () => {
    for (const rel of files(tpl)) {
      const own = path.join(repo, rel);
      expect(existsSync(own), rel).toBe(true);
      expect(readFileSync(own, "utf8"), rel).toBe(readFileSync(path.join(tpl, rel), "utf8"));
    }
  });
});
