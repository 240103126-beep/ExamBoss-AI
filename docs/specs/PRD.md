# Learnly PRD — current implementation, version 1
Track B: Duolingo-inspired adaptive learning for university exam preparation from user-owned lecture material. Current product is 18+ because the owner retained Gemini API age restrictions. Team: Adil, Nurdaulet, Aibek; approval reported by owner.

## Core outcome
Sign in → upload authorized text/PDF/DOCX → generate 5/10/15/20 questions → choose a deck/mode → answer a short adventure → receive explanatory feedback → review due cards and unresolved mistakes later.

## Acceptance criteria
- Phone/email/password signup and legacy login are supported. Contacts are explicitly unverified; no SMS/email code sender is configured. Recovery uses a hashed reserve code. Every account sees only its own lectures, notes and planner.
- Gemini requests are server-side, bounded and schema-validated. Provider errors preserve lecture drafts; generated questions are labeled AI only if actually produced. No paid fallback is silently enabled.
- Adventure HP accumulates server-side; enemies change, bosses open locations, all 12 locations loop to a next journey. Coin rewards are on defeats, not each answer. Retried answers cannot pay twice.
- Flashcards expose Show answer and Know/Don't know; wrong answers enter mistake review. Resolved mistakes leave the pending queue. Matching respects requested counts.
- Timetable rejects overlapping edits and uses revisions. Focus pause/resume, private notes and timer survive reloads. Idle focus does not mint coins.
- Friends are added by code; duels use identical questions and server time. Items and pet help do not affect duels.
- Photo uploads are cropped to a bounded JPEG, stored in R2 and readable only by the owner or added friends. Birthday/contact/bio are private.
- All 12 pets share one limited helper ability per adventure. Bought auras are visible on mobile and desktop and respect reduced motion.

## Explicit gaps against the course
No production voice grading, merchant payments or 20-user traction is claimed. learnly.kz now serves production with trusted HTTPS. Redis/BullMQ handles on-call notifications, and seven isolated modeled-DAU load tiers passed; these do not prove production high-concurrency capacity. HostLab Kubernetes/PostgreSQL, private telemetry dashboards and encrypted off-host backup have now been verified. See REQUIREMENTS_STATUS.md for evidence and next actions.
