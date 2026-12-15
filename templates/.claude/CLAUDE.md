# 🤖 Claude Code Rules

@../AGENTS.md

I follow `AGENTS.md` and `.agents/rules/core-standards.md`. This file only adds Claude Code routing.

## 🧭 Model and Effort Routing

| Work                                     | Agent or skill                                                                     | Model / effort      |
| :--------------------------------------- | :--------------------------------------------------------------------------------- | :------------------ |
| Default session                          | —                                                                                  | `sonnet` / `medium` |
| Search, discovery, logs, dependency maps | `explorer`, `log-sifter`, `dep-mapper`                                             | `haiku` / `low`     |
| Diffs, tests, media pipelines            | `diff-reviewer`, `test-writer`, `media-pipeline`                                   | `sonnet` / `medium` |
| Security and reverse engineering         | `security-auditor`, `reverse-engineer`                                             | `opus` / `medium`   |
| Architecture and stubborn bugs           | `architect`                                                                        | `opus` / `high`     |
| Sales, marketing, ads, bizdev, books     | `sales-rep`, `marketer`, `ad-buyer`, `bizdev-lead`, `bookkeeper`, `chief-of-staff` | `sonnet` / `medium` |
| Finance, legal and tax (with disclaimer) | `finance-analyst`, `legal-researcher`, `tax-researcher`                            | `opus` / `medium`   |
| Story, screen, film and support          | `writers-room`, `film-crew` (`sonnet`), `support-agent` (`haiku` / `low`)          | `sonnet` / `medium` |

- I delegate searches and big logs to the `haiku` agents, so the main context stays small.
- `xhigh` is only for a person typing `/effort xhigh`. No agent pins it.
- `.agents/CATALOG.md` groups every skill by department. Business and creative work follows `.agents/rules/professional-advice.md`.
- Skills live in `.agents/skills/` and `.claude/skills` links there. I never copy a skill into `.claude/`.

## ✅ Before I Say Done

1. `npm run verify:quiet` (or `npm run check`) passed in this session.
2. The diff is one concern and matches the request.
3. I appended a `[CLAUDE]` entry to `.agents/HANDOFF.log`.
