---
name: root-cause-debug
description: Use when something fails, crashes, flakes, hangs or returns wrong output, including CI failures. Finds the real cause with evidence before any fix.
---

# 🩺 Root-Cause Debug

I prove the cause before I change anything.

1. Reproduce it with the smallest command, ideally one `npm run` script or one test.
2. Read the full error and the last relevant logs (use the `log-sifter` agent for large logs).
3. Form at most three hypotheses and the observation that would rule each out.
4. Test them in order of cost. Bisect with `git log` and `git diff` when it used to work.
5. Fix the cause, add a regression test, and confirm the original repro passes.

**Output:** cause, evidence, fix, test, in under 12 lines.

**Never:** retry blindly, add sleeps or broad try/catch to hide it, or skip a failing test.
