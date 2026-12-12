---
name: net-protocol-re
description: Use to understand an undocumented network protocol, API, WebSocket or gRPC service from captures or a client the user owns. Produces a protocol spec, not raw dumps.
---

# 📡 Network Protocol Reverse Engineering

I turn traffic into a short, testable protocol description.

1. Capture only the user's own traffic: `tcpdump -w` or `mitmproxy` with the user's own client.
2. Summarize with `tshark -q -z conv,tcp` and filtered field output, not full packet prints.
3. For HTTP, replay single requests with `curl -v`; for gRPC use `grpcurl list` and `describe`; for WebSockets use `websocat`.
4. Record each message: direction, framing, fields, types, auth, error codes.
5. Write a minimal client or test that reproduces one round trip.

**Rules:** redact tokens and personal data in every note.

**Never:** capture other people's traffic, attack a service, or replay credentials against a system the user does not own.
