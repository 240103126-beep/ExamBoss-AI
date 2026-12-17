# Architecture — deployed truth and target separation
```mermaid
flowchart LR
 B[Browser RU/KZ/EN] --> W[Cloudflare Worker / inline UI]
 W --> D[(D1 / SQLite)]
 W --> R[(Private R2 avatars)]
 W --> G[Gemini API]
 B --> E[PDF.js / Mammoth local extraction]
 P[Platform sign-in headers] --> W
```
The deployed Worker is assembled from web/*.js and worker/*.js into dist/server/index.js. Browser document extraction avoids uploading binary lectures to a separate extraction provider. Session cookies are HttpOnly; session tokens and recovery codes are hashed in D1. No provider keys reach the browser.

Domain modules: learnly-core (battle/economy/reviews), duels (competitive state), studio (provider/localization), growth/planner (schedule/focus/mistakes), accounts (contact/profile/photo access), backend (routing). D1 batches/CAS protect state changes. Current source uses layered UI function extensions and a generated monolithic Worker; refactor boundaries are technical debt, not a microservice claim.

Target course infrastructure is separate from this working deployment. Containers/Kubernetes/IaC without a running cluster are preparation only. A D1-compatible Node runtime is useful for tests; it must not be presented as PostgreSQL production. Migration to PostgreSQL requires dialect integration tests before a switch.
