# Development — grading reference

Vanilla JavaScript browser application and Worker-compatible service, with a Node/PostgreSQL HostLab adapter. Assembly produces worker/index.js; edit web modules, not generated output. Account isolation, wallets, forward-only migrations and original Cloudflare bindings are preserved.

OpenAPI describes 43 paths and 46 operations. Structural request/response validation runs on synthetic fixture exchanges and the live Node boundary; typed browser client is generated/checked. Invalid request counts and overposting return 400. Runtime response contract violations fail closed without logging private payloads. Full checks include PostgreSQL, grounding, retries/cache/circuit breaker, restore, resource behavior, security and generation deduplication/quota regressions. Six desktop/mobile browser cases cover registration, profile, practice, navigation and Tomorrow in three languages.

Issues and reviewed PRs carry changes. Owner Telegram Issue #29 produced PR #30 after four model calls (6,405 reported tokens). Reviewer corrected lifecycle, language/timezone and browser-test discovery. Initial proposal was not deployment-ready; bounded patch and QA failures remain visible. No automatic production promotion or fabricated dollar cost.


Issue #31 / PR #32 corrected a null-only source response contract found during defense preparation. The generated-lecture regression failed first, then passed on SQLite and PostgreSQL. The real saved-lecture answer returned 200 after rollout.
