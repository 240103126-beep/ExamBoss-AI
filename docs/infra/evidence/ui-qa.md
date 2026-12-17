# Local browser QA — 17 December 2026
A fresh synthetic account was registered through the real browser UI, recovery-code dialog closed, and library opened. Searching “software testing” returned four Wikipedia articles and four Open Library books with source attribution. Sign-out and subsequent password sign-in returned the saved profile. Production user state was not used.

Login has no age checkbox; age confirmation belongs to registration. A proposed harness change to check it during login was removed after observing the actual interface. The next hybrid run captures screenshots on failure; the original navigation timeout cause is not yet conclusively established.
