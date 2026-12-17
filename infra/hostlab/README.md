# Budget HostLab deployment
This is a separate single-node deployment on the owner's existing 2-CPU/4-GB Ubuntu VPS. It preserves the original Cloudflare/D1/R2 site and does not import its user data. The provider subdomain is not a purchased .kz domain.

K3s provides real Kubernetes. PostgreSQL is self-hosted with an 8-GiB PVC; private avatar uploads use a 5-GiB PVC via explicit `STORAGE_BACKEND=filesystem`. This is a budget alternative to S3, not managed object storage. Default production behavior still requires S3 unless that explicit mode is selected. Pod restarts preserve both volumes, but loss of the only VPS can lose them; local backups alone do not provide off-host disaster recovery.

`bootstrap.sh`: root-owned system preparation using Ubuntu packages and the official K3s installer. API is protected by UFW (cluster CIDRs allowed, external 6443/10250 denied); NodePort 30080 is restricted to loopback; Caddy exposes 80/443. Existing SSH/firewall rules are retained. The selected K3s release is an explicit environment input; installer checksum is retained on the server.

`deploy.sh`: from an exact git-archive release, build the non-root image, import it into K3s, apply private DB/PVCs, run forward migrations as a pre-deploy Job, roll out the API and validate Caddy/HTTPS. Failed readiness triggers a rollout undo attempt. Runtime secrets are root-only files under /etc/learnly, outside Git and the build context. Image SHA follows the source commit. No cloud account or paid add-on is provisioned.

`backup.sh`: daily local pg_dump and private-upload archive, seven-day retention. The disposable PostgreSQL restore drill was verified on the VPS. An encrypted off-host copy on the owner’s Mac was downloaded, authenticated and restored into a disposable database on the existing VPS. Independent recovery on a replacement server and automatic off-host scheduling remain unverified. HPA can scale API pods from one to two using the existing node; it cannot add physical capacity or make the single-node DB highly available.

No managed PostgreSQL, multi-node failover, .kz purchase, large-scale capacity or live phone alert is implied by these manifests. Deployment evidence is recorded with its actual date, including work after the course deadline.

Private monitoring: Prometheus, Grafana and the OpenTelemetry Collector use ClusterIP services. Set root-only `/etc/learnly/grafana.env` with `GF_SECURITY_ADMIN_USER` and `GF_SECURITY_ADMIN_PASSWORD` before deployment. Official Caddy 2.11.9 is verified against release SHA-512 checksums and exports proxy traces internally. API exports metrics and database spans. No public monitoring ports or phone notifications are configured.

## Off-host backup on the owner’s Mac
From the repository root, run `node infra/hostlab/offhost-backup.mjs create`. The script creates a fresh server backup and downloads it over pinned-key SSH, validates the PostgreSQL and private-upload archive checksums, then stores only an AES-256-GCM encrypted archive locally. Plaintext remains in process memory. A 128-MiB limit fails explicitly for larger backups; this is a bounded small-site procedure, not a streaming large-site backup service.

Private files are in ignored `work/private-deploy/offhost-backups/`, mode 0700; the key `backup-key.bin` and encrypted snapshots have mode 0600. **Keep both the encrypted snapshot and the key.** The key never goes to the VPS or Git. Losing the key makes the encrypted copies unusable. Keep a separately protected copy of the key before relying on this for recovery; storing key and archive on one Mac does not protect against compromise or loss of that Mac.

Use `node infra/hostlab/offhost-backup.mjs verify work/private-deploy/offhost-backups/TIMESTAMP.learnly.enc` for authenticated decryption and checksums. `restore-drill` in place of `verify` uploads the decrypted snapshot over SSH to a temporary private directory, restores PostgreSQL into a disposable database, compares live/restored aggregate counts and balances, and removes the temporary database/directory. It never replaces the live database. The comparison can fail if users change data between backup and drill; investigate rather than overwrite live data. Uploaded photo bytes are checksum/archive verified, not served from an independent recovery environment.

The daily server timer is installed by deployment. Off-host copies currently run manually from the Mac; they are not advertised as scheduled. Actual execution evidence: [off-host verification](../../docs/infra/evidence/hostlab-offhost.json).
