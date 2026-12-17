#!/usr/bin/env bash
# Run from the exact uploaded git-archive release directory; secrets are outside source.
set -euo pipefail
: "${SOURCE_COMMIT:?Set exact source SHA}"
: "${APP_DOMAIN:?Set the owned host name}"
[[ "$SOURCE_COMMIT" =~ ^[0-9a-f]{40}$ ]]
[[ "$APP_DOMAIN" =~ ^[a-z0-9.-]+$ ]]
image="learnly:$SOURCE_COMMIT"
job="migrate-${SOURCE_COMMIT:0:12}"
install -d -m 700 /etc/learnly /var/backups/learnly
install -m 700 infra/hostlab/backup.sh /usr/local/sbin/learnly-backup
install -m 700 infra/hostlab/restore-drill.sh /usr/local/sbin/learnly-restore-drill
install -m 644 infra/hostlab/learnly-backup.service infra/hostlab/learnly-backup.timer /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now learnly-backup.timer
# No secrets are copied into the build context or image.
docker build -t "$image" . > /etc/learnly/build.log 2>&1
docker save "$image" | k3s ctr images import - > /etc/learnly/image-import.log 2>&1
k3s kubectl create namespace learnly-hostlab --dry-run=client -o yaml | k3s kubectl apply -f -
k3s kubectl -n learnly-hostlab create secret generic postgres-auth --from-env-file=/etc/learnly/postgres.env --dry-run=client -o yaml | k3s kubectl apply -f -
k3s kubectl -n learnly-hostlab create secret generic learnly-runtime --from-env-file=/etc/learnly/runtime.env --dry-run=client -o yaml | k3s kubectl apply -f -
k3s kubectl -n learnly-hostlab create secret generic grafana-auth --from-env-file=/etc/learnly/grafana.env --dry-run=client -o yaml | k3s kubectl apply -f -
k3s kubectl apply -f infra/hostlab/observability.yaml
if [[ -f /etc/learnly/alerting.env ]]; then
  k3s kubectl -n learnly-hostlab create secret generic alert-credentials --from-env-file=/etc/learnly/alerting.env --dry-run=client -o yaml | k3s kubectl apply -f -
  k3s kubectl -n learnly-hostlab create secret generic redis-config --from-file=redis.conf=/etc/learnly/redis.conf --dry-run=client -o yaml | k3s kubectl apply -f -
  k3s kubectl -n learnly-hostlab create secret generic alert-webhook --from-file=token=/etc/learnly/alert-webhook-token --dry-run=client -o yaml | k3s kubectl apply -f -
  sed -e "s|IMAGE_PLACEHOLDER|$image|g" -e "s|COMMIT_PLACEHOLDER|$SOURCE_COMMIT|g" infra/hostlab/alerting.yaml | k3s kubectl apply -f -
fi
k3s kubectl apply -f infra/hostlab/database.yaml
k3s kubectl -n learnly-hostlab rollout status statefulset/postgres --timeout=180s
sed -e "s|IMAGE_PLACEHOLDER|$image|g" -e "s|MIGRATION_PLACEHOLDER|$job|g" infra/hostlab/migrate.yaml | k3s kubectl apply -f -
k3s kubectl -n learnly-hostlab wait --for=condition=complete "job/$job" --timeout=180s
sed "s|IMAGE_PLACEHOLDER|$image|g" infra/hostlab/app.yaml | k3s kubectl apply -f -
if ! k3s kubectl -n learnly-hostlab rollout status deployment/learnly --timeout=180s; then
  k3s kubectl -n learnly-hostlab rollout undo deployment/learnly || true
  exit 1
fi
curl -fsS --retry 10 --retry-delay 2 --retry-all-errors --max-time 10 http://127.0.0.1:30080/health/ready
sed "s|DOMAIN_PLACEHOLDER|$APP_DOMAIN|g" infra/hostlab/Caddyfile > /etc/learnly/Caddyfile.next
install -d -o caddy -g caddy -m 750 /var/log/caddy
touch /var/log/caddy/learnly.jsonl
chown caddy:caddy /var/log/caddy/learnly.jsonl
chmod 640 /var/log/caddy/learnly.jsonl
bash infra/hostlab/enable-proxy-tracing.sh
/usr/local/bin/caddy validate --config /etc/learnly/Caddyfile.next --adapter caddyfile
cp /etc/caddy/Caddyfile /etc/learnly/Caddyfile.previous
install -m 644 /etc/learnly/Caddyfile.next /etc/caddy/Caddyfile
systemctl restart caddy
curl -fsS --retry 6 --retry-delay 3 --retry-all-errors --max-time 15 "https://$APP_DOMAIN/health/ready"
printf '\nDeployed source %s on https://%s\n' "$SOURCE_COMMIT" "$APP_DOMAIN"
