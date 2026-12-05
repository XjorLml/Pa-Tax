# Deployment on OCI tasks

Scope: [spec](spec.md). Approach: [plan](plan.md).

- [x] Record the decision (ADR 012) and update PRD D11, SDD, RELEASE, SETUP and the privacy text's hosting provider.
- [x] Kept keys and `/health` in the app; the Dockerfile, Compose file, Caddyfile and settings templates.
- [x] DP01–DP03 web tests; DP04 and DP05 run locally ([evidence](../../docs/delivery/evidence/2026-11-24-oci-docker.md)).
- [x] 2026-12-03: one Caddy shared by the VM's projects (`deploy/proxy`) and the test site at `taxbuddy.xjor.dev` (ADR 013); PRD D01, SDD, RELEASE and STATUS updated; DP08 run locally ([evidence](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md)).
- [x] The owner registers the domain: `xjor.dev` at Cloudflare, 2026-12-03, in place of `xjordev.com`.
- [ ] Add the `*` A record, set to DNS only, once the VM's IP is known (RELEASE step 7).
- [ ] The owner creates the VM in Singapore, opens ports 80 and 443, installs Docker, and fills in `deploy/oci/.env.web` (RELEASE).
- [ ] Add `https://taxbuddy.xjor.dev/signin-google` to the Google OAuth client.
- [ ] Start the shared Caddy (RELEASE step 11). DP06: first `docker compose up -d --build` on the VM; DP07: the smoke test.
- [ ] Later: rate limits (SDD), the invited-testers limit (D20), volume and database backups (D11), encrypted keys.
