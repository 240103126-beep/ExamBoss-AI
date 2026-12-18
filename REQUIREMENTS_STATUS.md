# Criteria status — verified snapshot, 18 December 2026

| Area | Observed evidence | Remaining / limits |
|---|---|---|
| Product | 15 supplied historical written interviews; 101 anonymized competitor complaints; live aggregate: two non-test accounts reached answered practice | Accounts are not verified people. No mature D7 cohort, 20-user proof, revenue or three independent WTP experiments |
| Development | 43 API paths / 46 operations, strict structural OpenAPI request/response validation, typed browser client; PostgreSQL and desktop/mobile regression checks | Structural validation does not prove every business state |
| Agents | Owner Telegram request created Issue #29; bounded four-call run, 6,405 reported tokens, draft PR #30; reviewed corrections and six browser checks | Model proposal needed reviewer corrections. No zero-touch production or dollar billing claim |
| APIs | Gemini, Wikipedia and Open Library; retry/cache/circuit tests; generation quota regression | Long-term external-provider reliability is unmeasured |
| Load | Final seven-tier PostgreSQL/k6/Chromium run passed; zero HTTP/browser-flow errors, all checks passed; earlier failures retained | Short single-runner tests are not 100K concurrent-user or managed-cloud/HPA proof |
| Infrastructure | Live HostLab K3s/PostgreSQL/TLS; private Redis/BullMQ on-call queue, Prometheus/Alertmanager/Grafana; controlled phone alert 28 seconds; encrypted scheduled Mac backup and independent restore; isolated pod recovery and Redis AOF recovery | Single VPS, Mac availability required for off-host schedule; no automatic cross-server failover or managed DB; domain excluded by owner |
| Submission | Evidence, specs, Issues/PRs, presentation and source package | Instructor acceptance of post-deadline work; real market validation |

The owner paid 5,190 KZT/month for the VPS. No additional paid resources were authorized. Original Cloudflare data and bindings remain separate. Earlier direct-main changes cannot be retroactively made issue-first. Team approval was reported by the owner; individual contribution and customer evidence are not invented.
