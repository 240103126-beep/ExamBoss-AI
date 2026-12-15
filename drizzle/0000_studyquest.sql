CREATE TABLE profiles (id TEXT PRIMARY KEY, name TEXT NOT NULL, code TEXT NOT NULL UNIQUE, coins INTEGER NOT NULL DEFAULT 0, xp INTEGER NOT NULL DEFAULT 0, hero TEXT NOT NULL DEFAULT 'knight', owned TEXT NOT NULL DEFAULT '["knight"]', created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE decks (id TEXT PRIMARY KEY, owner TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, questions TEXT NOT NULL, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE runs (id TEXT PRIMARY KEY, owner TEXT NOT NULL, deck TEXT NOT NULL, mode TEXT NOT NULL, questions TEXT NOT NULL, answers TEXT NOT NULL DEFAULT '[]', complete INTEGER NOT NULL DEFAULT 0, correct INTEGER NOT NULL DEFAULT 0, created TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE friends (owner TEXT NOT NULL, peer TEXT NOT NULL, PRIMARY KEY(owner,peer));
