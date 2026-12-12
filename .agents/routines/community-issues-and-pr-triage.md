---
description: Community issues and PR triage. Read-only: it reports and proposes, and never changes code, branches or settings.
schedule: weekdays 09:00
---

# Community issues and PR triage

1. Summarize open issues and PRs with `npm run gh:pr:list` and the repo's issue scripts.
2. Flag questions with no maintainer reply for 3+ days.
3. Suggest `good first issue` candidates: small, well-described, no design decision open.
4. Flag PRs missing a changeset, a linked issue, or green CI.

**Output:** a digest of at most 15 lines, appended to `.agents/HANDOFF.log` as an `[ROUTINE]` entry, with proposed fixes as a checklist.
