# Detailed final-run measurements

Derived only from corrected-hybrid/tier-*.json, Actions run 50215498451. Response times and Web Vitals are milliseconds. Browser VUs are configured counts, not customer numbers. Protocol VUs are preallocated, not a measured maximum of simultaneous people. Achieved RPS is the exported protocol request rate across the measured run, including its fixture phase; it is not steady-state capacity.

| Modeled DAU | Protocol / browser VUs | Target RPS | Achieved RPS | API p50 / p95 / p99 ms | LCP / FCP / INP p95 ms | Protocol errors | Browser network failures | Flow errors |
|---:|---:|---:|---:|---|---|---:|---:|---:|
| 1,000 | 2 / 1 | 0.69 | 0.94 | 9.51 / 28.53 / N/M | 520.40 / 466.00 / 62.40 | 0.00% | 5.56% | 0 |
| 5,000 | 5 / 1 | 3.47 | 3.37 | 2.52 / 18.11 / N/M | 159.20 / 134.80 / 71.20 | 0.00% | 5.56% | 0 |
| 10,000 | 10 / 1 | 6.94 | 6.02 | 1.99 / 17.48 / N/M | 163.60 / 130.80 / 71.20 | 0.00% | 5.56% | 0 |
| 25,000 | 24 / 1 | 17.36 | 14.36 | 1.82 / 4.95 / N/M | 167.60 / 123.20 / 78.40 | 0.00% | 5.56% | 0 |
| 50,000 | 47 / 1 | 34.72 | 28.25 | 1.83 / 4.73 / N/M | 159.20 / 123.60 / 62.40 | 0.00% | 5.56% | 0 |
| 75,000 | 70 / 1 | 52.08 | 42.34 | 1.62 / 4.15 / N/M | 172.00 / 139.20 / 64.00 | 0.00% | 5.56% | 0 |
| 100,000 | 93 / 1 | 69.44 | 55.99 | 1.46 / 3.35 / N/M | 159.20 / 123.60 / 62.40 | 0.00% | 5.56% | 0 |

N/M means not measured/exported. p99 cannot be reconstructed from aggregate p95. Browser network failures were nonzero even though the asserted learning flows passed; raw status/URL traces were not preserved, so their cause is not claimed. Zero protocol errors and zero flow errors do not mean every browser resource request succeeded.

DB CPU and connection saturation: N/M. HPA/pod replica counts: N/A (isolated Node/PostgreSQL workflow, not a production cluster test). Managed-cloud cost: N/M. External AI was disabled and no metered cloud load target was provisioned. GitHub runner cost/credits were not recorded and are not asserted to be zero. This report supplements the original failures and tuning narrative rather than replacing them.
