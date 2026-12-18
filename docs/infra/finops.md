# Actual budget and limits

The owner paid for a HostLab VPS: **5,190 KZT per month**. Budget communicated: approximately 15,000 KZT total. The owner subsequently paid 9,590 KZT for one year of learnly.kz. The combined fixed baseline is approximately 5,989.17 KZT/month, excluding AI and other unmeasured costs. No additional paid cloud services were provisioned. Original provider services remain separate; no unknown bill is reported as zero.

K3s, PostgreSQL, Redis, monitoring and the on-call worker share the existing 2-vCPU / 4-GB server. This is a single failure domain, not managed high availability. Encrypted backups use the existing Mac; the scheduled copy needs that Mac awake and online. GitHub load tests use isolated runners, not production capacity.

Actual phone Issue #29 model usage: four calls, 6,405 provider-reported tokens. Reviewer corrections were required. No provider dollar receipt is available, so cost per feature is not invented. Additional alert diagnosis calls were exercised in a controlled drill; keep retries and retention bounded.

No merchant payments or revenue are enabled. Unit economics remain a model with explicit inputs: docs/product/unit-economics.md. Container and dependency scanning remain enforced.
