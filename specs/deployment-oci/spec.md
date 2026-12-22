# F16: Deployment in Docker on an OCI Compute VM

Governing decisions: [ADR 012](../../docs/adr/012-oci-compute-docker-host.md) (2026-11-24), [ADR 013](../../docs/adr/013-shared-proxy-xjordev-subdomains.md) (2026-12-03), [ADR 014](../../docs/adr/014-github-actions-ci-cd.md) (2026-12-19), PRD [D11](../../docs/PRD.md#open-decisions), the [SDD](../../docs/SDD.md#errors-diagnostics-and-security) keys, proxy and health rules, and [RELEASE](../../docs/RELEASE.md#deployment). Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

Status:
- **2026-11-24:** files and app changes written and committed.
- **2026-12-03:** Caddy moved into a proxy shared by the VM's projects, and the test site's address became `taxbuddy.xjor.dev` (ADR 013, committed in `de42fa1`). The layout was checked locally with a stub app (DP08). The domain `xjor.dev` was registered at Cloudflare.
- **Deployed 2026-12-05** ([evidence](../../docs/delivery/evidence/2026-12-05-oci-first-deployment.md)):
  - the VM exists (`VM.Standard.A1.Flex`, 2 OCPUs, 12 GB, Always Free) at `129.221.175.154`, with the wildcard DNS record;
  - the test site runs from `1ea67ec` behind Caddy, with a Let's Encrypt certificate;
  - DP06 passes apart from live chat, which hasn't been tried; DP07 is partial.
  - **Open:** the test site's Supabase project has its Data API on and row-level security off, against the SDD.
- **2026-12-19:** tests on every push and deployment from GitHub written (DP09–DP14, ADR 014) and checked on the development PC ([evidence](../../docs/delivery/evidence/2026-12-19-f16-ci-cd.md)). Pushed the same day: the first run on GitHub passed. **2026-12-22:** the first deployment from GitHub, of `84ecd80` (DP11 pass).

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
- rate limits on sign-in and directory search (SDD; a separate change: built on 2026-12-07 as [F19](../request-limits/spec.md), deployed on 2026-12-22, not deployed yet);
- how the test site is limited to invited testers (D20);
- backups of the VM's volumes (D11);
- Tax Buddy's own domain (D01). The test site uses a subdomain of the owner's domain (ADR 013).

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| DP01 / RELEASE | `GET /health`, with the database unreachable | 200, `{"status":"ok","version":"<commit>"}` (`dev` when not set), not cached | Web test |
| DP02 / SDD, ADR 006 | Behind Caddy: a request arrives over HTTP with `X-Forwarded-Proto: https`, and Google sign-in starts | Google is given `https://<site>/signin-google`; without the container's setting, `http://` | Web test |
| DP03 / SDD keys | `DataProtection:KeysPath` is set | The key ring is written there, so it outlives the container | Web test |
| DP04 / RELEASE | The published files run with the container's settings | `/health`, `/signin` and the styles load; the key lands in the kept folder | Local run, no Docker |
| DP05 / RELEASE step 3 | The migration bundle runs against an up-to-date database | "No migrations were applied" | Local run against the development database |
| DP06 / ADR 012, ADR 013 | The shared Caddy is running; `docker compose up -d --build` on the VM | Caddy gets a certificate for `taxbuddy.xjor.dev`; the site and live chat work over HTTPS; `/health` names the commit | On the VM, 2026-12-05: **pass**, apart from live chat ([evidence](../../docs/delivery/evidence/2026-12-05-oci-first-deployment.md)):<br>- Let's Encrypt certificate; HTTP redirects to HTTPS; HSTS;<br>- `/health` names `1ea67ec`;<br>- one container, on `taxbuddy-edge` only, with 8080 closed;<br>- the WebSocket upgrade through Caddy answers 101.<br>Live chat between two sessions: not run |
| DP07 / TP07 | The smoke test on the deployed site | One public page, Google sign-in, one message | On the VM, 2026-12-05: **partial**:<br>- public pages checked by the agent;<br>- the owner's Google sign-in and a profile-picture upload, counted in the database;<br>- no message or email yet |
| DP08 / ADR 013 | The shared Caddy and Tax Buddy's Compose file run together. A container on another project's network tries the app's port | Tax Buddy refuses to start before the proxy exists; through Caddy, the app gets `X-Forwarded-Proto: https` and the client's address; HTTP is redirected to HTTPS; a name with no site block gets no certificate; the other container can't reach the app, by name or by address; the app publishes no port | Local Docker with a stub app and Caddy's local certificates: **pass** 2026-12-03 ([evidence](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md)) |
| DP09 / ADR 014 | A push to `main` or `develop`, or a pull request | The Release build with warnings as errors, both test projects with the data tests run and not skipped, and the documentation checks. Any failure fails the run | GitHub, push to `develop`: **pass** 2026-12-19 ([evidence](../../docs/delivery/evidence/2026-12-19-f16-ci-cd.md#first-run-on-github)). A pull request: not tried |
| DP10 / ADR 014 | A pull request, or a push to `develop` | No deployment is offered, and the run has no secrets | GitHub, push to `develop`: **pass** 2026-12-19. A pull request: not tried |
| DP11 / ADR 014 | A push to `main` passes, and the owner approves | Nothing is deployed before the approval. After it, the database changes run, the site is replaced, and `/health` names the commit | GitHub and the VM: **pass** 2026-12-22, `84ecd80` ([evidence](../../docs/delivery/evidence/2026-12-19-f16-ci-cd.md#first-deployment-from-github-2026-12-22)) |
| DP12 / ADR 014 | GitHub's SSH key sends anything but a commit on `main`; or the database step fails; or a deployment is already running | Refused or stopped, the running site is not replaced, and GitHub's output names only the step | The development PC, over a real SSH server with a stand-in for Docker: pass 2026-12-19. The VM: GitHub's key deployed a commit on `main` on 2026-12-22; its refusals not tried there |
| DP13 / ADR 014 | A deployment succeeds, fails or is cancelled | Port 22 is open to GitHub's one address during it and closed after it; a leftover rule goes at the next start; the owner's rule is unchanged | The script against Oracle, as the deploy account: pass 2026-12-19 (open, leftover, close; the owner's rule unchanged). A real, successful deployment: pass 2026-12-22. A failed or cancelled one: not run |
| DP14 / ADR 014 | The owner approves a run after `main` has moved on | It stops before SSH opens and names the newer commit | The step alone, on the development PC: pass 2026-12-19. GitHub: not run |

## State, dependencies, and unresolved decisions

- **Done by the owner by 2026-12-05:**
  - the VM, its open ports, Docker and `deploy/oci/.env.web`;
  - `xjor.dev` and its `*` A record (DNS only);
  - the test site's own Google OAuth client, with `https://taxbuddy.xjor.dev/signin-google`;
  - the test site's Supabase project in Singapore, with both private buckets.
- **The account is Pay As You Go** since 2026-12-05. It is held to the free allowances by the quota policy `FreeTierOnly` and a budget alert ([RELEASE](../../docs/RELEASE.md#cost-guard-pay-as-you-go)).
- **Open:**
  - the test project's Data API (on) and row-level security (off on every table), against the [SDD](../../docs/SDD.md#data-and-persistence-contracts);
  - whether the VM's IP is on Brevo's authorized IPs.
- Keys are unencrypted at rest in the volume on the private VM. Encrypting them is a later step.

## Evidence limits

[Evidence](../../docs/delivery/evidence/2026-11-24-oci-docker.md). The Dockerfile was unexercised until Docker built it. [Evidence of 2026-12-03](../../docs/delivery/evidence/2026-12-03-shared-proxy-xjordev.md): both Compose files and the Caddyfile ran locally with a stub in place of the app. A real certificate, the real image and the Arm build were not exercised.

[Evidence of 2026-12-05](../../docs/delivery/evidence/2026-12-05-oci-first-deployment.md): the real image was built for Arm on the VM, the certificate was obtained, the migrations were applied, and the site served HTTPS and WebSockets.
- **Not exercised:** a chat message and live updates; an email from the site; a service document; a reboot with the containers running; certificate renewal; backups.
