---
name: ts-blueprint-ship
description: Use to start, publish or finish a branch in a repo built from itsaorg/ts-blueprint: issue, gf:feature:start, changeset, PR, merge commit.
---

# 🚢 ts-blueprint Ship

I move a change from issue to merged PR with the Git Flow scripts only.

1. An open issue first. Then `npm run gf:feature:start -- <issue>-<slug>` (or `gf:bugfix:start`).
2. Commit with Conventional Commits. Body lines stay under 100 characters.
3. `npm run changeset:add` for any user-facing change. Docs and chores skip it.
4. `npm run verify:quiet`, then `npm run gf:feature:publish -- --body-file .git/pr-body.md` with the repo's PR template filled in.
5. After CI is green and the user says so: `npm run gf:feature:finish -- --pr <n> --merge`.

**Rules:** merge commits only, never squash or rebase. Only `main` and `develop` survive. Releases go through `gf:release:*` and only when asked.

**Never:** raw `git checkout -b`, `git flow`, `git tag` or `npm publish`.
