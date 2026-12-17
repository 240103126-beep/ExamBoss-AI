---
name: learnly-contract
description: Add or review Learnly API routes and frontend data shapes, including contract drift and legacy account compatibility.
---
Read openapi.yaml and the owning worker module. Add request/response fields to the OpenAPI 3.1 schema before changing frontend assumptions. Generate types with `node scripts/contracts/generate.mjs`; run `npm run contract` and `npm run typecheck`. Route presence alone is not full schema coverage: identify remaining permissive schemas in the PR. Do not expose active question answers, contact data or object keys through state/friends. Existing usernames remain valid when contact registration changes.
