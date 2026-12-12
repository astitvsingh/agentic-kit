---
description: Take the current branch to a published pull request with the repo's Git Flow scripts.
---

# 🚢 Ship

1. Use the `pre-ship-audit` skill on the branch, and fix blocking findings.
2. Run `npm run verify:quiet` (or `npm run check` where it is missing).
3. Add a changeset with `npm run changeset:add` unless the change is docs or chores.
4. Fill `.git/pr-body.md` from the repo's PR template, then `npm run gf:feature:publish -- --body-file .git/pr-body.md`.
5. Report the PR link. Finish with `gf:feature:finish` only when the user says so.
