# Competitor pain mining — executed after the course deadline

Collected **101 unique substantive 1–3-star Duolingo iOS reviews** from Apple’s public review feeds, using 10 feed pages. Reviews were deduplicated by review ID and required at least 80 characters plus an explicit negative/friction cue. [Public source](https://apps.apple.com/us/app/duolingo-learn-languages/id570060128) and the exact feed URLs/hashes are recorded in [the anonymous manifest](evidence/competitor-complaints.json). Raw source snapshots remain private; no author names or verbatim review text is republished.

| Mention category | Reviews tagged |
|---|---:|
| monetization | 36 |
| learning_mentions | 42 |
| access_limits | 21 |
| support | 6 |
| pressure_retention | 15 |
| other | 25 |
| technical_reliability | 6 |

Tags come from published deterministic keyword rules in `scripts/qa/pain-mining.mjs`. Categories overlap and a keyword mention is not proof that the category caused the low rating. This is a purposive negative-review sample, not a representative sentiment estimate or evidence that these people want Learnly. The assistant inspected example complaints about ads/payment, unreliable access limits, pronunciation grading and streak pressure before interpreting the aggregate.

Product decisions: retain demo practice during AI outages; show honest cooldowns and preserve lecture drafts; reward learning completion rather than repeated clicking; keep personal lecture citations and mistake review central. These changes address observed competitor friction without claiming higher learning efficacy. Willingness to pay for Learnly remains unproven.
