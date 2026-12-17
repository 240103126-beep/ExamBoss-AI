# Infrastructure and AI costs
No new cloud resources or domain were purchased. Current native Sites billing receipts and provider bills are not exposed to this workspace, so actual monthly cloud spend is unknown.

Actual agent run usage is recorded in docs/agents/runs: 2228 provider-reported tokens in the first successful bounded run. No dollar price is assumed and no fictitious $/feature is supplied.

Capacity model must include: fixed cluster/control plane and NAT costs, DB/PgBouncer, Redis/queue, object storage/egress, telemetry retention, load-generator minutes, AI input/output tokens. The AWS scaffold is not a budget recommendation. Before deployment, choose a provider/region appropriate for .kz hosting and an explicit monthly ceiling; configure billing alerts and a test spending cap. Use short-lived load environments and shut them down after preserving evidence.

Unit-economics calculator: docs/product/unit-economics.md. Rates are explicit inputs rather than fabricated current prices.

Container scan initially failed on fixed Debian vulnerabilities and the bundled npm tar dependency. The runtime image now upgrades Debian packages during build and removes unused npm/yarn CLI installations. Trivy remains enforced rather than suppressing its findings; rerun required.
