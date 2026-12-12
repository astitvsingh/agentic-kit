/** ==============================================================
 * 📝 AGENTS.md renderer
 * ---------------------------------------------------------------
 * Renders the topology-aware `AGENTS.md` that Claude Code and
 * Antigravity both read first: the mode, a compact Service &
 * Contract Table, the tool and reference repositories, the
 * verified `npm run` commands, a routing map and the cross-agent
 * rules. The output stays under 60 lines for a workspace of up to
 * about 20 units, so it costs little context at startup.
 *
 * HOW TO RUN:
 *   import { renderAgentsMd } from "@astitvsingh/agentic-kit";
 *   const text = renderAgentsMd(detectTopology(process.cwd()));
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import path from "node:path";
import type { Topology } from "../types/topology.js";
import type { WorkspaceUnit } from "../types/workspace-unit.js";

/** First line of a generated file. The installer only rewrites files that carry it. */
export const GENERATED_MARKER =
  "<!-- agentic-kit:generated (edit .agents/ or rerun npm run plugin:install) -->";

/**
 * Escapes a table cell.
 *
 * @param text - Cell text.
 * @returns Text safe inside a Markdown table.
 */
function cell(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\s+/g, " ").trim();
}

/**
 * Visible width of a cell, counting each grapheme once.
 *
 * @param text - Cell text.
 * @returns Width in characters.
 */
function width(text: string): number {
  return Array.from(new Intl.Segmenter().segment(text)).length;
}

/**
 * Pads a Markdown table the way Prettier does, so a formatted file
 * stays byte-identical to a fresh render.
 *
 * @param rows - Header row, then body rows, as cells.
 * @returns Table lines.
 */
export function padTable(rows: readonly (readonly string[])[]): string[] {
  const widths = (rows[0] ?? []).map((_, col) =>
    Math.max(3, ...rows.map((row) => width(row[col] ?? ""))),
  );
  const line = (row: readonly string[]): string =>
    `| ${row.map((text, col) => text + " ".repeat((widths[col] ?? 0) - width(text))).join(" | ")} |`;
  const [head, ...body] = rows;
  return [
    line(head ?? []),
    `| ${widths.map((w) => `:${"-".repeat(w - 1)}`).join(" | ")} |`,
    ...body.map(line),
  ];
}

/**
 * Renders the service table rows.
 *
 * @param units - Service units.
 * @returns Table lines.
 */
function serviceRows(units: readonly WorkspaceUnit[]): string[] {
  const rows = units.map((unit) => {
    const pkg = unit.packageName ? `\`${unit.packageName}\`` : "—";
    const scripts = unit.scripts.length > 0 ? unit.scripts.map((s) => `\`${s}\``).join(" ") : "—";
    const about =
      cell(unit.description ?? "")
        .slice(0, 90)
        .trim() || "—";
    return [`\`${unit.path}\``, pkg, scripts, about];
  });
  return padTable([["Unit", "Package", "Scripts", "Contract / purpose"], ...rows]);
}

/**
 * Says how to run the quiet gate, falling back to `check` for units
 * that have no `verify:quiet` script yet.
 *
 * @param units - Service units.
 * @returns One Markdown bullet.
 */
export function gateLine(units: readonly WorkspaceUnit[]): string {
  const missing = units.filter((unit) => !unit.scripts.includes("verify:quiet"));
  if (missing.length === 0)
    return "- `npm run verify:quiet` runs the gate and prints only failures.";
  if (missing.length === units.length)
    return "- No unit has `verify:quiet` yet, so I run `npm run check` and report only the failing steps.";
  const names = missing.map((unit) => `\`${unit.path}\``).join(", ");
  return `- \`npm run verify:quiet\` prints only failures. ${names} lack it, so there I run \`npm run check\`.`;
}

/**
 * Renders `AGENTS.md` for a topology.
 *
 * @param topology - What `detectTopology` found.
 * @returns The file text, ending in a newline.
 *
 * @example
 * ```ts
 * writeFileSync("AGENTS.md", renderAgentsMd(detectTopology(".")));
 * ```
 */
export function renderAgentsMd(topology: Topology): string {
  const services = topology.units.filter((unit) => unit.role === "service");
  const others = topology.units.filter((unit) => unit.role !== "service");
  const title = path.basename(topology.root);
  const multi = topology.mode === "multi-repo";
  const lines = [
    GENERATED_MARKER,
    "",
    `# 🤖 ${title} — Agent Guide`,
    "",
    multi
      ? `**Mode B (multi-repo workspace):** ${String(services.length)} service unit(s). Each one is its own repository or package with its own \`npm run\` scripts, so I run commands inside the unit I change.`
      : "**Mode A (single repository):** one repository at this root.",
    "",
    "## 📦 Service & Contract Table",
    "",
    ...serviceRows(services),
    "",
  ];
  if (others.length > 0) {
    const list = others.map((unit) => `\`${unit.path}\` (${unit.role})`).join(", ");
    lines.push(`**Tool and reference repos (not services):** ${list}.`, "");
  }
  lines.push(
    "## ⚙️ Commands",
    "",
    "- `npm run setup` installs and wires hooks. `npm run check` is the full gate, the same as CI.",
    gateLine(services),
    "- I use only `npm run` and `./.devenv` scripts. When a command has no script, I add one first.",
    "- In a shell with an HTTPS proxy and `SSL_CERT_FILE`, I run `npm run gh:tls:check` before `gh` scripts; `.agents/rules/gh-proxied-shell.md` says what to do when it fails.",
    "",
    "## 🗺️ Routing",
    "",
    "- `.agents/skills/` holds every skill. `.claude/skills` links to it.",
    "- `.agents/rules/` (Antigravity) and `.claude/CLAUDE.md` (Claude Code) pin the shared rules.",
    "- `.agents/workflows/` and `.claude/commands/` hold `handoff`, `ship` and `audit`.",
    "- `.agents/routines/` holds read-only report-and-propose routines.",
    "",
    "## 🤝 Cross-Agent Rules",
    "",
    "1. Before multi-step work, I read the end of `.agents/HANDOFF.log`.",
    "2. Before I end, I append a 3–5 line `[CLAUDE]` or `[ANTIGRAVITY]` entry to it.",
    multi
      ? "3. I scope every search to the target unit first, then widen."
      : "3. I scope every search to the folder I change first, then widen.",
    "4. Parallel edits each get their own Git worktree.",
    "5. A second agent is called single-hop and read-only (`claude -p`, `agy -p`).",
    "6. I never run destructive or raw commands, and I never print or commit secrets.",
  );
  return `${lines.join("\n")}\n`;
}
