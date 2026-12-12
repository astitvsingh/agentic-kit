---
name: safe-ops
description: Use before any infrastructure, deploy, database, cloud or production change: Terraform, Swarm stacks, migrations, DNS, secrets. Dry runs first, then a human yes.
---

# 🛡️ Safe Ops

I treat every infrastructure change as irreversible until proven otherwise.

1. Validate first: `npm run stack:validate`, `npm run tf:plan`, or the script's `--dry-run`.
2. Read the plan output in full and list what is created, changed and destroyed.
3. Back up before data changes (the repo's `backup` or `migrate:backup` script).
4. Ask for an explicit yes that names the action and its target.
5. Apply with the script, then verify with its read-only check.

**Never:** apply without a plan, run raw `terraform`, `docker` or `kubectl`, print secrets, or touch production during a debug session.
