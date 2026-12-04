# F16: Deployment in Docker on an OCI Compute VM

Governing decisions: [ADR 012](../../docs/adr/012-oci-compute-docker-host.md) (2026-11-24), [ADR 013](../../docs/adr/013-shared-proxy-xjordev-subdomains.md) (2026-12-03), PRD [D11](../../docs/PRD.md#open-decisions), the [SDD](../../docs/SDD.md#errors-diagnostics-and-security) keys, proxy and health rules, and [RELEASE](../../docs/RELEASE.md#deployment). Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

Status: files and app changes written and committed 2026-11-24. On 2026-12-03 Caddy moved into a proxy shared by the VM's projects, and the test site's address became `taxbuddy.xjor.dev` (ADR 013; uncommitted). That layout was checked locally with a stub app (DP08). The image hasn't been built and nothing is deployed: the VM doesn't exist yet. The domain `xjor.dev` was registered at Cloudflare on 2026-12-03, and its DNS record waits for the VM's IP.

## Shared proxy and subdomain (2026-12-03)

The user wanted one domain for all their projects, each project on a subdomain with no new DNS work: "a dns that can be use by different project like a subdomain so i dont need to create a new dns everytime i create new project". They chose `xjordev.com` ("go for xjordev"), then registered `xjor.dev` at Cloudflare in its place the same day. Caddy moved out of Tax Buddy's Compose project into [deploy/proxy](../../deploy/proxy/compose.yaml), which holds ports 80 and 443 for the whole VM. Tax Buddy's app joins only the `taxbuddy-edge` network, under the alias `taxbuddy-web`. `deploy/oci/env.example` (the sslip.io `SITE_ADDRESS`) and `deploy/oci/Caddyfile` were removed.

## Intent and scope

The user changed the release target from Render to Oracle Cloud Infrastructure via Docker, and chose a Compute VM running Docker Compose, the Singapore region, and a free sslip.io name for the test site.

In scope:
- the image ([Dockerfile](../../Dockerfile)), with styles, publish, migration bundle and a non-root runtime;
- [deploy/oci](../../deploy/oci/compose.yaml): Compose with the app, a migrations service, and the settings template;
- [deploy/proxy](../../deploy/proxy/compose.yaml): the VM's shared Caddy for HTTPS, with one network for each project (since 2026-12-03);
- in the app: kept data-protection keys, trusted forwarded headers, and a `/health` address with the build's commit;
- the release steps.

Not in scope:
- rate limits on sign-in and directory search (SDD; a separate change);
- how the test site is limited to invited testers (D20; decided 2026-12-04: Google's Testing mode with listed test users, set up in the release steps);
- backups of the VM's volumes (D11; decided 2026-12-04: a `pg_dump` stored off the VM and a copy of the keys volume, before a public launch);
- Tax Buddy's own domain (D01). The test site uses a subdomain of the owner's domain (ADR 013).

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| DP01 / RELEASE | `GET /health`, with the database unreachable | 200, `{"status":"ok","version":"<commit>"}` (`dev` when not set), not cached | Web test |
| DP02 / SDD, ADR 006 | Behind Caddy: a request arrives over HTTP with `X-Forwarded-Proto: https`, and Google sign-in starts | Google is given `https://<site>/signin-google`; without the container's setting, `http://` | Web test |
| DP03 / SDD keys | `DataProtection:KeysPath` is set | The key ring is written there, so it outlives the container | Web test |
| DP04 / RELEASE | The published files run with the container's settings | `/health`, `/signin` and the styles load; the key lands in the kept folder | Local run, no Docker |
| DP05 / RELEASE step 3 | The migration bundle runs against an up-to-date database | "No migrations were applied" | Local run against the development database |
| DP06 / ADR 012, ADR 013 | The shared Caddy is running; `docker compose up -d --build` on the VM | Caddy gets a certificate for `taxbuddy.xjor.dev`; the site and live chat work over HTTPS; `/health` names the commit | On the VM: **not run** |
| DP07 / TP07 | The smoke test on the deployed site | One public page, Google sign-in, one message | On the VM: **not run** |
| DP08 / ADR 013 | The shared Caddy and Tax Buddy's Compose file run together. A container on another project's network tries the app's port | Tax Buddy refuses to start before the proxy exists; through Caddy, the app gets `X-Forwarded-Proto: https` and the client's address; HTTP is redirected to HTTPS; a name with no site block gets no certificate; the other container can't reach the app, by name or by address; the app publishes no port | Local Docker with a stub app and Caddy's local certificates: **pass** 2026-12-03 ([evidence](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md)) |

## State, dependencies, and unresolved decisions

- The VM, its open ports, Docker, and `deploy/oci/.env.web` (from its `.example` template) are the owner's to create.
- The owner registers `xjor.dev` at Cloudflare and adds the `*` A record, set to DNS only (RELEASE step 7).
- Google's OAuth client needs `https://taxbuddy.xjor.dev/signin-google`.
- The test site's Supabase project needs both buckets.
- Keys are unencrypted at rest in the volume on the private VM. Encrypting them is a later step.

## Evidence limits

[Evidence](../../docs/delivery/evidence/2026-11-24-oci-docker.md). The Dockerfile is unexercised until Docker builds it. [Evidence of 2026-12-03](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md): both Compose files and the Caddyfile ran locally with a stub in place of the app. A real certificate, the real image and the Arm build were not exercised.
