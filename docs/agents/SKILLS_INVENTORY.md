# Skills inventory and actual execution
Upstream source: garrytan/gstack, commit `37b3e49dfba2c55af12d7ab7d9ad1d13a7cc022b`; vendored under `.agents/upstream/gstack/`, including license. Native gstack binaries/session storage are unavailable. Installed does not mean executed.

| Skill | Scoped use in this change | Evidence / limit |
|---|---|---|
| office-hours | Read discovery and design handoff guidance | Recovered provenance; post-implementation review, not pre-code validation |
| plan-ceo-review | Read market and scope review | Product gaps explicitly retained |
| plan-design-review | Read seven-pass checklist | UI review guidance; native workflow not run |
| plan-eng-review | Read architecture review | ADRs, PG compatibility and contract checks |
| review | Read inline code-review procedure | Reviewed auth boundaries, response leakage and source spans |
| qa-only | Read report-only guidance | CI Playwright desktop/mobile; not native gstack QA |
| test-audit | Installed | Not executed |
| design-review | Read motion/accessibility guidance | No full native design score claimed |
| careful | Read safety guidance | No production writes or paid cloud creation |
| eval-plan | Read preregistration and budget guidance | Deterministic source-grounding test written before validator fix |

Three original skills in `.agents/skills/`: `learnly-invariants`, `learnly-contract`, `learnly-evidence`. All passed skill-creator validation. They guided integration assertions, generated contract checks and pilot deduplication. `npm run check` verifies the resulting implementation. Full native execution of ten upstream workflows remains an unmet criterion.
