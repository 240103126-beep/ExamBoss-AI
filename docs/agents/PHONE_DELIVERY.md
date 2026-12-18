# Owner phone delivery — Issue #29

Observed on 18 December 2026: the paired owner sent `/feature` requesting Tomorrow next to Today in the timetable, retaining Russian, English and Kazakh and adding a browser regression. The bot created [Issue #29](https://github.com/240103126-beep/Learnly/issues/29). The isolated bounded graph made four provider calls, reporting 6,405 tokens, and produced [PR #30](https://github.com/240103126-beep/Learnly/pull/30).

The initial proposal needed review: it attached the shortcut only at initial window load, used the wrong language/date source and placed its browser test outside discovery. Review commit `7e7a488` corrected these issues, retained profile timezone and moved the authenticated test under `tests/e2e/`. Six desktop/mobile cases passed; PR CI passed and the PR was merged into the completion branch. Production rollout is checked separately; a created Issue alone is not delivery.

The patch boundary now rejects Playwright specs outside the discovered directory. Earlier Issue #22 attempts stopped at the patch/QA boundary and are not counted as successful implementations. Production is not promoted automatically. Token values, owner chat identifiers and private model logs are not published.

Live rollout subsequently verified source `f29e9b9ed36951617573518b2b9d43ba3dc311cb`: Tomorrow on desktop/mobile in all three languages, existing synthetic account/profile/avatar preserved, invalid overposting rejected. See docs/infra/evidence/final-live.json.


## Owner-supplied chat receipt

[Telegram request and Issue acknowledgment](evidence/phone-request.png) is a rectangular crop of the screenshot supplied by the owner. [Crop/source provenance](evidence/phone-request-provenance.json) records its SHA-256 and pixel bounds. Other conversations and unrelated notifications are excluded. The owner authorized this public release under Issue #36.

It is a Telegram Desktop view of the paired chat: it establishes the visible command and acknowledgment, not independently which physical device sent it. The visible intake receipt does not replace the linked PR, QA and rollout evidence above. No model token, bot token or chat identifier is published.
