# ⏰ Routines

Each routine is a read-only report-and-propose task: it runs scripts that only read, writes a short digest to `.agents/HANDOFF.log`, and proposes fixes as a checklist. None of them edits code, merges, releases or changes settings.

| Routine                             | When     | What it checks                                                       |
| :---------------------------------- | :------- | :------------------------------------------------------------------- |
| `nightly-verify-and-drift.md`       | daily    | the gate, `.claude`/`.agents` sync, stray branches                   |
| `dependency-and-cve-triage.md`      | weekly   | Dependabot PRs, advisories, runtime pin breaks                       |
| `docs-contracts-and-links.md`       | weekly   | `AGENTS.md` topology, script tables, TypeDoc, contract parity, links |
| `community-issues-and-pr-triage.md` | weekdays | open issues and PRs, unanswered questions, missing changesets        |
| `release-readiness-digest.md`       | weekly   | pending changesets, `main..develop`, pack smoke, draft notes         |

Run one by hand with `claude -p "Run .agents/routines/<file>"`, or schedule it with your agent's scheduler. The `schedule` field in each file is a suggestion.
