#!/usr/bin/env bash
# Same-server backup; off-host disaster recovery is a separate requirement.
set -euo pipefail
umask 077
stamp=$(date -u +%Y%m%dT%H%M%SZ)
dest="/var/backups/learnly/$stamp"
install -d -m 700 "$dest"
k3s kubectl -n learnly-hostlab exec postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$dest/postgres.dump"
pod=$(k3s kubectl -n learnly-hostlab get pods -l app=learnly --field-selector=status.phase=Running -o jsonpath='{.items[0].metadata.name}')
k3s kubectl -n learnly-hostlab exec "$pod" -- tar -C /data -czf - uploads > "$dest/uploads.tar.gz"
(cd "$dest" && sha256sum postgres.dump uploads.tar.gz > SHA256SUMS)
# Retain seven days locally; only the exact owned backup tree is eligible.
find /var/backups/learnly -mindepth 1 -maxdepth 1 -type d -mtime +7 -exec rm -rf -- {} +
printf 'Backup completed: %s\n' "$stamp"
