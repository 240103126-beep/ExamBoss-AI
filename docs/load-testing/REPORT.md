# Hybrid load report
Actual initial run: [Actions 50082836996](https://github.com/240103126-beep/ExamBoss-AI/actions/runs/50082836996). Single GitHub Ubuntu runner, isolated Node + SQLite runtime, k6 protocol and Chromium simultaneously. Gemini disabled; public production untouched. Raw tier summaries are in `evidence/initial-hybrid/`.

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
