# Data model
Source of truth: ordered schema-only migrations drizzle/0000–0006. New migrations append; never edit applied SQL.
- profiles: unique id/code, wallet, XP, owned heroes, pet, inventory, aura, timezone, campaign, personal/avatar revisions.
- accounts / account_contacts / sessions / login_attempts: password identity, unique normalized contacts, hashed bearer sessions and throttling. Contact values are unverified.
- decks / runs / run_translations / reviews: private material, shuffled answer-key questions, answers/combat state and localized due review.
- friends / duels: directed friendship, host/guest answers and bounded competitive state.
- study_days / learning_rewards / coin_grants: replay-safe capped rewards and exceptional owner-requested grant.
- planner_events / planner_preferences / focus_sessions / lecture_notes: private schedules, focus clocks and notes (see exact names in migrations).
- avatar_uploads: upload quota and private R2 object association.

Critical invariants: non-negative wallet by conditional debit, answer CAS, one award per run/claim, normalized contact uniqueness, friend-only photo reads, no planner overlap, focus owner isolation. Tests exercise all these behaviors. Do not expose raw session/account/contact rows in logs.

HostLab adds PostgreSQL persistence through the compatibility adapter and private persistent avatar files. Redis contains only bounded on-call queue jobs/deduplication and sanitized operational data; it is not the source of truth for wallets, identities or lecture content. Encrypted off-host snapshots include PostgreSQL dumps and referenced private-upload files. Restore drills use disposable databases and do not replace production.
