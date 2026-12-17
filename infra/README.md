# Infrastructure: prepared, not provisioned
The owner has not bought a domain/server. No Terraform apply, AWS spend, DNS changes, cluster deployment or TLS A+ result is claimed. The existing Cloudflare app remains live.

Portable runtime: PostgreSQL via pg pool (10 connections/pod), private S3-compatible photos, Node 25, OTel traces and metrics. `node runtime/server.mjs --migrate` runs forward migrations with a PostgreSQL advisory lock. Tests use the PGlite PostgreSQL engine, not RDS.

Kubernetes: dev/prod namespaces, rollout strategy, HPA, PDB, health probes, resource/security limits, ingress and ingress-only network policy. Replace example.kz and image reference with owned verified resources. Install metrics-server, ingress-nginx, cert-manager and the LGTM stack; provide an External Secrets-managed learnly-runtime secret and correct namespace/certificate settings. Production S3 access should use IRSA/workload identity rather than static credentials.

Terraform is an initial **incomplete** AWS scaffold (registry, private S3, control plane and DB). It lacks worker node groups, NAT/egress, Redis, Route53/domain, OIDC deploy role, state bucket bootstrap and budgets. It must not be described as 100% IaC deployment. AWS baseline can exceed the previously discussed student budget; do not apply before an approved costed plan. Kubernetes files are also unverified until kubectl/kustomize validation and a real cluster rollout.

Storage dialect adapter covers Learnly's narrow SQL subset. A real PostgreSQL service, concurrency/load suite, PgBouncer capacity tuning, restore drill and object-store integration must pass before replacing Cloudflare production.
