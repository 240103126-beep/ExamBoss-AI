---
name: learnly-invariants
description: Review or change Learnly battle, wallet, item, companion or duel behavior; verify server-side ownership and replay-safe rewards.
---
Read worker/learnly-core.js and the affected route. Preserve conditional wallet debit and CAS on run answers/combat; never trust client answer keys, coin amounts or player IDs. Keep companion/item help out of duels. An answer retry must not mint a second reward. Run `npm test` and `npm run test:postgres`; introduce a failing regression first for any newly reported invariant bug. Record the Issue and actual test output in PR evidence. Do not change historical migrations to fix current data.
