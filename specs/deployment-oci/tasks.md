# Deployment on OCI tasks

Scope: [spec](spec.md). Approach: [plan](plan.md).

- [x] Record the decision (ADR 012) and update PRD D11, SDD, RELEASE, SETUP and the privacy text's hosting provider.
- [x] Kept keys and `/health` in the app; the Dockerfile, Compose file, Caddyfile and settings templates.
- [x] DP01–DP03 web tests; DP04 and DP05 run locally ([evidence](../../docs/delivery/evidence/2026-11-24-oci-docker.md)).
- [x] 2026-12-03: one Caddy shared by the VM's projects (`deploy/proxy`) and the test site at `taxbuddy.xjor.dev` (ADR 013); PRD D01, SDD, RELEASE and STATUS updated; DP08 run locally ([evidence](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md)).
- [x] The owner registers the domain: `xjor.dev` at Cloudflare, 2026-12-03, in place of `xjordev.com`.
- [x] 2026-12-05: the VM (`VM.Standard.A1.Flex`, 2 OCPUs, 12 GB), created by the agent's CLI retry script after the owner upgraded the account to Pay As You Go. The cost guard: the quota policy `FreeTierOnly` (agent, at the owner's request) and a budget alert (owner) ([RELEASE](../../docs/RELEASE.md#cost-guard-pay-as-you-go)).
- [x] 2026-12-05: the `*` A record, set to DNS only (RELEASE step 7).
- [x] 2026-12-05: the owner opened the ports, installed Docker, limited its logs, and filled in `deploy/oci/.env.web` (RELEASE).
- [x] 2026-12-05: the test site's own Google OAuth client, with `https://taxbuddy.xjor.dev/signin-google`.
- [x] 2026-12-05: the shared Caddy, the migrations and the first `docker compose up -d --build` on the VM. DP06 passes apart from live chat ([evidence](../../docs/delivery/evidence/2026-12-05-oci-first-deployment.md)).
- [x] 2026-12-19: the CI/CD workflow and its scripts written, and checked on the development PC (ADR 014, [evidence](../../docs/delivery/evidence/2026-12-19-f16-ci-cd.md)).
- [x] 2026-12-19: pushed to `develop`; the first run on GitHub passed (DP09, DP10). A pull request hasn't been tried.
- [x] 2026-12-19: the [one-time set-up](../../docs/RELEASE.md#deploying-from-github-one-time-set-up) in Oracle and GitHub, steps 1 to 3.
- [x] 2026-12-22: step 4 on the VM, GitHub's restricted key, after the owner updated the SSH rule to their home address.
- [x] 2026-12-22: step 5 (`git pull` on the VM) after the owner merged pull request #3, then the first approved deployment, of `84ecd80` (DP11).
- [ ] DP12's refusals and DP13's failed or cancelled run on the real site, when one happens; DP14.
- [ ] TP29 for F19's request limits, now deployed.
- [ ] DP07, the rest:
  - a message between two accounts, live in both;
  - its notification email (check that the VM's IP is on Brevo's authorized IPs);
  - a service document.
- [ ] The test site's Supabase project:
  - turn its Data API off;
  - switch row-level security on for every table, and for new ones, as the development project does (SDD; found 2026-12-05).
- [ ] Reboot the VM with the containers running, and check that both come back.
- [ ] Proposal, not decided: lower `Microsoft.EntityFrameworkCore.Database.Command` to Warning in production. One user made 1,130 log lines in 2 hours (D14).
- [ ] Later: rate limits (SDD; built 2026-12-07 as [F19](../request-limits/spec.md), still to be deployed), the invited-testers limit (D20), volume and database backups (D11), encrypted keys, and a paid Supabase plan before testers rely on the site (SDD).
