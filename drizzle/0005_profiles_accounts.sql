ALTER TABLE profiles ADD COLUMN birthday TEXT;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN bio TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN avatar_kind TEXT NOT NULL DEFAULT 'hero';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN avatar_hero TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN avatar_key TEXT;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN avatar_revision INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE profiles ADD COLUMN profile_revision INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
ALTER TABLE accounts ADD COLUMN contact_revision INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE account_contacts(owner TEXT NOT NULL,kind TEXT NOT NULL,value TEXT NOT NULL,verified INTEGER NOT NULL DEFAULT 0,PRIMARY KEY(kind,value),UNIQUE(owner,kind));
--> statement-breakpoint
CREATE INDEX account_contacts_owner ON account_contacts(owner);
--> statement-breakpoint
CREATE TABLE avatar_uploads(id TEXT PRIMARY KEY,owner TEXT NOT NULL,object_key TEXT NOT NULL,created TEXT NOT NULL);
