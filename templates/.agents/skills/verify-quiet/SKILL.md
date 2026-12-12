---
name: verify-quiet
description: Use after any edit, before claiming done, and before handing off. Runs the full gate with npm run verify:quiet and reports only failures.
---

# ✅ Verify Quiet

I verify with the real gate and keep the output small.

1. Run `npm run verify:quiet`. It runs `npm run check` and prints only failing steps. A unit without it runs `npm run check`, and I report only the failing steps.
2. On success it prints one line. I report that line, not the log.
3. On failure I read only the failing step's output, fix the cause, and rerun.
4. In Mode B, I run it inside each unit I changed.

**Never:** say "done" or "tests pass" without a run in this session, or paste a passing log.
