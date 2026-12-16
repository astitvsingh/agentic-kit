#!/usr/bin/env node

/** ==============================================================
 * 🧩 Agent CLI helpers
 * ---------------------------------------------------------------
 * Shared code for `agents:cli:install` and `agents:cli:check`:
 * the official installer for Claude Code (`claude`) and the
 * Antigravity CLI (`agy`), where each one lands, and how its folder
 * goes on the user PATH (Windows user Path, or one `export PATH`
 * line in the shell profile on macOS and Linux).
 *
 * HOW TO RUN:
 *   npm run agents:cli:check
 *   (callers `import { … } from "./clis.mjs"`)
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

/**
 * Agent CLI definitions, pure PATH helpers and the few shell calls
 * the install and check scripts need.
 *
 * @module agent-clis
 *
 * @example
 * import { CLIS, inspect } from "./clis.mjs";
 * for (const cli of CLIS) console.log(inspect(cli));
 */

import { execFileSync, spawnSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  askYesNo,
  hasYesFlag,
  isInteractive,
  logInfo,
  logSkip,
  run,
} from "../../../lib/tool-lib.mjs";

/**
 * @typedef {object} AgentCli
 * @property {"claude" | "agy"} id - Command name on PATH.
 * @property {string} name - Product name for logs.
 * @property {{ win32: string, unix: string }} installer - Official install script URLs.
 * @property {string} docs - Official install docs.
 */

/** @type {AgentCli[]} */
export const CLIS = [
  {
    id: "claude",
    name: "Claude Code",
    installer: {
      win32: "https://claude.ai/install.ps1",
      unix: "https://claude.ai/install.sh",
    },
    docs: "https://code.claude.com/docs/en/setup",
  },
  {
    id: "agy",
    name: "Antigravity CLI",
    installer: {
      win32: "https://antigravity.google/cli/install.ps1",
      unix: "https://antigravity.google/cli/install.sh",
    },
    docs: "https://antigravity.google/docs/cli",
  },
];

/** Marker comment written above the profile line on macOS and Linux. */
export const PROFILE_MARKER = "# agentic-kit: agent CLIs (claude, agy)";

/**
 * Folder the official installer puts the binary in.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {{ platform?: string, env?: Record<string, string | undefined>, home?: string }} [ctx]
 * @returns {string} Absolute folder.
 */
export function installDir(id, ctx = {}) {
  const platform = ctx.platform ?? process.platform;
  const env = ctx.env ?? process.env;
  const home = ctx.home ?? os.homedir();
  const p = platform === "win32" ? path.win32 : path.posix;
  if (platform === "win32") {
    if (id === "agy") {
      const local = env.LOCALAPPDATA ?? p.join(home, "AppData", "Local");
      return p.join(local, "agy", "bin");
    }
    return p.join(env.USERPROFILE ?? home, ".local", "bin");
  }
  return p.join(home, ".local", "bin");
}

/**
 * File name of the binary inside its install folder.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {string} [platform] - `process.platform` value.
 * @returns {string} `claude.exe`, `agy`, …
 */
export function binaryName(id, platform = process.platform) {
  return platform === "win32" ? `${id}.exe` : id;
}

/**
 * Normalizes one PATH entry for comparison.
 *
 * @param {string} entry - PATH entry.
 * @param {string} platform - `process.platform` value.
 * @returns {string} Comparable form.
 */
