---
description: Docs, contracts and links. Read-only: it reports and proposes, and never changes code, branches or settings.
schedule: weekly Wednesday 03:00
---

# Docs, contracts and links

1. Compare the `AGENTS.md` Service & Contract Table with the units on disk (`agentic-kit detect`).
2. Compare every script named in the docs with `package.json` `scripts`.
3. Check TypeDoc output is newer than the last change to `src/`.
4. In Mode B, check shared types, schemas and ABIs match between producer and consumer units.
5. List broken relative links in Markdown files.

**Output:** a digest of at most 15 lines, appended to `.agents/HANDOFF.log` as an `[ROUTINE]` entry, with proposed fixes as a checklist.
