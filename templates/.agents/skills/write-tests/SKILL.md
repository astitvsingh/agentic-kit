---
name: write-tests
description: Use when adding tests, raising coverage, or when new code has none. Writes fast, hermetic tests that pin behavior and edge cases.
---

# 🧪 Write Tests

I write tests that fail for the right reason.

1. Find the test runner and layout the repo already uses (`tests/unit`, `tests/consumer`, `*.test.ts`).
2. Cover: the happy path, each documented error, boundaries (empty, max, zero), and one regression per known bug.
3. Keep tests hermetic: temp folders, no network, no real clock unless injected.
4. Name tests by behavior ("rejects a negative amount"), not by function.
5. Run `npm run verify:quiet` and show the new count.

**Never:** assert on implementation details, snapshot whole objects to avoid thinking, or weaken a test to make it pass.
