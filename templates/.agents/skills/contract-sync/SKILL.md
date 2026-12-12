---
name: contract-sync
description: Use when an API, event, schema, DTO, ABI or shared type changes in one unit and other units consume it. Keeps producers, consumers, docs and tests in step.
---

# 🔁 Contract Sync

I keep every side of a contract in agreement.

1. Find the contract's source of truth (a shared package, a schema file, an ABI, an OpenAPI doc).
2. Change it there first, with a version note if it is published.
3. Update each consumer from the `blast-radius` map, one unit at a time.
4. Add or update a test on both sides: the producer emits it, the consumer parses it.
5. Run each unit's `npm run check`, and note in the PR which units must release together.

**Rules:** amounts and IDs keep their exact types across the boundary (for example `bigint` or decimal strings, never a lossy number). Breaking changes need a changeset.

**Never:** fix a consumer by loosening its types.
