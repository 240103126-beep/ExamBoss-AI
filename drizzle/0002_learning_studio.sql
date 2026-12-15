ALTER TABLE decks ADD COLUMN lang TEXT NOT NULL DEFAULT 'ru';
--> statement-breakpoint
CREATE TABLE deck_translations (deck TEXT NOT NULL, lang TEXT NOT NULL, questions TEXT NOT NULL, PRIMARY KEY(deck,lang));
--> statement-breakpoint
CREATE TABLE run_translations (run TEXT NOT NULL, lang TEXT NOT NULL, questions TEXT NOT NULL, PRIMARY KEY(run,lang));
--> statement-breakpoint
CREATE TABLE learning_rewards (run TEXT PRIMARY KEY, owner TEXT NOT NULL, mode TEXT NOT NULL, amount INTEGER NOT NULL, day TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE ai_requests (id TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL, created TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending');
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN recovery_hash TEXT;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN password_version INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN timezone TEXT NOT NULL DEFAULT 'UTC';
