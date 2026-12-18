# Architecture — deployed truth and target separation
```mermaid
flowchart LR
 B[Browser RU/KZ/EN] --> W[Cloudflare Worker / inline UI]
 W --> D[(D1 / SQLite)]
 W --> R[(Private R2 avatars)]
 W --> G[Gemini API]
 B --> E[PDF.js / Mammoth local extraction]
 P[Platform sign-in headers] --> W
```
The deployed Worker is assembled from web/*.js and worker/*.js into dist/server/index.js. Browser document extraction avoids uploading binary lectures to a separate extraction provider. Session cookies are HttpOnly; session tokens and recovery codes are hashed in D1. No provider keys reach the browser.

Domain modules: learnly-core (battle/economy/reviews), duels (competitive state), studio (provider/localization), growth/planner (schedule/focus/mistakes), accounts (contact/profile/photo access), backend (routing). D1 batches/CAS protect state changes. Current source uses layered UI function extensions and a generated monolithic Worker; refactor boundaries are technical debt, not a microservice claim.

A separate HostLab deployment is now live: Caddy HTTPS → K3s Node runtime → private PostgreSQL 17 and persistent avatar files; OpenTelemetry feeds private Prometheus/Grafana. Its database is separate from Cloudflare D1, so old accounts are not migrated. A daily server backup and an authenticated encrypted copy on the owner’s Mac have been verified, including a disposable PostgreSQL restore. The AWS Terraform scaffold remains undeployed. See infra/hostlab/README.md for the observed setup and limits.

## Verified HostLab completion, 18 December
Caddy HTTPS fronts a private K3s Node runtime with PostgreSQL and persistent private files. OpenAPI structural boundaries validate JSON requests/responses; known nullable photo URLs are retained. Trusted proxy addresses are explicit and session rate buckets isolate ordinary users. Redis/BullMQ handles on-call notifications with bounded retries; Alertmanager feeds authenticated sanitized events and read-only AI diagnosis before Telegram. Scheduled encrypted Mac backup and independent Mac PostgreSQL restore were exercised. This remains one physical server; no automatic cross-server failover, managed database is implied. Production is now https://learnly.kz; domain/TLS checks are in docs/infra/domain-https.md. See docs/infra/oncall-runbook.md and REQUIREMENTS_STATUS.md.
