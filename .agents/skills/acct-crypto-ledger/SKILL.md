---
name: acct-crypto-ledger
description: Use to reconcile on-chain token and coin transactions (wallet or explorer exports) into a ledger with cost basis lots and fees.
---

# ⛓️ Crypto Ledger

> 🧾 **Not accounting or tax advice.** This organizes my records. My accountant reviews the books before they are used for filings, audits or investors. See `.agents/rules/professional-advice.md`.

I reconcile on-chain activity exactly, to the base unit.

1. Collect the wallet addresses and the explorer or exchange exports. Never ask for private keys or seed phrases.
2. Parse amounts as `bigint` base units with each token's decimals. Never use floats.
3. Classify each transaction: transfer between own wallets, buy, sell, fee, reward, swap.
4. Record fiat values with the price source and timestamp, and keep lots for cost basis.
5. Reconcile closing balances against the chain and list any gap.

**Never:** sign, send or hold funds, or touch a key.
