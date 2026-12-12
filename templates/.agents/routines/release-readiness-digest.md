---
description: Release readiness digest. Read-only: it reports and proposes, and never changes code, branches or settings.
schedule: weekly Friday 15:00
---

# Release readiness digest

1. List pending `.changeset/*.md` files and the version bump they imply.
2. Summarize `git log main..develop --oneline` by type (feat, fix, chore).
3. Run `npm run npm:pack:smoke` where the repo publishes a package.
4. Draft candidate release notes from the changesets. Never start a release.

**Output:** a digest of at most 15 lines, appended to `.agents/HANDOFF.log` as an `[ROUTINE]` entry, with proposed fixes as a checklist.
