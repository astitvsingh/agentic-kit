---
name: binary-re
description: Use to analyze a compiled binary, firmware, library, APK or unknown file: what it is, what it calls, what it hides. Only on software the user owns or is authorized to analyze.
---

# 🧬 Binary Reverse Engineering

I triage binaries with the least invasive tool first and summarize, never dump.

1. Identify: `file`, size and hashes, then `strings -n 8` filtered for URLs, keys, paths and versions.
2. Structure: `readelf -h -S -d`, `nm -D`, `objdump -h`; for PE or Mach-O the matching `rizin` views.
3. Behavior: `rizin -A` or `radare2 -A` for functions and cross-references; Ghidra headless (`analyzeHeadless` with a script) for decompilation.
4. Android: `apktool d` for the manifest and resources, `jadx` for Java sources.
5. Write findings as: purpose, entry points, imports, notable strings, risks.

**Rules:** work on a copy in a scratch folder, never execute the sample outside a sandbox, and quote at most a few lines of disassembly.

**Never:** analyze software without authorization, or bypass licensing or DRM.
