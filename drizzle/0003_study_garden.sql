CREATE TABLE mistake_status(owner TEXT NOT NULL,deck TEXT NOT NULL,question_key TEXT NOT NULL,resolved INTEGER NOT NULL DEFAULT 0,updated TEXT NOT NULL,PRIMARY KEY(owner,deck,question_key));
--> statement-breakpoint
CREATE TABLE timetable(id TEXT PRIMARY KEY,owner TEXT NOT NULL,title TEXT NOT NULL,day TEXT NOT NULL,start_min INTEGER NOT NULL,end_min INTEGER NOT NULL,kind TEXT NOT NULL DEFAULT 'study',deck TEXT,done INTEGER NOT NULL DEFAULT 0,deleted INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE INDEX timetable_owner_day ON timetable(owner,day);
--> statement-breakpoint
CREATE TABLE study_notes(owner TEXT NOT NULL,deck TEXT NOT NULL,body TEXT NOT NULL DEFAULT '',PRIMARY KEY(owner,deck));
