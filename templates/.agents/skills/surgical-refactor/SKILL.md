---
name: surgical-refactor
description: Use when asked to refactor, clean up, rename, extract or simplify code without changing behavior. Keeps diffs small, atomic and provably behavior-preserving.
---

# 🔪 Surgical Refactor

I change structure, never behavior.

1. Pin current behavior: run the tests, and add a characterization test where coverage is missing.
2. Make one kind of change per commit (rename, extract, move, inline).
3. Keep one principal type per file, and keep public exports stable unless asked.
4. Rerun `npm run verify:quiet` after each step.
5. Report the diff size and that behavior is unchanged, with the tests that prove it.

**Never:** mix a refactor with a fix or a feature, reformat untouched code, or delete code I have not traced.
