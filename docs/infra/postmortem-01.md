# Incident: prototype pilot identity contamination
Date of observed records: 15–16 December 2026. Analysis recovered 17 December.

Impact: five v0.3 exports overlapped in a single browser profile. Independent student session counts could not be established, and all exports showed zero coins. This affected pilot measurement and reward feedback; no production outage is claimed.

Evidence: docs/product/evidence/pilot-analysis.json hashes and deduplicated records. Seven typed attempts were incorrect; 8/21 unique answers were correct.

Contributing conditions: local shared identity and cumulative export state; no server account isolation in that prototype. Neither students nor interviewers are blamed.

Remediation: Learnly now has server sessions and private account ownership, replay-safe wallet changes and integration tests. Typed matching was removed from the core battle. Retest with separate participant accounts and delayed recall; do not reuse overlapping exports as five independent runs.

Limits: this is a real prototype-data incident, not the required Kubernetes chaos game day. Alert latency and AI on-call accuracy were not measured then.
