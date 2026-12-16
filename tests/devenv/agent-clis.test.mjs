/** ==============================================================
 * 🧪 Agent CLI installer tests
 * ---------------------------------------------------------------
 * Hermetic tests for the pure parts of `agents:cli:install` and
 * `agents:cli:check`: install folders, PATH matching and appending,
 * the shell profile line, the installer command and the step plan.
 * Nothing here runs an installer or touches PATH.
 *
 * HOW TO RUN:
 *   npm run vitest:run
 *
 * ---------------------------------------------------------------
 * Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
 * SPDX-License-Identifier: Apache-2.0
 * ============================================================== */

import { describe, expect, it } from "vitest";
import {
  CLIS,
  PROFILE_MARKER,
  binaryName,
  installDir,
  installerCommand,
  loginArgs,
  parseSignedIn,
  pathHas,
  pathWith,
  profileFile,
  profileLines,
  statusArgs,
} from "../../.devenv/tools/agents/cli/clis.mjs";
import { selectClis } from "../../.devenv/tools/agents/cli/check.mjs";
import { plan } from "../../.devenv/tools/agents/cli/install.mjs";

const win = {
  platform: "win32",
  home: "C:\\Users\\me",
  env: { USERPROFILE: "C:\\Users\\me", LOCALAPPDATA: "C:\\Users\\me\\AppData\\Local" },
};
const claude = CLIS.find((c) => c.id === "claude");
const agy = CLIS.find((c) => c.id === "agy");

describe("install folders", () => {
  it("matches the official installers on Windows", () => {
    expect(installDir("claude", win)).toBe("C:\\Users\\me\\.local\\bin");
    expect(installDir("agy", win)).toBe("C:\\Users\\me\\AppData\\Local\\agy\\bin");
    expect(binaryName("agy", "win32")).toBe("agy.exe");
  });

  it("uses ~/.local/bin on macOS and Linux", () => {
    const ctx = { platform: "linux", home: "/home/me", env: {} };
    expect(installDir("claude", ctx)).toBe("/home/me/.local/bin");
    expect(installDir("agy", ctx)).toBe("/home/me/.local/bin");
    expect(binaryName("claude", "darwin")).toBe("claude");
  });
});

describe("PATH helpers", () => {
  it("matches Windows entries case-insensitively, with %VAR% and trailing slashes", () => {
    const value = "C:\\Windows;%LOCALAPPDATA%\\agy\\bin\\;";
    expect(pathHas(value, "c:/users/me/appdata/local/agy/bin", win)).toBe(true);
    expect(pathHas(value, "C:\\Users\\me\\.local\\bin", win)).toBe(false);
  });

  it("appends once, without doubled separators", () => {
    const ctx = { platform: "win32", env: {} };
    expect(pathWith("C:\\a;", "C:\\b", ctx)).toBe("C:\\a;C:\\b");
    expect(pathWith("C:\\a;C:\\b", "C:\\B\\", ctx)).toBe("C:\\a;C:\\b");
    expect(pathWith("", "C:\\b", ctx)).toBe("C:\\b");
    expect(pathWith("/usr/bin", "/home/me/.local/bin", { platform: "linux" })).toBe(
      "/usr/bin:/home/me/.local/bin",
    );
  });
});

describe("shell profile", () => {
  it("picks the profile for the login shell", () => {
    expect(profileFile({ shell: "/bin/zsh", home: "/h" })).toBe("/h/.zshrc");
    expect(profileFile({ shell: "/bin/bash", home: "/h", platform: "darwin" })).toBe(
      "/h/.bash_profile",
    );
    expect(profileFile({ shell: "/bin/bash", home: "/h", platform: "linux" })).toBe("/h/.bashrc");
    expect(profileFile({ shell: "/bin/fish", home: "/h" })).toBe("/h/.profile");
  });

  it("writes a marked export line with $HOME", () => {
    expect(profileLines("/h/.local/bin", "/h")).toBe(
      `\n${PROFILE_MARKER}\nexport PATH="$HOME/.local/bin:$PATH"\n`,
    );
  });
});

describe("installer command", () => {
  it("uses only the official install scripts", () => {
    expect(installerCommand(claude, "win32")).toContain("irm https://claude.ai/install.ps1 | iex");
    expect(installerCommand(agy, "win32")).toContain("https://antigravity.google/cli/install.ps1");
    expect(installerCommand(claude, "linux")).toContain("curl -fsSL https://claude.ai/install.sh");
    expect(installerCommand(agy, "darwin")).toContain("https://antigravity.google/cli/install.sh");
  });
});

describe("plan and --only", () => {
  it("installs, then adds PATH, and skips what is done", () => {
    expect(plan({ installed: false, onPath: null, dirOnUserPath: false })).toEqual([
      "install",
      "path",
    ]);
    expect(plan({ installed: true, onPath: null, dirOnUserPath: false })).toEqual(["path"]);
    expect(plan({ installed: true, onPath: null, dirOnUserPath: true })).toEqual(["none"]);
    expect(plan({ installed: true, onPath: "/x/claude", dirOnUserPath: false })).toEqual(["none"]);
  });

  it("selects one CLI or rejects an unknown one", () => {
    expect(selectClis([]).map((c) => c.id)).toEqual(["claude", "agy"]);
    expect(selectClis(["--only", "agy"]).map((c) => c.id)).toEqual(["agy"]);
    expect(() => selectClis(["--only", "gemini"])).toThrow(/claude or agy/);
  });
});

describe("sign-in", () => {
  it("uses the official status and login commands", () => {
    expect(statusArgs("claude")).toEqual(["auth", "status"]);
    expect(statusArgs("agy")).toEqual(["login", "--status"]);
    expect(loginArgs("claude", ["--no-browser"])).toEqual(["auth", "login"]);
    expect(loginArgs("agy")).toEqual(["login"]);
    expect(loginArgs("agy", ["--no-browser"])).toEqual(["login", "--no-browser"]);
  });

  it("reads the signed-in state from exit code and JSON", () => {
    expect(parseSignedIn("claude", 0, '{"loggedIn": true}')).toBe(true);
    expect(parseSignedIn("claude", 0, '{"loggedIn": false}')).toBe(false);
    expect(parseSignedIn("claude", 1, '{"loggedIn": true}')).toBe(false);
    expect(parseSignedIn("agy", 0, "")).toBe(true);
    expect(parseSignedIn("agy", 1, "")).toBe(false);
  });
});
