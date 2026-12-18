# Private on-call and recovery

Use the pinned owner SSH key and root-only server configuration; never paste tokens into Issues or Telegram. Namespace: `learnly-hostlab`. Start diagnosis with readiness, pod events and bounded service logs. Prometheus, Grafana, Alertmanager and Redis are private ClusterIP services. Do not expose their ports for convenience.

Alert path: Prometheus → Alertmanager → authenticated on-call webhook → Redis/BullMQ → bounded read-only AI diagnosis → paired owner Telegram. AI receives sanitized aggregate operational data, not lectures or contacts. Retry is bounded; diagnosis has a fallback. A controlled notification reached the phone in 28 seconds; it was labeled a test and did not require an outage. Resolved delivery was observed separately. No automatic rollback is enabled.

If notifications fail, check on-call pod readiness and Redis connectivity/AOF before retrying. Do not delete Redis PVCs or clear all queues. Recovery evidence used an owned synthetic queue and verified persistence across a Redis restart. Isolated K3s recovery used a separate synthetic deployment and did not destroy the production database.

For data loss, keep the encrypted Mac snapshot and its private key. `offhost-backup.mjs verify` authenticates and verifies checksums; `local-restore` verifies a disposable independent database and referenced files. Production replacement is a separate recovery operation, never an implicit test step. Daily copy at 01:15 needs Mac power/network; loss of both machines is not covered. Record actual data age and total recovery duration; the measured two-second database restore is not end-to-end RTO.
