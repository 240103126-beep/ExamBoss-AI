#!/usr/bin/env bash
# Verified official Caddy release. Collector endpoint is PRIVATE ClusterIP only.
set -euo pipefail
version=2.11.9
install -d -m 700 /etc/learnly/caddy-release
cd /etc/learnly/caddy-release
archive="caddy_${version}_linux_amd64.tar.gz"
curl -fsSLO "https://github.com/caddyserver/caddy/releases/download/v$version/$archive"
curl -fsSLo checksums.txt "https://github.com/caddyserver/caddy/releases/download/v$version/caddy_${version}_checksums.txt"
grep " $archive\$" checksums.txt > selected.sha512
sha512sum -c selected.sha512
tar -xzf "$archive" caddy
./caddy list-modules | grep http.handlers.tracing > /dev/null
install -m 755 caddy /usr/local/bin/caddy
collector=$(k3s kubectl -n learnly-hostlab get service otel-collector -o jsonpath='{.spec.clusterIP}')
[[ "$collector" == 10.43.* ]]
install -d /etc/systemd/system/caddy.service.d
cat > /etc/systemd/system/caddy.service.d/learnly-otel.conf <<UNIT
[Service]
Environment=OTEL_SERVICE_NAME=learnly-proxy
Environment=OTEL_EXPORTER_OTLP_ENDPOINT=http://$collector:4317
Environment=OTEL_EXPORTER_OTLP_INSECURE=true
ExecStart=
ExecStart=/usr/local/bin/caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
ExecReload=
ExecReload=/usr/local/bin/caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile --force
UNIT
systemctl daemon-reload
