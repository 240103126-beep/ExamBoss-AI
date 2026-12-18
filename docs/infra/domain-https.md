# learnly.kz — production DNS and HTTPS

Verified on 18 December 2026 after the owner purchased the domain and authorized the production cutover. The application source remained 51ce890572ab5e8a60e44b12550869a6f8a1e42b; only private runtime origin and Caddy configuration changed. Issue #33 records the operation. The owner reports late-work permission; timestamps remain real.

## Public checks

- Production: https://learnly.kz — readiness returned HTTP 200 and `ok: true`.
- Apex A: 157.228.75.38; www resolves to the same VPS through the apex.
- Certificates for apex and www: trusted Let's Encrypt, valid until 18 March 2027.
- Negotiated TLS 1.3, HSTS max-age 31536000, nosniff and DENY frame policy observed.
- HTTP redirects to HTTPS; www and the old HostLab hostname redirect to the canonical apex.
- Existing synthetic-account login and Tomorrow navigation passed on desktop and mobile in RU/EN/KZ.

Reproduce read-only public checks from the repository root:

```sh
node scripts/qa/verify-domain.mjs
```

[Public DNS/TLS/headers](evidence/domain-public.json), [authenticated browser checks](evidence/domain-live.json), [live homepage screenshot](evidence/domain-homepage.png).

## Independent SSL Labs result

SSL Labs completed its server assessment with **A+** for 157.228.75.38. [Raw completed API report](evidence/ssl-labs.json) preserves the actual grade, endpoint details, certificate chain and protocol assessment. [Actual report screenshot](tls-proof.png). Public report: https://www.ssllabs.com/ssltest/analyze.html?d=learnly.kz

The rating applies to this dated endpoint assessment. It is not a promise of future security or availability. Caddy automatic certificate management is configured; no future renewal event has yet occurred. Renewal is not labeled tested merely because the initial issue succeeded.

## Configuration and remaining scope

APP_ORIGIN was changed to https://learnly.kz and the existing deployment was restarted. Caddy obtained the certificates automatically. Private pre-cutover runtime/proxy backups remain root-only outside Git. No account migration, destructive database operation or extra server purchase occurred.

The API remains same-origin at /api/*. Separate api.learnly.kz, dev.learnly.kz and obs.learnly.kz environments are not deployed. Existing original Cloudflare accounts remain separate. A Content-Security-Policy header was not observed; that proxy criterion remains incomplete.
