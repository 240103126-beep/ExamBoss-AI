# Backup and restore
Current production D1/R2 has not yet had a documented owner-approved restore drill in this remediation. Never report a local SQLite copy as a managed-production restore.

Portable PostgreSQL procedure: take an encrypted `pg_dump --format=custom` backup to private object storage; record checksum/date/schema version without credentials. Restore to a new isolated database using `pg_restore --no-owner --exit-on-error`; run migration-version, row-count, account isolation and wallet-invariant checks; test a disposable login; measure RPO/RTO and then delete the isolated environment only under the normal authorized cleanup policy. Store actual logs and measurements after execution.

Managed RDS template enables encryption, seven-day automated backup retention and deletion protection. No RDS backup exists before provisioning. R2/S3 objects require versioned backup and ownership mapping, not just DB dumps.
