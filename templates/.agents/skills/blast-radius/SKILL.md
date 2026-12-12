---
name: blast-radius
description: Use before changing a shared type, API, schema, script, config or contract, or when asked what breaks if X changes. Maps every caller and consumer across the repo or workspace.
---

# 💥 Blast Radius

I find everything a change can break before I make it.

1. Name the symbol, file, endpoint, schema or script that changes.
2. Search the target unit first, then the whole workspace: imports, string references, generated clients, docs, CI and scripts.
3. In Mode B, check every unit in the `AGENTS.md` Service & Contract Table that consumes it.
4. Sort hits into: breaks at compile time, breaks at runtime, docs only.
5. Propose the order of edits and which tests prove each one.

**Output:** a table of `path:line | kind | impact`, then the edit order.

**Never:** edit while mapping. This skill is read-only.
