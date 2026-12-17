# Learnly operational runbooks

## 1. Elevated 5xx / failed deployment
Check readiness, collector RED metrics, current immutable image/commit and recent deploy. Preserve sanitized logs. Roll back to the previously verified image with `kubectl -n learnly-prod rollout undo deployment/learnly`; wait for readiness and run private-account smoke. Never roll back by dropping migrated columns. The current Cloudflare production uses native saved-version deployment; Kubernetes commands apply only after a cluster exists.

## 2. AI quota/timeout
Confirm error category, request deadline and provider status without printing keys/prompts. Leave saved lectures usable, preserve drafts and stop automatic retries on quota exhaustion. Do not enable a paid fallback. Current synchronous generation can occupy a request; queue migration is still required.

## 3. Database saturation
Inspect pg pool wait time, active connections, query latency and lock waits. Limit application replicas/pool budget to DB capacity. Avoid increasing HPA until a connection budget is calculated. Capture query plans with scrubbed parameters. Use managed backups for recovery; test restore in an isolated database, never overwrite production to demonstrate a drill.

## 4. Private photo failures
Check S3/R2 binding, allowed identity, revision URL and object presence. No public bucket ACLs. A missing photo falls back to the equipped hero; never publish contact or object-key tables as diagnostics.

## 5. Reward or session inconsistency
Stop the offending route if double-payout is verified; preserve the run ID and sanitized ledger evidence. Reproduce using a failing test and inspect CAS/transaction guards. Never reset all user balances. Rotate only compromised credentials and invalidate the affected sessions through normal server mechanisms.

Actual paging contacts, dev/prod domain and cloud console links remain unconfigured. A runbook document alone is not a completed drill.
