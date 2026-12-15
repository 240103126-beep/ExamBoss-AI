ALTER TABLE profiles ADD COLUMN campaign INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN pet TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN inventory TEXT NOT NULL DEFAULT '{}';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN last_seen TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN theme TEXT NOT NULL DEFAULT 'forest';
--> statement-breakpoint
ALTER TABLE runs ADD COLUMN combat TEXT NOT NULL DEFAULT '{}';
--> statement-breakpoint
CREATE TABLE accounts (username TEXT PRIMARY KEY, profile_id TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, salt TEXT NOT NULL, platform_id TEXT UNIQUE, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE sessions (token_hash TEXT PRIMARY KEY, owner TEXT NOT NULL, expires TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE login_attempts (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE study_days (owner TEXT NOT NULL, day TEXT NOT NULL, reward INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(owner,day));
--> statement-breakpoint
CREATE TABLE reviews (owner TEXT NOT NULL, deck TEXT NOT NULL, question INTEGER NOT NULL, interval_days INTEGER NOT NULL DEFAULT 0, due TEXT NOT NULL, PRIMARY KEY(owner,deck,question));
--> statement-breakpoint
CREATE TABLE duels (id TEXT PRIMARY KEY, host TEXT NOT NULL, guest TEXT NOT NULL, title TEXT NOT NULL, questions TEXT NOT NULL, host_answers TEXT NOT NULL DEFAULT '[]', guest_answers TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL DEFAULT 'pending', created TEXT NOT NULL, started TEXT, host_reward INTEGER NOT NULL DEFAULT 0, guest_reward INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE payment_events (id TEXT PRIMARY KEY, owner TEXT NOT NULL, kind TEXT NOT NULL, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE subscriptions (owner TEXT PRIMARY KEY, customer TEXT, subscription TEXT, status TEXT NOT NULL DEFAULT 'inactive', until_date TEXT);
