ALTER TABLE timetable ADD COLUMN revision INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE timetable ADD COLUMN note TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
CREATE TABLE learning_preferences(owner TEXT PRIMARY KEY,active_topic TEXT NOT NULL DEFAULT 'demo',day_start INTEGER NOT NULL DEFAULT 480,day_end INTEGER NOT NULL DEFAULT 1320);
--> statement-breakpoint
CREATE TABLE focus_sessions(id TEXT PRIMARY KEY,owner TEXT NOT NULL,deck TEXT NOT NULL,goal TEXT NOT NULL DEFAULT '',planned_minutes INTEGER NOT NULL,elapsed_ms INTEGER NOT NULL DEFAULT 0,last_tick INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'running',created TEXT NOT NULL,finished TEXT);
--> statement-breakpoint
CREATE INDEX focus_sessions_owner_created ON focus_sessions(owner,created);
--> statement-breakpoint
CREATE UNIQUE INDEX focus_sessions_one_active ON focus_sessions(owner) WHERE status IN ('running','paused');
