# First deployment of the test site on the OCI VM (F16 DP06, DP07) execution evidence

## Identity and attribution

- **Date and time:** 2026-12-05, Asia/Manila (UTC+8). The VM was created at 10:30. The site started at 15:08 (07:08 UTC). The agent's checks ran from 17:00 to 17:45 (09:00–09:45 UTC).
- **Observers:**
  - **The user (owner, lumabanls)** did the following:
    - upgraded the Oracle account to Pay As You Go and created the budget alert;
    - prepared the VM over SSH (updates and reboot, firewall, Docker, log limits);
    - added the DNS record;
    - created the test site's Supabase project, Google OAuth client and Brevo key, and filled in `.env.web`;
    - ran the release steps: Caddy, migrate, then the app;
    - used the site in a browser, and reported "the site is up and running".
  - **The agent (Claude Code)** did the following:
    - ran the retry script that created the VM;
    - deleted the leftover boot volume and the Resource Manager stack, created the quota policy, and converted the connection-string line, each at the user's request;
    - made every check below.
- **What the user asked:** "restart the retry script at 2 OCPU 12 GB", "yes create the quota and delete the stack", "walk me through the deployment process and how docker will be utilized in this process", then "the site is up and running update the deploy docs and other related fiules on these updaste".
- **Requirements and scenarios:** [F16](../../../specs/deployment-oci/spec.md) DP06 and DP07; [TEST-PLAN](../TEST-PLAN.md) TP07; [RELEASE](../../RELEASE.md#the-oci-vm-first-time); [ADR 012](../../adr/012-oci-compute-docker-host.md) and [ADR 013](../../adr/013-shared-proxy-xjordev-subdomains.md); [SDD](../../SDD.md#data-and-persistence-contracts) Supabase rules; [STATUS](../STATUS.md#remaining-gates-and-decisions) G6, G8, G11, G16–G18; PRD D11.
- **Source revision:** `main` at `1ea67ec` (the merge of pull request #2, which brought in everything through `ed69dfe`). The clone on the VM is clean at that commit. These files are identical on the PC and the VM:

  | File | SHA-256 (first 12) |
  |---|---|
  | `Dockerfile` | `cf94d689de97` |
  | `.dockerignore` | `2e6611224571` |
  | `deploy/oci/compose.yaml` | `3dd07c23f3b8` |
  | `deploy/oci/env.web.example` | `6d86e4cb9fb1` |
  | `deploy/proxy/compose.yaml` | `aefe7fcf1f62` |
  | `deploy/proxy/Caddyfile` | `a383ad2872ba` |
  | `src/TaxBuddy.Web/Services/DeploymentSetup.cs` | `abcc997065a1` |
- **Artifacts, built on the VM:**
  - `taxbuddy-web:1ea67ec`: image ID `8a7f54a7b9b3`, arm64, 1.08 GB, built at 07:07:51 UTC.
  - `taxbuddy-migrate:latest`: image ID `69b9ea027864`, 480 MB, built at 07:06:57 UTC.
  - `caddy:2`: version v2.11.9, digest `sha256:4851e54a46b2…`.
- **Environment:**
  - **VM:** OCI `ap-singapore-1`, AD-1. Shape `VM.Standard.A1.Flex` with 2 OCPUs and 12 GB, the whole Always Free Ampere allowance. Ubuntu 24.04.5 LTS, aarch64, kernel `7.0.0-1017-oracle`. 100 GB boot volume. Public IP `129.221.175.154`.
  - **Docker:** Engine 29.10.1 with Compose 5.8.1, log driver `local` (10 MB × 5).
  - **Database:** the test site's own Supabase project in Singapore (`ap-southeast-1`), PostgreSQL 17.12, reached through the session pooler.
  - **DNS:** a Cloudflare wildcard `*.xjor.dev` A record, DNS only.
  - **Where the checks ran:** from the PC (WSL2) and on the VM over SSH.
- **Preconditions:** the network's security list allowed TCP 22, 80 and 443 since 2026-11-28. The test database held only what the owner created while trying the site.

## How the VM was obtained

- **Out of capacity on the free-trial account.** The agent's retry script (`~/oci-retry/retry-a1.sh`, outside the repository) launched the instance directly with the OCI CLI. It made 205 attempts between 2026-12-03 20:55 and 2026-12-04 20:50, at 1 OCPU and 6 GB. Every one was answered "Out of host capacity", or was rate-limited.
- **The upgrade.** On the morning of 2026-12-05, before 10:22, the owner upgraded the account to Pay As You Go. The card showed SGD 138.19, which is Oracle's documented authorization of about US$100.
- **Created after the upgrade.** The script was restarted at 2 OCPUs and 12 GB. Attempt 1 was out of capacity, at 10:25. Attempt 2 launched the instance at 10:30:25, and it was running two seconds later. This is one observation, not proof that upgrading causes capacity.
- **The script's IP lookup ran before the network card was attached**, so its log showed an empty address. The address was read from the instance's VNIC afterwards.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `oci compute instance get` and `list-vnics`; SSH as `ubuntu` | One running A1 instance with a public IP; SSH works | `taxbuddy`, `VM.Standard.A1.Flex`, 2.0 OCPUs, 12.0 GB, RUNNING; public `129.221.175.154`, private `10.0.0.246`. SSH, Ubuntu 24.04.5 aarch64, 2 CPUs, 11 GiB, 96 GB disk; cloud-init done | Pass |
| **Cost guard**, at the owner's request: the quota policy `FreeTierOnly`, then `oci limits resource-availability get` | Paid shapes capped at 0; free allowances allowed | Effective quotas, as quota / used / available:<br>- A1 cores 2 / 2 / 0, A1 memory 12 / 12 / 0<br>- E2.1.Micro cores 2 / 0 / 2<br>- E4, E5 and Standard2 cores, and E4 memory: 0<br>- block storage 200 / 100 / 100 GB, backups 5 / 0 / 5 | Pass |
| Removals, at the owner's request: the test instance's leftover 47 GB boot volume (Ubuntu 20.04, from 2026-11-28) and the Resource Manager stack `taxbuddy` (Delete, not Destroy) | Gone; the VCN stays | Boot volume TERMINATED. No stacks left. `taxbuddy-vcn` AVAILABLE | Pass |
| Cost to date, from Oracle's usage API | No charges beyond the earlier test | November SGD 0.05, December SGD 0.00 (read that morning). The owner reported creating a budget of SGD 1 a month, with an alert at 1% of actual spend | Pass (budget user-reported) |
| `iptables -L INPUT --line-numbers`; `/etc/iptables/rules.v4` | 80 and 443 accepted above the REJECT rule, and saved without Docker's chains | Line 5 tcp 443, line 6 tcp 80, line 7 REJECT. On this image the REJECT rule was on **line 5**, not 6 as RELEASE said. The saved file has both rules and no `DOCKER` chain | Pass |
| `docker info`, `uptime`, `/var/run/reboot-required` | Docker installed, logs limited, updates finished | Docker 29.10.1, Compose 5.8.1, log driver `local`. Booted 07:02:27 UTC; no reboot pending. On the first two checks the log setting hadn't been applied and a reboot was pending; the owner fixed both | Pass |
| `dig A` and `AAAA taxbuddy.xjor.dev` via `1.1.1.1` and `8.8.8.8`, from the PC and the VM | A record → the VM; no proxying | A `129.221.175.154` from both resolvers. No AAAA from the VM. The PC's network answers AAAA `64:ff9b::81dd:af9a`, a NAT64 address its resolver makes from the A record (`81dd:af9a` = 129.221.175.154), not a DNS record | Pass |
| A shape check of `.env.web` through `docker compose config`, printing only names, lengths and formats | Every setting filled and in the right form | Mode `-rw-------`. Two earlier states failed: the connection string was a `postgresql://` URI, and the project was in Sydney (`ap-southeast-2`). The owner deleted that project and made one in Singapore. The agent rewrote the URI line in keyword format in place, without displaying it. Final: 8 of 8 checks pass. The test site's Google client ID differs from the development one (compared by SHA-256 prefix) | Pass |
| `docker compose up -d` in `deploy/proxy`; Caddy's log | Caddy runs and obtains a certificate | `proxy-caddy-1` created 07:03:10 UTC. "certificate obtained successfully" for `taxbuddy.xjor.dev` from Let's Encrypt at 07:03:21 UTC | Pass |
| `docker compose --profile migrate run --rm --build migrate` (owner); then a count of `__EFMigrationsHistory` | Every migration applied | 14 rows; the source has 14 migrations | Pass |
| `VERSION=$(git rev-parse --short HEAD) docker compose up -d --build` (owner); `docker ps`, `docker inspect` | One web container on `taxbuddy-edge` only, port 8080 not published | `taxbuddy-web-1` from `taxbuddy-web:1ea67ec`, started 07:08:21 UTC, 0 restarts, `8080/tcp` exposed only, network `taxbuddy-edge` only. The host listens on 22, 80, 443 and 111 (rpcbind, blocked by the firewall), plus loopback. TCP 8080 from the PC is closed | Pass |
| From the PC: `curl` `/health`, `http://`, `/`, `/signin`, `/privacy`, `/app.css`; headers; `openssl s_client` | Health names the commit; HTTPS with a valid certificate and HSTS | `{"status":"ok","version":"1ea67ec"}`. `http://` → 308 to `https://`. `/`, `/signin`, `/privacy` and `/app.css` → 200 over HTTP/2. `strict-transport-security: max-age=2592000`; `alt-svc: h3`. Certificate issuer Let's Encrypt `YE2`, subject `taxbuddy.xjor.dev`, valid 2026-12-05 06:04:49 to 2027-03-05 06:04:48 UTC | Pass |
| WebSockets through Caddy: `POST /_blazor/negotiate?negotiateVersion=1`, then a WebSocket upgrade with its token | The upgrade is accepted | Transports offered: WebSockets, ServerSentEvents, LongPolling. The upgrade → `101 Switching Protocols` | Pass |
| **DP07 smoke**, done by the owner in a browser; counted by the agent with a temporary `postgres:17-alpine` client (row counts only, no row contents) | One public page, Google sign-in, one message | 1 account, with 1 Google sign-in link. 1 accountant profile. 1 object in the private `profile-pictures` bucket, so an upload reached Supabase Storage. `service-documents` exists, private and empty. **0 conversations, 0 messages, 0 email jobs** | Partial: the public pages, Google sign-in and a picture upload work; no message or email yet |
| **SDD Supabase rules on the test project:** RLS on public tables (`pg_class.relrowsecurity`); the Data API root with the stored secret key (the list of tables only); the same table with no key | Data API off or pointing at an empty schema, and RLS on every table | Data API **on**: HTTP 200, all 19 tables exposed, `users` and `messages` included. RLS **off on 19 of 19** tables, with 0 policies. Without a key: 401. For comparison, the development project has RLS on 19 of 19 tables, Supabase's `ensure_rls` trigger (`rls_auto_enable`), and a Data API answering 503 `PGRST002` | **Fail: open**, raised to the owner |
| Resources: `free`, `docker stats`, `df`, `docker system df` | Room to spare | 1.5 GiB of 11 GiB used. Web 217 MiB, Caddy 26 MiB. Disk 9.5 GB of 96 GB. Build cache 5.0 GB, 3.9 GB of it reclaimable | Pass |
| Log categories in `docker compose logs web`, listed by category and event only | No failures | No `fail` or `crit`. `Microsoft.EntityFrameworkCore.Database.Command[20101]` at Information: 1,130 lines in about 2 hours (`appsettings.json` keeps Information for everything except ASP.NET Core and HttpClient). Warnings: `EntityFrameworkCore.Query[20504]` × 6, and `DataProtection…XmlKeyManager[35]` × 1 (keys stored unencrypted, as ADR 012 expects) | Pass, with a note |

Logs and outputs stayed on the VM and in this session. No setting value, row content, personal data or key appears in this record.

## Also done during set-up, outside the repository

- **On the PC:**
  - a `taxbuddy` host in `~/.ssh/config` (WSL) and in `C:\Users\Dell\.ssh\config` (Windows, for VS Code Remote-SSH), with `ServerAliveInterval 30`. The owner's SSH sessions had frozen while idle;
  - the VM key was copied to `C:\Users\Dell\.ssh\taxbuddy-oci.key`;
  - the Windows config's earlier copy was kept as `config.before-taxbuddy`.
- **On the VM:** nano's emergency file `.env.web.save`, left when a stale editor was stopped, was deleted. The temporary `postgres:17-alpine` client image was removed after each use.

## Restoration and limits

- **Left running, on purpose:** the site, Caddy, the quota policy and the budget.
- **Not exercised:**
  - a chat message, and live updates between two sessions (DP06's "live chat" beyond the WebSocket upgrade);
  - an email through the outbox, and whether the VM's IP is on Brevo's authorized IPs;
  - a service document upload;
  - signing out and back in;
  - a reboot with the containers running, so `restart: unless-stopped` is unproven;
  - other browsers and phones;
  - certificate renewal;
  - backups (D11).
- **Risks noted:**
  - The test project is on Supabase's Free plan. It pauses after a week without activity, which takes the site down (SDD).
  - Every SQL command is logged at Information. The `local` driver caps logs at about 50 MB, but their retention is open (D14).
  - Caddy advertises HTTP/3, but the security list doesn't allow UDP 443, so browsers stay on HTTP/2.
- **Open, raised to the owner:** the Data API and RLS state on the test project, above.
- **Acceptance decision:** none.
  - DP06: passes for the certificate, HTTPS, `/health`, one container, the closed port and the WebSocket upgrade. Live chat is unproven.
  - DP07: partial.
  - No release decision for invited testers has been recorded (D20).
