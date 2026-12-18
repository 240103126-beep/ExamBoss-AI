# Managed graph implementation

```mermaid
flowchart LR
 I[Labeled GitHub issue] --> N[Intake model]
 N -->|reject| H[Human clarification]
 N -->|approve| P[PM model: acceptance]
 P --> A[Architect model]
 A -->|reject| H
 A -->|approve| D[Dev model / isolated git clone and branch]
 D --> Q[Automated QA / security / contract / PG]
 Q -->|fail; attempts left| D
 Q -->|budget exhausted| H
 Q -->|pass| E[Commit and optional draft PR]
 E --> G[Human production approval]
```

Run: `node --env-file=.env.local scripts/agents/graph.mjs 3`. Optional `--publish` publishes the isolated branch/draft PR, never main or production. State and stage timings survive as `.agent-runs/<run>/state.json`; completed model outputs and bounded QA logs are separate. This runner stops after provider failure, 3 implementation attempts, 8 calls or 900 seconds. Each call reserves a conservative UTF-8-byte input bound + output cap + overhead against a 100k-token total before admission. Actual provider usage is recorded; no dollar price is fabricated. The provider's billing receipt is unavailable, so dollar accounting remains incomplete.

Every stage is a separate model request; no hidden auto-approval of a rejected plan. Dev edits are restricted to explicit source directories, 3 files and bounded bytes. QA receives an environment allowlist that omits API keys. Issue content is treated as untrusted task data. Native model calls do not execute shell commands; only vetted fixed argument arrays do. LLM output still needs code review before merging.

Current limitation: there is no dev.kz deployment target. A passing graph reaches an approval/evidence state and explicitly records the missing dev deployment. It does not invent a preview URL. `telegram.mjs` supports whitelisted text-triggered intake; the later owner text-triggered run and its limitations are recorded in PHONE_DELIVERY.md. A privacy-cropped owner chat receipt is published with provenance under docs/agents/evidence/. It is a Desktop mirror, not independent physical-device proof. Voice support is not claimed.

## Read-only incident diagnostic
`scripts/oncall/diagnose.mjs` adds bounded AI interpretation of allowlisted alert names, with deterministic failure fallback. `docs/infra/ONCALL.md` describes the initial responder scope. The later controlled live queue-to-phone drill is recorded in docs/infra/oncall-runbook.md. No cluster mutation capability is exposed.
