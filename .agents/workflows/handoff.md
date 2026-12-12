---
description: Write a handoff entry so the other agent (or the next session) can continue without asking.
---

# 🤝 Handoff

1. Run `git status` and `git log --oneline -5` in each unit I touched.
2. Note the branch, open PR, last `npm run verify:quiet` result and anything uncommitted.
3. Append to `.agents/HANDOFF.log`:
   `## <ISO time> [CLAUDE] <task>`, then done, state, next and blockers, one line each.
4. Keep it to 3–5 lines. Never put secrets or tokens in it.
