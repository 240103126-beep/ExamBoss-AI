# Learnly
Learnly turns a student's lecture into grounded practice questions, an adventure battle and targeted review. It includes flashcards, mistakes review, a tutor, a planner, focus sessions, friends, heroes and pets. Current AI-backed access retains the 18+ requirement accepted by the owner.

Current HostLab application: https://nurmakhanulyadil.hlab.kz
Original separate Cloudflare application: https://studyquest-adil-161226.grandcouch16.chatgpt.site/
Public repository: https://github.com/240103126-beep/Learnly
HostLab deployment: https://nurmakhanulyadil.hlab.kz
Deployment review: https://github.com/240103126-beep/Learnly/pull/14
The HostLab deployment uses real K3s, PostgreSQL, persistent private uploads, valid HTTPS and private monitoring. Its database is separate: existing Cloudflare accounts have not been migrated. No independent .kz domain has been purchased. See [HostLab evidence](docs/infra/evidence/hostlab-live.json) and [operating notes](infra/hostlab/README.md).

```mermaid
flowchart LR
 B[Original browser site] --> W[Cloudflare Worker]
 W --> D[D1: accounts, learning, inventory]
 W --> R[R2: private avatars]
 W --> G[Gemini: questions and tutor]
 W --> P[Wikipedia / Open Library references]
 H[HostLab browser] --> C[Caddy HTTPS] --> N[K3s Node API]
 N --> PG[PostgreSQL 17]
 N --> F[Persistent private files]
 N --> AM[Alertmanager / BullMQ / Redis]
 AM --> T[Read-only AI diagnosis / Telegram]
 N --> O[OTLP collector]
```

## Local quickstart
Use Node 25. `npm ci`, `npm run build`, then `npm start`. Open http://127.0.0.1:8766. Local mode uses isolated SQLite and a local upload folder. Create a synthetic account; no production identity headers are accepted. Configure API keys only in an ignored local environment file, never in Git. Without an API key, AI generation reports unavailable; demo learning remains usable.

`npm run check` runs build, integration, contract, type, PostgreSQL compatibility, secret, grounding and resource checks. `npm run test:e2e` runs browser flows after installing Chromium with `npx playwright install chromium`. `node scripts/test-telemetry.mjs` verifies a local OTLP receiver and needs permission to bind local ports. Production Node mode requires DATABASE_URL and private S3 configuration (or explicit persistent filesystem mode on HostLab); run `node runtime/server.mjs --migrate` as a pre-deploy job.

## Evidence and limits
Start at [criteria status](REQUIREMENTS_STATUS.md), [research provenance](docs/product/research-provenance.md), [load report](docs/load-testing/REPORT.md), [agent graph](docs/agents/GRAPH.md), [skills inventory](docs/agents/SKILLS_INVENTORY.md) and [infrastructure notes](infra/README.md). Installed manifests and configured test tiers do not prove deployed infrastructure or real customer traction.

See [AGENTS.md](AGENTS.md) for change guardrails and [CHANGELOG.md](CHANGELOG.md) for traceability. Completion work is tracked through labeled Issues #25–#29 and reviewed PRs #28/#30. Earlier commits are not retroactively issue-first. No payments are enabled.

Strict API structures: 43 paths / 46 operations in `openapi.yaml`; generated client mappings and synthetic request/response exchange validation. HostLab enforces the boundary, including existing photo profiles. [Phone feature evidence](docs/agents/PHONE_DELIVERY.md), [live checks](docs/infra/evidence/final-live.json) and [on-call runbook](docs/infra/oncall-runbook.md) record actual execution. Scheduled Mac copies need power/network; this single-server setup is not automatic cross-server failover.
