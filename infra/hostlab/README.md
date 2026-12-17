# Budget HostLab deployment
This is a separate single-node deployment on the owner's existing 2-CPU/4-GB Ubuntu VPS. It preserves the original Cloudflare/D1/R2 site and does not import its user data. The provider subdomain is not a purchased .kz domain.

K3s provides real Kubernetes. PostgreSQL is self-hosted with an 8-GiB PVC; private avatar uploads use a 5-GiB PVC via explicit `STORAGE_BACKEND=filesystem`. This is a budget alternative to S3, not managed object storage. Default production behavior still requires S3 unless that explicit mode is selected. Pod restarts preserve both volumes, but loss of the only VPS can lose them; local backups do not provide off-host disaster recovery.

`bootstrap.sh`: root-owned system preparation using Ubuntu packages and the official K3s installer. API listens on loopback; NodePort 30080 is restricted to loopback; Caddy exposes 80/443. Existing SSH/firewall rules are retained. The selected K3s release is an explicit environment input; installer checksum is retained on the server.

`deploy.sh`: from an exact git-archive release, build the non-root image, import it into K3s, apply private DB/PVCs, run forward migrations as a pre-deploy Job, roll out the API and validate Caddy/HTTPS. Failed readiness triggers a rollout undo attempt. Runtime secrets are root-only files under /etc/learnly, outside Git and the build context. Image SHA follows the source commit. No cloud account or paid add-on is provisioned.

`backup.sh`: daily local pg_dump and private-upload archive, seven-day retention. A restore drill and encrypted off-host backup must be separately verified. HPA can scale API pods from one to two using the existing node; it cannot add physical capacity or make the single-node DB highly available.

No managed PostgreSQL, multi-node failover, .kz purchase, large-scale capacity or live phone alert is implied by these manifests. Deployment evidence is recorded with its actual date, including work after the course deadline.
