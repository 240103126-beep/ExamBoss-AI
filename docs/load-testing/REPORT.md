# Hybrid load report
Actual initial run: [Actions 50082836996](https://github.com/240103126-beep/Learnly/actions/runs/50082836996). Single GitHub Ubuntu runner, isolated Node + SQLite runtime, k6 protocol and Chromium simultaneously. Gemini disabled; public production untouched. Raw tier summaries are in `evidence/initial-hybrid/`.

**These are modeled daily active users, not concurrent users or external customers.** Model: 600 session seconds and 60 API actions per DAU per day. Each tier ramps for 10 seconds and holds for 20 seconds; browser sample is small. This short local benchmark cannot establish cloud capacity, managed PostgreSQL performance or HPA behavior.

| Modeled DAU | HTTP requests | p95 ms | HTTP error rate | LCP p95 ms | CLS p95 |
|---:|---:|---:|---:|---:|---:|
| 1,000 | 27 | 28.24 | 0.00% | 848 | 0.020 |
| 5,000 | 102 | 20.65 | 7.84% | 496 | 0.020 |
| 10,000 | 186 | 20.48 | 7.53% | 548 | 0.032 |
| 25,000 | 447 | 1.49 | 6.94% | 520 | 0.032 |
| 50,000 | 708 | 1.25 | 18.79% | 532 | 0.020 |
| 75,000 | 839 | 1.26 | 33.61% | 516 | 0.021 |
| 100,000 | 981 | 1.52 | 43.32% | 544 | 0.032 |

Initial suite failed its global thresholds. A low p95 at high tiers is misleading because rejected requests are cheap. Invalid search routes generated failures, browser login did not reach the application navigation, and traffic from one IP crossed the 600/minute application limit at higher tiers. Reported browser Web Vitals describe initial page interaction, not successful completion of every learning flow.

Fixes: use actual study-context/lecture routes; capture browser failure screenshots and bound the browser iterations; limit browser runs to three complete flows. Rate limiting remains enabled: a distributed-user benchmark requires representative source IPs or a separately reviewed isolated benchmark configuration. Do not globally disable production protection to obtain a green chart.

Not measured: DB CPU/connection saturation, memory/CPU USE, network egress, HPA replicas, cloud billing, sustained 100K concurrent sessions. Separate local smoke: 80 requests, zero errors, p95 58.61 ms; not a scale proof. Corrected CI run must be assessed separately before promotion.

## PostgreSQL rerun — 18 December 2026

[Actions 50187356834](https://github.com/240103126-beep/Learnly/actions/runs/50187356834), source 43a01a7. PostgreSQL 17, structural runtime guards and session-aware rate limits enabled; metered AI disabled. All seven tiers returned zero protocol HTTP errors. **The overall run failed** because Chromium timed out activating the demo at 10K and 75K tiers. Four other full browser tiers plus 1K passed, but that does not cancel failed cases. Native keyboard activation was used due to earlier k6 locator-click issues; independent Playwright mouse checks passed. Browser failures are retained, not suppressed.

| Modeled DAU | API p95 ms | HTTP errors | Browser-flow failures |
|---:|---:|---:|---:|
| 1000 | 76.91 | 0.00% | 0 |
| 5000 | 23.53 | 0.00% | 0 |
| 10000 | 22.27 | 0.00% | 1 |
| 25000 | 5.69 | 0.00% | 0 |
| 50000 | 5.52 | 0.00% | 0 |
| 75000 | 5.44 | 0.00% | 2 |
| 100000 | 5.25 | 0.00% | 0 |

Aggregate raw tier summaries for this failed run: evidence/failed-postgres-50187356834/. These short single-runner measurements do not certify managed-DB/HPA, sustained load, simultaneous-user capacity or successful browser journeys at every tier. The run remains a failed verification item until a corrected repeated browser benchmark succeeds.

## Final corrected hybrid run — PASS

[Actions 50215498451](https://github.com/240103126-beep/Learnly/actions/runs/50215498451), source c0e29d9. All seven tiers passed, with zero HTTP errors, zero browser-flow errors and all checks passing. Browser controls receive real native keyboard input after DOM focus/scroll; result assertions remain enabled. Earlier locator-based click/press/fill attempts were flaky. This keyboard scenario does not replace the separate Playwright mouse tests. [Grafana keyboard API](https://grafana.com/docs/k6/latest/javascript-api/k6-browser/keyboard/).

| Modeled DAU | API p95 ms | HTTP errors | Checks passed | Browser-flow failures |
|---:|---:|---:|---:|---:|
| 1000 | 28.53 | 0% | 100% | 0 |
| 5000 | 18.11 | 0% | 100% | 0 |
| 10000 | 17.48 | 0% | 100% | 0 |
| 25000 | 4.95 | 0% | 100% | 0 |
| 50000 | 4.73 | 0% | 100% | 0 |
| 75000 | 4.15 | 0% | 100% | 0 |
| 100000 | 3.35 | 0% | 100% | 0 |

Raw aggregates: evidence/corrected-hybrid/. Source/summary: evidence/corrected-summary.json. The prior failed PostgreSQL run remains in evidence/failed-postgres-50187356834/. The model uses 60 API actions per DAU per day, 10-second ramp and 20-second hold per tier, three browser flows per tier and 60-second inter-tier pauses. This is a short single-runner, synthetic benchmark, not 100K concurrent users, real traction, cloud HPA/managed-DB capacity or sustained-load proof. External AI was disabled.


## Detailed metrics and unresolved measurement gaps

[Expanded measured table](evidence/corrected-metrics.md) and [machine-readable values](evidence/corrected-metrics.json) expose configured protocol/browser VUs, target/achieved request rate, API p50/p95 and frontend LCP/FCP/INP. p99 was not exported and is marked N/M. Browser resource-request failure rates were nonzero despite successful asserted learning flows; their exact causes are not established from aggregate data. Zero protocol errors must not be read as zero failed browser resource requests. DB CPU/connections, production pod/HPA count, cloud costs and under-load dashboard exports remain unmeasured. No before/after production bottleneck claim is inferred from the isolated harness fixes.
