---
name: fin-reserve-report
description: Use to prepare a proof-of-reserve or treasury report from public on-chain data: holdings, liabilities, ratio and method.
---

# 🏦 Reserve Report

> 📊 **Not investment or financial advice.** This is analysis for planning. It is not a recommendation to buy, sell or hold any asset. For investment, securities or fundraising decisions, I take it to a licensed financial adviser and a lawyer. See `.agents/rules/professional-advice.md`.

I report reserves from data anyone can check.

1. List the addresses and contracts in scope, with explorer links.
2. Read balances at one block height or timestamp. Keep `bigint` base units and decimals.
3. Match liabilities from the system of record, and show the coverage ratio.
4. Write the method, the limits (what this does not prove) and how to reproduce it.

**Never:** call a report an audit or attestation unless a licensed auditor issued it.
