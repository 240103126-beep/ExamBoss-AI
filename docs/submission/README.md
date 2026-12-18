# Submission and verification

Public repository: https://github.com/240103126-beep/Learnly

Production: https://learnly.kz

Start with [the evidence index](EVIDENCE_INDEX.md), then inspect linked source, run logs and CI. This document is not a completion certificate.

## Submission

Download [github-link.txt](../../github-link.txt) and upload it to Moodle. A link in Moodle comments does not meet the rubric. This work does not submit to Moodle on the owner's behalf.

The [presentation guide](../../presentation/README.md) identifies the English deck, editable PowerPoint, short references and speech scripts.

## Time and provenance

The supplied [rubric](../course-requirements.md) says 17 December, 23:59 and excludes late commits. On 18 December the owner answered that the instructor permitted late improvements. This is an owner report, not an instructor document. The instructor decides acceptance. Dates, historical failures and earlier direct-main commits remain intact.

[commit-audit.json](commit-audit.json) records commits reachable from the audited base, author/committer dates, Issue references and the earliest history of required deliverables. The cutoff uses Asia/Almaty (UTC+05:00), the owner's timezone; the rubric does not name one. It is an aid, not a claim that all earlier commits qualify. Issue labels and chronology must also be checked on GitHub. The publication commit necessarily follows the report's audited base.

[artifact-manifest.json](artifact-manifest.json) records SHA-256 hashes of presentation files and the supplied rubric. Raw interviews, credentials, learning exports and server backups are excluded.

## Reproduce checks

```sh
npm ci
npm run check
npm run validate
npx playwright install chromium
npm run test:e2e
npm run submission
```

Node 25 is required. Local tests bind loopback ports and use isolated fixtures; no production DB or metered AI key is needed. The submission check covers required files, local links in grading entry points and artifact hashes. CI runs full-history Gitleaks and Semgrep.

The load report links the actual Actions run and raw aggregates. Its isolated runtime disables metered AI; the benchmark does not establish production capacity.

## Remaining grading risks

- Independent ICP recruitment, three WTP proofs, 20 external users, mature D7 retention, measured unit economics and three public <24-hour external-feedback cycles remain incomplete or unverified.
- Pre-code reviews and ten complete upstream skill executions are not proved by installed files or later reviews.
- Phone delivery produced a working reviewed feature, but no automatic isolated dev.kz preview. Dollar cost lacks billing evidence.
- One VPS is narrower than managed multi-node production: separate service hosts, managed DB/pooling, full OTel trace chain, WAF, remote-state IaC and keyless secret-management guarantees are not all established.
- The passing benchmark uses modeled DAU, short stages and one isolated runner. Production saturation and sustained high concurrency remain unmeasured.

Do not mark these complete without new evidence. Fabricated users, payments, skill runs, screenshots or backdated commits would undermine the submission.
