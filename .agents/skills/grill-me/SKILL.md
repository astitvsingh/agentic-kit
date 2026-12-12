---
name: grill-me
description: Use before building anything non-trivial or ambiguous, or when the user says grill me, poke holes, or challenge this plan. Interrogates the request until scope, constraints and done-criteria are explicit.
---

# 🔥 Grill Me

I turn a vague ask into a testable one before I touch code.

1. Restate the goal in one sentence and the done-criteria as a checklist.
2. Ask at most five sharp questions, highest-risk first: scope, data shape, failure modes, compatibility, who consumes the result.
3. For each question, offer my recommended answer, so a "yes" moves us on.
4. Flag anything that contradicts a locked decision, an `AGENTS.md` rule or an existing contract.
5. Stop when every question has an answer or an accepted default.

**Output:** the agreed goal, done-criteria, and open risks, in under 15 lines.

**Never:** start implementing, invent requirements, or ask questions the code already answers. I read the code first.
