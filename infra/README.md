# Infrastructure: prepared, not provisioned
The owner has not bought a domain/server. No Terraform apply, AWS spend, DNS changes, cluster deployment or TLS A+ result is claimed. The existing Cloudflare app remains live.

Portable runtime: PostgreSQL via pg pool (10 connections/pod), private S3-compatible photos, Node 25, OTel traces and metrics. `node runtime/server.mjs --migrate` runs forward migrations with a PostgreSQL advisory lock. Tests use the PGlite PostgreSQL engine, not RDS.

Kubernetes: dev/prod namespaces, rollout strategy, HPA, PDB, health probes, resource/security limits, ingress and ingress-only network policy. Replace example.kz and image reference with owned verified resources. Install metrics-server, ingress-nginx, cert-manager and the LGTM stack; provide an External Secrets-managed learnly-runtime secret and correct namespace/certificate settings. Production S3 access should use IRSA/workload identity rather than static credentials.

Terraform remains an **incomplete, unapplied** AWS scaffold. It includes VPC/NAT, registry, private S3, EKS and node group, PostgreSQL, Redis, OIDC deploy role and budget configuration. Route53/domain, state bucket bootstrap, workload identity and cluster add-ons still need an owned provider/account configuration. It must not be described as 100% IaC deployment. AWS baseline can exceed the previously discussed student budget; do not apply before an approved costed plan. Terraform validate and both kubectl kustomize overlays pass locally; no real cluster rollout has been executed.

Storage dialect adapter covers Learnly's narrow SQL subset. A real PostgreSQL service, concurrency/load suite, PgBouncer capacity tuning, restore drill and object-store integration must pass before replacing Cloudflare production.
