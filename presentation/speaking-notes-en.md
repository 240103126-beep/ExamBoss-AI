# Learnly — seven-minute English speaking script

11 slides. 420 seconds total. Three additional minutes for Q&A. Start already signed in and identify saved synthetic demo material.

## Slide 1 · 0:00–0:15

Learnly turns a student's own lecture into practice questions, explanations and a saved learning history. We are Adil, Nurdaulet and Aibek. This defense follows the product, engineering, one-feature demo and infrastructure sequence required by the course.

Sources: docs/specs/PRD.md; docs/product/research-provenance.md; original assets/cute illustrations

## Slide 2 · 0:15–0:45

The starting problem was repeated preparation. Students described forgetting lecture material and returning to the same notes. A separate AI chat did not keep their study history or a structured practice session. We chose a narrow educational workflow: students aged eighteen and over use their own course material. The game characters make practice more approachable, while the persistent workflow carries the learning task.

Sources: docs/product/cusdev-synthesis.md; docs/product/research-provenance.md

## Slide 3 · 0:45–1:30

We distinguish three kinds of evidence. First, the team supplied fifteen historical written interview records. Second, we collected and anonymized one hundred and one substantive low-star competitor complaints. Third, the live database snapshot shows two non-test accounts reaching answered practice. Accounts are not independently verified people, and competitor complaints are not Learnly customers. The older pilot contained twenty-one unique answers, including seven unsuccessful typed answers. That feedback led to separate accounts, answer choices and server-controlled rewards. Willingness to pay and day-seven retention still need real external validation.

Sources: docs/product/research-provenance.md; pilot-report.md; evidence/competitor-complaints.json; evidence/live-activation.json

## Slide 4 · 1:30–2:10

The browser extracts text from supported lecture files and sends it to the API. Gemini prepares questions with exact source quotes and offsets. The server validates those spans and stores the deck, answers and learning history in PostgreSQL. It also controls grading and rewards. Private avatar files use persistent storage. Wikipedia and Open Library provide additional references. The original Cloudflare application and its database remain separate from this HostLab deployment.

Sources: docs/specs/ARCHITECTURE.md; runtime/server.mjs; worker/learnly-core.js; worker/resources.js

## Slide 5 · 2:10–2:55

The owner sends a Telegram request, which creates a labeled GitHub Issue. Intake, product planning, architecture and development run in sequence. The runner preserves state, uses an isolated branch and limits retries and model calls. QA checks integration, contracts, browser behavior and security before review. The real Tomorrow-button task produced Issue twenty-nine and PR thirty with four model calls and six thousand four hundred and five reported tokens. Review corrected lifecycle, language, date and test-discovery problems before release. Ten upstream skills are installed and three custom skills are validated. Full native execution of all ten upstream workflows and an automatic dev-domain preview remain unproven.

Sources: docs/agents/PHONE_DELIVERY.md; GRAPH.md; SKILLS_INVENTORY.md; scripts/agents/graph.mjs; PR #30

## Slide 6 · 2:55–3:25

The API has forty-three paths and forty-six operations with structural contracts and checked client mappings. Six desktop and mobile browser cases cover the main behavior. Gemini creates questions, Wikipedia supplies context and Open Library finds related books. Timeouts and bounded retry, cache and circuit-breaker tests limit failures. While preparing this demo, we found a contract that only allowed a null source in answer feedback. A failing generated-lecture regression reproduced it; the strict source-span fix passed SQLite and PostgreSQL checks and the real site now accepts the answer.

Sources: openapi.yaml; tests/e2e; scripts/test-generation.mjs; Issue #31 / PR #32; scripts/test-resources.mjs

## Slide 7 · 3:25–4:00

This is the one feature we will demonstrate: a lecture becomes a practice session. Start already signed in, so we do not spend time on login. The student can provide PDF, DOCX, TXT or Markdown, choose five, ten, fifteen or twenty questions and keep the resulting set. Scanned documents require OCR. These screenshots use a synthetic computing lecture. The next screen uses a previously generated saved set, so this rehearsal does not spend money on a new model call or pretend that generation happened during the capture.

Sources: actual screenshots from the existing synthetic QA account; docs/agents/evals/live-generation.json

## Slide 8 · 4:00–4:45

Here is one question about random access memory. The student selects an answer, and the server returns feedback. The explanation includes an exact quote from the lecture: random access memory temporarily stores data used by running programs. That source remains inspectable beside the answer, while the session records progress and feeds later review. A matching quote helps the user check the response, but it does not guarantee that every model explanation is logically correct. We show this single end-to-end learning feature rather than tour unrelated screens.

Sources: actual feedback screenshot; scripts/test-grounding.mjs; docs/agents/evals/REPORT.md

## Slide 9 · 4:45–5:30

Production runs on one paid HostLab VPS in Almaty. Caddy fronts the Node API in K3s, with PostgreSQL and private persistent files. Prometheus and Alertmanager send sanitized operational data through a Redis and BullMQ queue to read-only AI diagnosis and Telegram. A clearly labeled controlled drill reached the phone in twenty-eight seconds without taking production down. We also restored data independently on the owner's Mac and checked isolated pod recovery and Redis AOF persistence. This is still one physical failure domain. The purchased learnly.kz domain now resolves to our VPS and serves trusted HTTPS. Caddy manages certificate renewal. The previous HostLab address redirects to learnly.kz. Separate dev, API and observability hostnames are not deployed.

Sources: infra/hostlab; docs/infra/evidence/phone-alert-drill.json; mac-independent-restore.json; redis-recovery.json; isolated-k3s-recovery.json

## Slide 10 · 5:30–6:30

The final PostgreSQL, k6 and Chromium run passed all seven modeled daily-active-user tiers. Every tier has zero HTTP errors and zero browser-flow failures. The model assumes sixty API actions per daily user, with a ten-second ramp, twenty-second hold and three browser flows per tier. External AI is disabled to control cost. Earlier runs exposed invalid harness routes, a shared proxy rate bucket and flaky locator waits. We corrected the routes, used session-aware limits and real keyboard input, while keeping thresholds enabled. Failed results remain in the repository. One hundred thousand modeled daily users is not one hundred thousand concurrent browsers. This short single-runner benchmark also does not prove managed-database, HPA or sustained-load capacity. We retain those limits alongside the measured results.

Sources: docs/load-testing/REPORT.md; evidence/corrected-summary.json; load/hybrid.js; https://github.com/240103126-beep/Learnly/actions/runs/50215498451

## Slide 11 · 6:30–7:00

The delivered result is a persistent lecture-to-practice workflow with source-based feedback, reviewed engineering changes and exercised recovery and alerting. The next product step is real external participation, repeat use and payment evidence. We do not claim twenty external users, mature day-seven retention or three independent willingness-to-pay experiments. The owner reports instructor permission for late improvements. Actual commit dates remain visible. The presentation cannot replace missing market validation or the instructor’s decision.

Sources: REQUIREMENTS_STATUS.md; docs/course-requirements.md; docs/product/evidence/live-activation.json
