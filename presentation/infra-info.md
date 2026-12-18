# Infrastructure — grading reference

Live: https://learnly.kz — Caddy TLS → single HostLab K3s → Node API → PostgreSQL 17 and persistent private uploads. Existing Cloudflare/D1/R2 remains separate. VPS costs 5,190 KZT/month; The owner subsequently paid 9,590 KZT for learnly.kz.

Private ClusterIP services: Prometheus, Grafana, Alertmanager, authenticated Redis/AOF and BullMQ on-call worker. Controlled Prometheus→Alertmanager→queue→AI→Telegram notification delivered in 28 seconds without taking down production. Diagnosis is read-only; no automatic rollback. Queue scope is notifications, not lecture generation.

Daily VPS backup plus encrypted Mac schedule at 01:15. Actual independent Mac PostgreSQL restore checked four profiles, four accounts, 17 runs, zero account orphans/negative wallets and one referenced avatar. Restore step took two seconds; this is not total disaster-recovery time. Mac must be awake and online. Isolated K3s pod recovered in six seconds; Redis AOF probe survived a five-second restart. No production database destruction was performed.

Seven modeled-DAU load tiers use an isolated GitHub runner with PostgreSQL, k6 and Chromium, external AI disabled and request protection enabled. See docs/load-testing/REPORT.md for results and retained failures. Not demonstrated: managed DB, multi-node HA/HPA, cross-server automatic failover or 100K concurrent users. Terraform remains an unapplied scaffold.


Domain update: learnly.kz and www resolve to the existing VPS. Trusted Let's Encrypt certificates are installed; HTTP, www and the former HostLab URL redirect to https://learnly.kz. Caddy manages renewal, but no future renewal has yet occurred. SSL Labs completed the public endpoint assessment with A+; raw report and screenshot are in docs/infra/. Automatic future renewal has not yet occurred. Separate dev, api and obs hostnames are not deployed.
