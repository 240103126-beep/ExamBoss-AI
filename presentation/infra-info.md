# Infrastructure — grading reference
Current live: Cloudflare Worker + D1 + R2. Prepared portable alternative: reverse proxy → Node → PostgreSQL/S3, with OTLP collector. Kubernetes dev/prod overlays, HPA, PDB, probes and network policy; Terraform VPC, EKS, nodes, RDS, Redis, S3, ECR, OIDC role and budgets. Configuration validation is not deployment.

Actual first hybrid run covers seven modeled-DAU tiers, with raw results and failures. Initial failure causes: invalid harness routes, browser age confirmation omission and shared-IP rate limits. No claim of 100K concurrent users or managed DB capacity. Read docs/load-testing/REPORT.md.

Local traces propagate incoming trace ID through API and DB, and logs omit test contact/password. Live LGTM/phone alerts, .kz DNS/TLS, zero-downtime rollout/rollback, managed backup restore, full queue integration and two production chaos drills remain unproven. Provider/domain account and approved cost plan are required before cloud provisioning.
