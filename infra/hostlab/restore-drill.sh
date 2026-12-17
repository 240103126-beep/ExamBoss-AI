#!/usr/bin/env bash
# Restore a snapshot into a disposable DB on the same server. Never replaces live data.
set -euo pipefail
: "${1:?Pass /var/backups/learnly/TIMESTAMP/postgres.dump}"
[[ "$1" == /var/backups/learnly/*/postgres.dump ]]
[[ -f "$1" ]]
db="learnly_restore_$(date -u +%Y%m%d%H%M%S)"
ns=learnly-hostlab
cleanup() { k3s kubectl -n "$ns" exec postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" dropdb -U "$POSTGRES_USER" --if-exists "$1"' sh "$db"; }
trap cleanup EXIT
k3s kubectl -n "$ns" exec postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" createdb -U "$POSTGRES_USER" "$1"' sh "$db"
k3s kubectl -n "$ns" exec -i postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" pg_restore -U "$POSTGRES_USER" --exit-on-error --no-owner -d "$1"' sh "$db" < "$1"
query='SELECT (SELECT count(*) FROM profiles), (SELECT count(*) FROM accounts), (SELECT count(*) FROM runs), (SELECT COALESCE(sum(coins),0) FROM profiles);'
original=$(k3s kubectl -n "$ns" exec postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "$1"' sh "$query")
restored=$(k3s kubectl -n "$ns" exec postgres-0 -- sh -c 'PGPASSWORD="$POSTGRES_PASSWORD" psql -U "$POSTGRES_USER" -d "$1" -tAc "$2"' sh "$db" "$query")
[[ "$original" == "$restored" ]]
printf 'RESTORE_OK aggregate profiles/accounts/runs/coins=%s\n' "$restored"
