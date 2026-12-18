# Learnly

Learnly turns a student's own lecture into practice questions with source quotes, an adventure battle and targeted review. It saves study history and includes flashcards, mistakes review, a planner, focus sessions, friends, heroes and pets. The AI-backed service is for users aged 18+.

**Production: [https://learnly.kz](https://learnly.kz)** · **[Grading evidence](docs/submission/EVIDENCE_INDEX.md)** · **[English defense slides](presentation/final_presentation.pdf)**

## Start here for grading

| Material | Purpose |
|---|---|
| [Evidence index](docs/submission/EVIDENCE_INDEX.md) | Course sections mapped to implementation, execution evidence and gaps |
| [Requirements status](REQUIREMENTS_STATUS.md) | Current results and limitations |
| [Original rubric](docs/course-requirements.md) | Supplied requirements, preserved without rewriting |
| [Submission notes](docs/submission/README.md) | Checks, timestamp audit and reported late-work permission |
| [Deck PDF](presentation/final_presentation.pdf), [editable PowerPoint](presentation/final_presentation.pptx) | 11 English slides in the required seven-minute sequence |
| [Simple English speech](presentation/speaking-notes-simple-en.md) | One script per slide |
| [Product](presentation/product-info.md), [development](presentation/dev-info.md), [infrastructure](presentation/infra-info.md) | Separate short grading references, also available as PDFs |
| [Moodle link file](github-link.txt) | Download and upload this .txt file to Moodle |

Team: Adil, Nurdaulet and Aibek. The owner reports instructor approval for a three-person team and, on 18 December, permission for late improvements. The rubric says 17 December, 23:59. Actual dates remain unchanged; [the audit](docs/submission/commit-audit.json) identifies later work. These owner reports do not replace the instructor's decision or prove individual contributions.

## Live deployment

learnly.kz uses the owner's existing HostLab VPS in Almaty. Let's Encrypt certificates are managed by Caddy. HTTP, www.learnly.kz and the previous HostLab address redirect to the production URL. [Domain checks](docs/infra/evidence/domain-live.json) include DNS, trusted TLS and authenticated desktop/mobile checks.

The API shares the production hostname at /api/*. Separate api, dev and observability hostnames are **not deployed**. Monitoring remains private. This single VPS runs K3s, PostgreSQL, persistent private uploads and the on-call queue; it does not provide multi-node high availability or a managed database.

The [original Cloudflare application](https://studyquest-adil-161226.grandcouch16.chatgpt.site/) is separate. Its D1/R2 bindings and accounts have not been migrated to HostLab. Historical snapshots retain the URL and source version that were tested.

```mermaid
flowchart LR
  B[Browser RU / KZ / EN] --> C[learnly.kz / Caddy HTTPS]
  C --> N[K3s Node API and frontend]
  N --> PG[(PostgreSQL)]
  N --> F[Private persistent uploads]
  N --> G[Gemini questions and tutor]
  N --> R[Wikipedia / Open Library]
  N --> O[OpenTelemetry Collector]
  O --> M[Private monitoring]
  M --> A[Alertmanager]
  A --> Q[Redis / BullMQ]
  Q --> T[Read-only AI diagnosis / Telegram]
```

## Local quickstart

Use Node 25:

```sh
npm ci
npm run build
npm start
```

Open http://127.0.0.1:8766 and create a synthetic account. Local mode uses SQLite and a local upload folder. Without a Gemini key, AI generation reports unavailable; demo learning remains usable. Set credentials only in ignored local environment files. Never commit keys, private exports or backups.

Production Node mode requires DATABASE_URL and private S3 storage, or explicit persistent filesystem mode on HostLab. Run `node runtime/server.mjs --migrate` as a pre-deploy job. See [operating instructions](infra/hostlab/README.md).

## Verification

```sh
npm run check
npm run validate
npx playwright install chromium
npm run test:e2e
npm run submission
```

`check` covers integration, upgrade, strict OpenAPI contracts, types, PostgreSQL compatibility, secrets, grounding, API resilience, backups, generation and agent boundaries. The contract has 43 paths / 46 operations. CI also runs full-history Gitleaks and Semgrep. The separate [load workflow](.github/workflows/load.yml) runs k6 and Chromium against an isolated runtime with metered AI disabled; its tiers model daily activity, not 100K simultaneous browsers. [Report and retained failures](docs/load-testing/REPORT.md).

## Scope and evidence

There are [15 supplied historical written interview records with privacy-reduced summaries](docs/product/cusdev-log.md), 101 anonymized competitor complaints and a snapshot of two non-test accounts reaching answered practice. These do not independently prove 20 external users, D7 retention, paid demand or three willingness-to-pay experiments. See [research provenance](docs/product/research-provenance.md).

The [phone feature](docs/agents/PHONE_DELIVERY.md) records Issue #29 → bounded graph → reviewed PR #30, four model calls and 6,405 reported tokens. An automatic dev.learnly.kz preview remains missing. A controlled alert reached Telegram in 28 seconds; this was not a real outage. [Recovery evidence](docs/infra/backup-restore-drill.md) distinguishes drills from guarantees.

Changes use labeled Issues and linked PRs. Earlier direct-main history remains visible and cannot become issue-first retroactively. See [AGENTS.md](AGENTS.md) and [CHANGELOG.md](CHANGELOG.md). No merchant payment flow or revenue is claimed.