function normalize(entry, platform) {
  const trimmed = entry.trim().replace(/^"|"$/g, "");
  if (platform === "win32") {
    return trimmed.replace(/\//g, "\\").replace(/\\+$/, "").toLowerCase();
  }
  return trimmed.replace(/\/+$/, "");
}

/**
 * Whether a PATH value already holds a folder.
 *
 * @param {string} pathValue - PATH value.
 * @param {string} dir - Folder to look for.
 * @param {{ platform?: string, env?: Record<string, string | undefined> }} [ctx]
 *   `env` expands `%VAR%` entries on Windows.
 * @returns {boolean} True when present.
 */
export function pathHas(pathValue, dir, ctx = {}) {
  const platform = ctx.platform ?? process.platform;
  const env = ctx.env ?? process.env;
  const sep = platform === "win32" ? ";" : ":";
  const want = normalize(dir, platform);
  return (pathValue ?? "")
    .split(sep)
    .filter(Boolean)
    .map((entry) =>
      platform === "win32"
        ? entry.replace(/%([^%]+)%/g, (whole, name) => {
            const key = Object.keys(env).find((k) => k.toLowerCase() === name.toLowerCase());
            return key ? (env[key] ?? whole) : whole;
          })
        : entry,
    )
    .some((entry) => normalize(entry, platform) === want);
}

/**
 * Appends a folder to a PATH value unless it is already there.
 *
 * @param {string} pathValue - PATH value.
 * @param {string} dir - Folder to add.
 * @param {{ platform?: string, env?: Record<string, string | undefined> }} [ctx]
 * @returns {string} New PATH value.
 */
export function pathWith(pathValue, dir, ctx = {}) {
  const platform = ctx.platform ?? process.platform;
  if (pathHas(pathValue, dir, ctx)) {
    return pathValue;
  }
  const sep = platform === "win32" ? ";" : ":";
  const base = (pathValue ?? "").replace(new RegExp(`${sep}+$`), "");
  return base ? `${base}${sep}${dir}` : dir;
}

/**
 * Shell profile that a login shell reads on macOS and Linux.
 *
 * @param {{ shell?: string, home?: string, platform?: string }} [ctx]
 * @returns {string} Absolute profile path.
 */
export function profileFile(ctx = {}) {
  const shell = path.posix.basename(ctx.shell ?? process.env.SHELL ?? "");
  const home = ctx.home ?? os.homedir();
  const platform = ctx.platform ?? process.platform;
  if (shell === "zsh") {
    return path.posix.join(home, ".zshrc");
  }
  if (shell === "bash") {
    return path.posix.join(home, platform === "darwin" ? ".bash_profile" : ".bashrc");
  }
  return path.posix.join(home, ".profile");
}

/**
 * The lines added to the shell profile for one folder.
 *
 * @param {string} dir - Folder to put on PATH.
 * @param {string} [home] - Home folder, written as `$HOME`.
 * @returns {string} Marker and `export PATH` line.
 */
export function profileLines(dir, home = os.homedir()) {
  const shown = dir.startsWith(home) ? `$HOME${dir.slice(home.length)}` : dir;
  return `\n${PROFILE_MARKER}\nexport PATH="${shown}:$PATH"\n`;
}

/**
 * Command that runs the official installer.
 *
 * @param {AgentCli} cli - CLI definition.
 * @param {string} [platform] - `process.platform` value.
 * @returns {string} Shell command line.
 */
export function installerCommand(cli, platform = process.platform) {
  if (platform === "win32") {
    return `powershell -NoProfile -ExecutionPolicy Bypass -Command "irm ${cli.installer.win32} | iex"`;
  }
  return `bash -c "curl -fsSL ${cli.installer.unix} | bash"`;
}

/**
 * Finds a command on the current PATH.
 *
 * @param {string} id - Command name.
 * @returns {string | null} First match, or null.
 */
export function whichOnPath(id) {
  try {
    const out = run(process.platform === "win32" ? `where ${id}` : `command -v ${id}`, {
      inherit: false,
    });
    return out.split(/\r?\n/)[0]?.trim() || null;
  } catch {
    return null;
  }
}

/**
 * First line of `<binary> --version`.
 *
 * @param {string} binary - Command or absolute path.
 * @returns {string | null} Version line, or null when it fails.
 */
export function versionOf(binary) {
  try {
    return run(`${JSON.stringify(binary)} --version`, { inherit: false }).split(/\r?\n/)[0] || null;
  } catch {
    return null;
  }
}

/**
 * @typedef {object} CliState
 * @property {AgentCli} cli - Definition.
 * @property {string} dir - Install folder.
 * @property {string} binary - Binary in the install folder.
 * @property {boolean} installed - Binary exists, or the command is on PATH.
 * @property {string | null} onPath - Where the command resolves on PATH.
 * @property {boolean} dirOnUserPath - The install folder is on the persistent user PATH.
 * @property {string | null} version - Version line.
 */

/**
 * Reports where one CLI stands on this machine.
 *
 * @param {AgentCli} cli - Definition.
 * @returns {CliState} State.
 */
export function inspect(cli) {
  const dir = installDir(cli.id);
  const binary = path.join(dir, binaryName(cli.id));
  const onPath = whichOnPath(cli.id);
  const hasBinary = existsSync(binary);
  const target = onPath ?? (hasBinary ? binary : null);
  return {
    cli,
    dir,
    binary,
    installed: Boolean(onPath) || hasBinary,
    onPath,
    dirOnUserPath: isOnUserPath(dir),
    version: target ? versionOf(target) : null,
  };
}

/**
 * Reads the raw `HKCU\Environment` Path on Windows, `%VAR%` kept.
 *
 * @returns {string} PATH value.
 */
export function readUserPath() {
  return powershell(
    "$k=[Microsoft.Win32.Registry]::CurrentUser.OpenSubKey('Environment');" +
      "if($k){$k.GetValue('Path','',[Microsoft.Win32.RegistryValueOptions]::DoNotExpandEnvironmentNames)}",
  );
}

/**
 * Whether a folder is on the persistent PATH: the Windows user Path,
 * or the shell profile (or the inherited PATH) on macOS and Linux.
 *
 * @param {string} dir - Folder.
 * @returns {boolean} True when new terminals will see it.
 */
export function isOnUserPath(dir) {
  if (process.platform === "win32") {
    return pathHas(readUserPath(), dir);
  }
  const file = profileFile();
  const inProfile =
    existsSync(file) && readFileSync(file, "utf8").includes(profileLines(dir).trim());
  return inProfile || pathHas(process.env.PATH ?? "", dir);
}

/**
 * Puts a folder on the persistent user PATH and on this process's PATH.
 * Windows keeps the Path value as `REG_EXPAND_SZ` and tells open
 * windows that the environment changed. macOS and Linux get one
 * marked line in the shell profile.
 *
 * @param {string} dir - Folder to add.
 * @returns {string} Where the change went.
 */
export function addToUserPath(dir) {
  const sep = process.platform === "win32" ? ";" : ":";
  if (!pathHas(process.env.PATH ?? "", dir)) {
    process.env.PATH = `${process.env.PATH ?? ""}${sep}${dir}`;
  }
  if (process.platform !== "win32") {
    const file = profileFile();
    appendFileSync(file, profileLines(dir));
    return file;
  }
  const next = pathWith(readUserPath(), dir);
  powershell(
    "$k=[Microsoft.Win32.Registry]::CurrentUser.CreateSubKey('Environment');" +
      "$k.SetValue('Path',$env:AGENTIC_KIT_USER_PATH,[Microsoft.Win32.RegistryValueKind]::ExpandString);" +
      "$k.Close();" +
      "[Environment]::SetEnvironmentVariable('AGENTIC_KIT_PATH_BROADCAST','1','User');" +
      "[Environment]::SetEnvironmentVariable('AGENTIC_KIT_PATH_BROADCAST',$null,'User')",
    { AGENTIC_KIT_USER_PATH: next },
  );
  return "HKCU\\Environment Path";
}

/**
 * Runs a short Windows PowerShell snippet and returns its stdout.
 *
 * @param {string} script - PowerShell code.
 * @param {Record<string, string>} [extraEnv] - Values passed as env vars, never inlined.
 * @returns {string} Trimmed stdout.
 */
function powershell(script, extraEnv = {}) {
  return String(
    execFileSync("powershell", ["-NoProfile", "-NonInteractive", "-Command", script], {
      encoding: "utf8",
      env: { ...process.env, ...extraEnv },
      stdio: ["ignore", "pipe", "pipe"],
    }) ?? "",
  ).trim();
}

/**
 * Official command that reports the sign-in state.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @returns {string[]} Arguments after the binary.
 */
export function statusArgs(id) {
  return id === "claude" ? ["auth", "status"] : ["login", "--status"];
}

/**
 * Official sign-in command, with the flags this CLI accepts.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {string[]} [args] - Forwarded argv (`--no-browser` goes to `agy login`).
 * @returns {string[]} Arguments after the binary.
 */
export function loginArgs(id, args = []) {
  if (id === "claude") {
    return ["auth", "login"];
  }
  return args.includes("--no-browser") ? ["login", "--no-browser"] : ["login"];
}

/**
 * Reads the sign-in state from a status command's exit code and output.
 * `claude auth status` prints JSON with `loggedIn`; `agy login --status`
 * exits 0 when signed in.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {number | null} status - Exit code.
 * @param {string} stdout - Captured output.
 * @returns {boolean} True when signed in.
 */
export function parseSignedIn(id, status, stdout) {
  if (status !== 0) {
    return false;
  }
  if (id !== "claude") {
    return true;
  }
  try {
    return JSON.parse(stdout).loggedIn === true;
  } catch {
    return /"loggedIn"\s*:\s*true/.test(stdout);
  }
}

/**
 * Whether a CLI is signed in, by its official status command.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {string} binary - Command or absolute path.
 * @returns {boolean} True when signed in.
 */
export function isSignedIn(id, binary) {
  const result = spawnSync(binary, statusArgs(id), {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 30_000,
  });
  return parseSignedIn(id, result.status, String(result.stdout ?? ""));
}

/**
 * Runs a CLI's official sign-in in this terminal.
 *
 * @param {AgentCli["id"]} id - CLI id.
 * @param {string} binary - Command or absolute path.
 * @param {string[]} [args] - Forwarded argv.
 * @returns {boolean} True when the login command exited 0.
 */
export function runLogin(id, binary, args = []) {
  return spawnSync(binary, loginArgs(id, args), { stdio: "inherit" }).status === 0;
}

/**
 * Asks yes/no, or answers yes with `--yes`, or no without a TTY.
 *
 * @param {string} label - Question.
 * @returns {Promise<boolean>} Answer.
 */
export async function confirm(label) {
  if (hasYesFlag()) {
    logInfo(`${label} → yes (--yes)`);
    return true;
  }
  if (!isInteractive()) {
    logSkip(`${label} → no (no terminal; pass --yes)`);
    return false;
  }
  return askYesNo(label, true);
}
