# Backup and restore
Current production D1/R2 has not yet had a documented owner-approved restore drill in this remediation. Never report a local SQLite copy as a managed-production restore.

Portable PostgreSQL procedure: take an encrypted `pg_dump --format=custom` backup to private object storage; record checksum/date/schema version without credentials. Restore to a new isolated database using `pg_restore --no-owner --exit-on-error`; run migration-version, row-count, account isolation and wallet-invariant checks; test a disposable login; measure RPO/RTO and then delete the isolated environment only under the normal authorized cleanup policy. Store actual logs and measurements after execution.

Managed RDS template enables encryption, seven-day automated backup retention and deletion protection. No RDS backup exists before provisioning. R2/S3 objects require versioned backup and ownership mapping, not just DB dumps.

## Executed local PostgreSQL-engine drill
`node scripts/test-restore.mjs` created a full PGlite data-directory snapshot, changed the synthetic source balance, restored into a separate engine, compared every public table count and verified distinct account balances and source isolation. `evidence/local-restore.json` records checksum, size and measured restoration/check duration. No real users, production D1 or managed RDS were involved; production RPO/RTO remain unknown. This narrows the implementation risk but does not replace the required managed-cloud restore drill.
