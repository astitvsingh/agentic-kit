---
trigger: always_on
description: Proxy-safe GitHub CLI usage when HTTPS_PROXY and SSL_CERT_FILE are set.
---

<!--
Copyright 2026 Astitv Singh <https://github.com/astitvsingh>.
SPDX-License-Identifier: Apache-2.0
-->

# 🔏 gh in a proxied shell

1. Before the first `gh`-based script in a session (`gh:*`, `gf:*:publish`, `gf:*:finish`, issue create), I run `npm run gh:tls:check` in the target repo.
2. When it passes, `gh` works here through the shell's proxy and `SSL_CERT_FILE`. I carry on.
3. When it says the `gh` build ignores `SSL_CERT_FILE`, `gh` is older than a Go 1.27 build. I stop and ask the user to run `npm run gh:cli:upgrade` once from a native terminal, then open a new shell and rerun the check.
4. When it reports a 401, I ask the user to run `npm run gh:setup` in a native terminal. When it reports a 403 from the proxy, I ask them to allow `api.github.com` and `github.com` in the shell's network rules.
5. I never turn TLS verification off, never clear `HTTPS_PROXY` or `SSL_CERT_FILE` to go around the proxy, and never import the proxy CA into the system certificate store.
6. Git remotes use SSH, so `git fetch` and `git push` do not depend on the TLS proxy.
