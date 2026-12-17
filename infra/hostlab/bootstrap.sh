#!/usr/bin/env bash
# Run as root on a fresh, owner-authorized Ubuntu VPS. Does not migrate Cloudflare data.
set -euo pipefail
: "${K3S_VERSION:?Set a verified K3s release tag}"
export DEBIAN_FRONTEND=noninteractive
apt-get update -qq
apt-get install -y --no-install-recommends ca-certificates curl docker.io caddy ufw prometheus-node-exporter
systemctl enable --now docker
install -d -m 700 /etc/rancher/k3s /etc/learnly
# Preserve SSH and existing rules. Trust only the local cluster CIDRs for CNI traffic.
if command -v ufw >/dev/null; then
  ufw allow 22/tcp
  ufw allow 80/tcp
  ufw allow 443/tcp
  ufw allow from 10.42.0.0/16
  ufw allow from 10.43.0.0/16
  ufw deny 6443/tcp
  ufw deny 9100/tcp
  ufw deny 10250/tcp
  ufw --force enable
fi
if ! command -v k3s >/dev/null; then
  cat > /etc/rancher/k3s/config.yaml <<'CONFIG'
write-kubeconfig-mode: '0600'
disable:
  - traefik
  - servicelb
kube-proxy-arg:
  - nodeport-addresses=127.0.0.0/8
CONFIG
  curl -fsSL https://get.k3s.io -o /etc/learnly/k3s-install.sh
  sha256sum /etc/learnly/k3s-install.sh > /etc/learnly/k3s-install.sha256
  INSTALL_K3S_VERSION="$K3S_VERSION" sh /etc/learnly/k3s-install.sh
fi
k3s kubectl wait --for=condition=Ready node --all --timeout=180s
