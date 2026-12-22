# Release and deployment procedure

**Authority:** publishing, deployment, and recovery procedure. [PRD](PRD.md) chooses the audience; [TEST-PLAN](delivery/TEST-PLAN.md) defines acceptance gates; [STATUS](delivery/STATUS.md) records actual readiness. Nothing here authorizes deploying or going public.

State on 2026-12-22: the test site runs at `https://taxbuddy.xjor.dev` on the OCI VM, built from `84ecd80`, the first release deployed from GitHub ([evidence](delivery/evidence/2026-12-19-f16-ci-cd.md#first-deployment-from-github-2026-12-22)). The first deployment, from `1ea67ec`, was on 2026-12-05 ([evidence](delivery/evidence/2026-12-05-oci-first-deployment.md)). No release decision for invited testers is recorded. On 2026-11-11 no build, host or domain existed. The first audience is invited testers on a test site (PRD release scope).

## Identity and environments

| Item | Selected value / owner |
|---|---|
| Site name and domain | Tax Buddy, by the user's instruction of 2026-11-12 (PRD D01). The test site is `taxbuddy.xjor.dev`, a subdomain of the owner's domain for all their projects ([ADR 013](adr/013-shared-proxy-xjordev-subdomains.md), 2026-12-03). Tax Buddy's own domain and the name availability checks remain open |
| Environments | Local development, and one test site for invited testers. A separate production site is decided before public launch (PRD D11) |
| Who can use the test site | Invited testers only; the mechanism is open (PRD D20) |
| Version identity | Proposed: each deployment records its git commit, shown on a health or about page, so a tester's report can be tied to a build |
| Hosting | Docker on one Oracle Cloud Infrastructure Compute VM in Singapore (`ap-singapore-1`), with Caddy for HTTPS ([ADR 012](adr/012-oci-compute-docker-host.md), 2026-11-24, replacing Render). Caddy is shared by every project on the VM ([ADR 013](adr/013-shared-proxy-xjordev-subdomains.md), 2026-12-03). Files: [Dockerfile](../Dockerfile), [deploy/oci](../deploy/oci/compose.yaml) (the app) and [deploy/proxy](../deploy/proxy/compose.yaml) (the shared Caddy). Domain `xjor.dev`, registered and served by Cloudflare. Owner lumabanls. **The VM exists since 2026-12-05:**<br>- `VM.Standard.A1.Flex`, 2 OCPUs, 12 GB (Always Free);<br>- Ubuntu 24.04 aarch64, a 100 GB boot volume, public IP `129.221.175.154`.<br>The account is Pay As You Go, held to the free allowances by a quota policy and a budget alert ([cost guard](#cost-guard-pay-as-you-go)) |
| Database | Supabase, with a separate project for the test site in the region closest to its users. The test site's project was created in Singapore on 2026-12-05, on the Free plan. The plan and backups are decided with the host |
| Sign-in registrations | One Google app registration per environment, with that environment's redirect address `https://<site>/signin-google` ([ADR 006](adr/006-web-sign-in.md)). The test site's own client was created on 2026-12-05, apart from the development one. Microsoft sign-in is archived (2026-11-23): leave `Authentication:Microsoft:Enabled` unset and register nothing at Microsoft |
| Email service and sender | Brevo; built in F14 (2026-11-23). Set up on 2026-12-04: a free Brevo account with `xjor.dev` authenticated (Brevo code, DKIM and DMARC records at Cloudflare), the sender "Tax Buddy" `taxbuddy@xjor.dev`, which Cloudflare Email Routing forwards to the owner, and a first real email sent from development ([evidence](delivery/evidence/2026-12-04-brevo-first-email.md)). For the deployed site: `Email__Brevo__ApiKey`, `Email__SenderAddress` and `Email__SiteAddress` in `.env.web` (step 8), and the VM's address on Brevo's authorized IPs. Without the key and sender a deployed site skips emails and logs event 1504 (G11). The site's key and sender are in `.env.web` since 2026-12-05. Whether the VM's IP is on Brevo's authorized IPs isn't recorded, and no email has gone out from the site yet |
| Release decision owner | lumabanls. The owner deployed `1ea67ec` to the test site on 2026-12-05, and approved `84ecd80` on 2026-12-22. No release decision for invited testers is recorded (PRD D20) |

There is no app package, store listing or code-signing certificate: nothing is installed on users' devices.

## Publish recipe

The image is the published build ([ADR 012](adr/012-oci-compute-docker-host.md)). From the repository root, on a machine with Docker (the VM itself, so the image matches its Arm processor):

```bash
docker build --build-arg VERSION=$(git rev-parse --short HEAD) -t taxbuddy-web .
```

The [Dockerfile](../Dockerfile) has four stages:
1. Node builds the Tailwind styles.
2. The .NET SDK 11.0.100 (as `global.json` pins) publishes the app with `SkipTailwind=true` and makes the EF migration bundle with the pinned `dotnet-ef` 10.0.16.
3. `migrations` holds that bundle.
4. `runtime` (the default) runs the framework-dependent app on `mcr.microsoft.com/dotnet/aspnet:11.0.0` as a non-root user, on port 8080.

On 2026-11-24 the image itself wasn't built, because the development PC has no Docker. The same publish (`SkipTailwind=true dotnet publish … -c Release`) and migration bundle were run locally, and the published files served `/health`, `/signin` and the styles with the container's settings ([evidence](delivery/evidence/2026-11-24-oci-docker.md)). The image was first built on 2026-12-05, on the VM:
- `taxbuddy-web:1ea67ec`: arm64, 1.08 GB;
- the migrations image: 480 MB;
- Docker's build cache afterwards: 5 GB.

([evidence](delivery/evidence/2026-12-05-oci-first-deployment.md))

## Deployment

Host requirements, and how the OCI set-up ([ADR 012](adr/012-oci-compute-docker-host.md)) meets each:

| Need | Why |
|---|---|
| HTTPS with a valid certificate; HSTS | Sign-in and session cookies require it. Caddy gets and renews the certificate for each site in its [Caddyfile](../deploy/proxy/Caddyfile); the app adds HSTS |
| WebSockets enabled | Interactive pages work best over WebSockets. Caddy passes them through |
| Forwarded-headers set-up, if behind a proxy | So the site sees the real scheme and address; sign-in redirects and, since 2026-12-07, the request limits ([F19](../specs/request-limits/spec.md)) depend on it. The image sets `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`; only Caddy can reach the app, over the `taxbuddy-edge` network |
| Data-protection keys stored outside the app's files | Otherwise sessions and form tokens can break after a redeploy. The `dpkeys` volume at `/keys` |
| Production secrets in the host's secret store | The Google client secret, the database connection, the Supabase key, the email service key: in `deploy/oci/.env.web` on the VM, readable only by its owner (`chmod 600`), never committed. Rotation owner: lumabanls |
| One server instance, or session affinity plus a shared chat notifier | Live chat updates are in-process ([SDD](SDD.md#live-chat-and-email-notifications)). One VM, one `web` container |
| Outbound email allowed | R08 |
| A health address and logs without personal data | To verify a deployment and diagnose failures. `GET /health` names the deployed commit; `docker compose logs web` reads the logs. Log retention follows PRD D14 |

### The OCI VM (first time)

The owner does these steps, in the OCI console and then over SSH. Details added on 2026-11-27, from what the owner met while creating the VM, on 2026-11-28 for Docker, and on 2026-12-05 from the first deployment ([evidence](delivery/evidence/2026-12-05-oci-first-deployment.md)).

1. **Create the instance.** In the OCI console, in the home region Singapore, go to Compute → Instances → Create instance:
   - **Image:** Canonical Ubuntu 24.04, the aarch64 build. Not 20.04, which is past standard support, and not Oracle Linux: the commands below are Ubuntu's.
   - **Shape:** series Ampere, `VM.Standard.A1.Flex`, with 2 OCPUs and 12 GB. That is the whole Always Free Ampere allowance: Oracle's [Always Free page](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm) gave "2 OCPUs and 12 GB of memory" on 2026-11-27. Forum posts say it was 4 and 24 until August 2026, so older guides overstate it. Anything above it isn't free. `VM.Standard.E2.1.Micro` (1 GB) is too small to build the image. Check that the shape shows "Always Free-eligible" and that the estimated cost is $0.
   - **Networking:** a public subnet, with "Automatically assign public IPv4 address" on. Seen 2026-11-27: with the form's "Create new virtual cloud network", the switch stayed greyed out. In that case, create the network first (Networking → Virtual cloud networks → Start VCN Wizard → "Create VCN with Internet Connectivity") and select it, or add the address after creation (below).
   - **SSH key:** your public key. If Oracle generates the pair, download the private key at once; it can't be downloaded later.
   - **Boot volume:** the default, about 50 GB, is enough. A boot volume can be grown later but never shrunk. Always Free covers 200 GB of block storage in all. The VM made on 2026-12-05 has 100 GB.

   **"Out of host capacity"** (seen 2026-11-27) means Oracle has no free Ampere host in Singapore at that moment. Singapore has one availability domain, and Always Free resources must be in the home region, so the only answer is to retry. Nothing is created or charged.
   - Retry at other times of day. To avoid refilling the form, click **Save as stack**, then retry with Resource Manager → Stacks → the stack → **Apply**. A failed Apply keeps the network it made, so the next one only retries the VM.
   - A smaller shape (1 OCPU, 6 GB) fits more often, by forum reports. Resize it later with Stop → Edit → Shape → Start.
   - Once a stack has made the VM, don't **Apply** it again: that would undo console changes such as a resize. Never **Destroy** it: that deletes the VM.
   - **What happened here** ([evidence](delivery/evidence/2026-12-05-oci-first-deployment.md)):
     - On the free-trial account, a script retried the launch with the OCI CLI every five or six minutes, outside the stack. Between 2026-12-03 and 2026-12-04 it was refused 205 times, at 1 OCPU and 6 GB as well.
     - On 2026-12-05 the owner upgraded the account to Pay As You Go. Ten minutes later the script got the VM, at the full 2 OCPUs and 12 GB. That is one observation, not a rule. The upgrade costs nothing by itself, but see the [cost guard](#cost-guard-pay-as-you-go).
     - The stack saved on 2026-11-27 had Ubuntu 20.04 and no public IP, so the VM was launched without it. The stack was deleted the same day.

   A stack saved while the public-IP switch was off makes the VM without a public address (its plan shows `assign_public_ip = "false"`). Add one afterwards: the instance → Attached VNICs → the VNIC → IPv4 Addresses → ⋮ → Edit → Ephemeral public IP.

   **Idle reclamation.** Oracle may reclaim an Always Free instance that is idle for 7 days: CPU (95th percentile), network and, on Ampere, memory all under 20%. A quiet test site meets that. On 2026-11-27 Oracle's page didn't say whether Pay As You Go accounts are exempt. The account was upgraded on 2026-12-05, and that question is still unconfirmed. Either way, keep the budget alert of the [cost guard](#cost-guard-pay-as-you-go).
2. **Open ports 80 and 443 in OCI.** In the VCN's Default Security List (or a network security group), add ingress rules from `0.0.0.0/0` for TCP 80 and TCP 443. UDP 443 is optional (HTTP/3). Without it, browsers stay on HTTP/2 even though Caddy offers HTTP/3. SSH (22) is allowed already, from anywhere. Done on 2026-11-28, for TCP only. Since 2026-12-07 SSH is allowed only from the owner's home address ([who can reach SSH](#connecting-to-the-vm)).
3. **Open the same ports on the VM, before installing Docker.** Oracle's Ubuntu images ship with `iptables` rules that reject them. SSH in as `ubuntu` ([connecting](#connecting-to-the-vm)), find the `REJECT` line's number, and insert the rules at that number, which puts them above it.
   - On the VM made on 2026-12-05 it was **line 5**. Older guides say 6.
   - A rule inserted below the REJECT line has no effect.

   ```bash
   sudo iptables -L INPUT --line-numbers    # note the REJECT line's number (5 here)
   sudo iptables -I INPUT 5 -m state --state NEW -p tcp --dport 80 -j ACCEPT
   sudo iptables -I INPUT 5 -m state --state NEW -p tcp --dport 443 -j ACCEPT
   sudo netfilter-persistent save
   sudo iptables -L INPUT --line-numbers    # 443 and 80 now sit above REJECT
   ```

   Save before Docker is installed. Docker adds its own rules when it starts, so saving afterwards stores them too, and they come back doubled at boot. Don't enable `ufw`, and don't flush the rules (`iptables -F`): the image relies on its preset rules, and SSH access can be lost. `ufw` wouldn't cover Docker's published ports anyway.
4. **Install Docker Engine with the Compose plugin**, and add your user to the `docker` group. Docker's script works on Arm. Update the system first: the image can be weeks old. If `/var/run/reboot-required` exists afterwards, reboot before the first container starts (step 5 does it).

   ```bash
   sudo apt update && sudo apt upgrade -y
   curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh
   sudo usermod -aG docker $USER    # then log out and SSH in again
   ```

   Membership of `docker` is equivalent to root, so keep it to the owner. The command is `docker compose` (the plugin), not `docker-compose`.
5. **Limit Docker's logs before the first start.** By default, container logs grow without limit and fill the disk. The setting applies only to containers created after it:

   ```bash
   echo '{ "log-driver": "local", "log-opts": { "max-size": "10m", "max-file": "5" } }' | sudo tee /etc/docker/daemon.json
   sudo reboot                                   # or: sudo systemctl restart docker
   docker info --format '{{.LoggingDriver}}'     # after reconnecting: prints local
   ```

   That keeps about 50 MB per container. How long logs are kept is still open (PRD D14). On 2026-12-05 the file was missing after the first try. Check the output, not just the command.
6. **Clone the repository** on the VM, and check out the revision to release: `git clone https://github.com/XjorLml/Pa-Tax.git ~/Pa-Tax`. The GitHub repository is public (checked 2026-11-27), so cloning needs no credentials, and anyone can read what is committed. The secrets live only in the ignored `.env.web` of step 8.
7. **Point the domain at the VM** ([ADR 013](adr/013-shared-proxy-xjordev-subdomains.md)). `xjor.dev` is registered at Cloudflare (2026-12-03). In Cloudflare, under the domain's DNS → Records, add an `A` record with name `*` and the VM's public IP as its content, with Proxy status **DNS only** (grey cloud). Never turn the proxy on: Cloudflare would then end HTTPS before Caddy, and the app would see Cloudflare's addresses instead of visitors', so the request limits (F19) would count everyone who comes through one Cloudflare server together. This one record covers every project's subdomain, so later projects need no DNS change. Check it from any machine: `nslookup taxbuddy.xjor.dev` prints the VM's IP. If the VM is ever replaced and its IP changes, edit this record. Added on 2026-12-05. A home network that uses NAT64 may also show an IPv6 address starting `64:ff9b::` for the name. Its resolver makes that from the A record, so there is nothing to remove.
8. **Fill in the settings.** In `deploy/oci`, copy `env.web.example` to `.env.web`, fill it in, and run `chmod 600 .env.web`. For email, set `Email__SenderAddress=taxbuddy@xjor.dev` and a Brevo API key (`xkeysib-…`, not the SMTP key). A key made for the site, apart from the development one, can be revoked on its own. In Brevo, under Settings → Security → Authorized IPs, add the VM's public IP. Once Brevo has seen no new address for 30 days, it blocks calls from unknown ones. The request limits need no setting: without one each address gets 60 directory requests and 10 of each sign-in step a minute. To change them, uncomment the `RateLimits__…` lines at the end of the file and restart the app (`docker compose up -d`).
   - **The connection string:** Supabase's Connect dialog gives a `postgresql://` URI by default, and the app rejects it. Choose its .NET type, or write it as `Host=<pooler host>;Port=5432;Database=postgres;Username=postgres.<project-id>;Password=<password>;SSL Mode=Require`. On 2026-12-05 the URI form was pasted first.
   - **Quoting:** a value containing `$` or ` #` goes in single quotes. A database password of letters and digits needs no quoting.
   - **Editing:** edit the file on the VM, in nano or through VS Code Remote-SSH ([connecting](#connecting-to-the-vm)). If an editor session is killed, nano leaves `.env.web.save` holding the settings, so delete it.
   - **After a change:** run `docker compose up -d` to restart the app with the new values.
9. In Google Cloud, create the **test site's own OAuth client**, apart from the development one: APIs & Services → Credentials → Create OAuth client ID → Web application, with the redirect URI `https://taxbuddy.xjor.dev/signin-google`. It was created on 2026-12-05. Its downloadable JSON file holds the secret, so delete it once the ID and secret are in `.env.web`. If Google asks, add `xjor.dev` to the consent screen's authorized domains. `Email__SiteAddress` is `https://taxbuddy.xjor.dev`. While the consent screen is in Testing mode, only the Google accounts listed as test users can sign in, so add each tester.
10. **The test site's Supabase project** ([separate from development](#identity-and-environments)):
    - **Region:** Southeast Asia (Singapore), beside the VM. A project's region can't be changed. One made in Sydney (`ap-southeast-2`) on 2026-12-05 had to be deleted and made again. The Free plan allows two active projects, so delete a wrong one before making another.
    - **Security ([SDD](SDD.md#data-and-persistence-contracts)):** Supabase's Data API off, or pointed at an empty schema, and row-level security on every table. If the creation form offers automatic row-level security, switch it on. The development project has it: its `ensure_rls` trigger turns RLS on for each new table.
    - **Open, 2026-12-05:** the new project had the Data API on and RLS off on all 19 tables. Fix both before testers use the site ([STATUS](delivery/STATUS.md#remaining-gates-and-decisions) G6).
    - **Buckets:** `profile-pictures` and `service-documents`, both private ([SETUP](SETUP.md#local-development)).
    - **Connection string:** the session pooler, in Npgsql keyword format (step 8).
    - **Pausing:** the Free plan pauses a project after a week without activity, which takes the site down until it is resumed.
11. **Start the shared Caddy**, once: `cd deploy/proxy && docker compose up -d`. Started on 2026-12-05; the certificate arrived 11 seconds later. It holds ports 80 and 443 for every project on the VM. It also creates the `taxbuddy-edge` network that Tax Buddy's Compose file joins, so it must run before the first release: without it, Tax Buddy refuses to start with "network taxbuddy-edge declared as external, but could not be found". Caddy gets the certificate on the first visit to `https://taxbuddy.xjor.dev`, which needs step 7's DNS record. `docker compose logs caddy` shows whether it succeeded.

### Cost guard (Pay As You Go)

Since 2026-12-05 the account is Pay As You Go ([evidence](delivery/evidence/2026-12-05-oci-first-deployment.md)). The upgrade costs nothing by itself. Oracle authorizes about US$100 on the card (SGD 138.19 here) and reverses it, and the bank decides when that shows. Always Free resources stay free, but anything beyond them is billed automatically. Three guards keep the account at $0:

1. **The quota policy `FreeTierOnly`** (Governance & Administration → Quota policies, in the tenancy). Oracle refuses anything past it instead of billing it:

   ```
   zero compute-core quotas in tenancy
   set compute-core quota standard-a1-core-count to 2 in tenancy
   set compute-core quota standard-e2-micro-core-count to 2 in tenancy
   zero compute-memory quotas in tenancy
   set compute-memory quota standard-a1-memory-count to 12 in tenancy
   set block-storage quota total-storage-gb to 200 in tenancy
   set block-storage quota backup-count to 5 in tenancy
   ```

   The VM uses the whole Ampere part, so a resize or a second Ampere VM is refused. The policy doesn't cover other services, such as load balancers and databases: check one is free before creating it. Change the policy only after checking Oracle's [Always Free page](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
2. **A budget** (Billing → Budgets) on the root compartment: SGD 1 a month, with an email at 1% of actual spend. The owner created it on 2026-12-05. Oracle checks budgets once a day, and a budget only warns; it stops nothing.
3. **Habits:**
   - Create only shapes marked "Always Free-eligible".
   - When terminating, tick "Permanently delete the attached boot volume". An unticked box left a 47 GB volume behind on 2026-11-28.
   - Once a stack has made what it should, delete it (Delete, never Destroy).
   - Billing → Cost analysis shows any charge.

### Connecting to the VM

- **SSH:** `ssh -i ~/.ssh/taxbuddy-oci.key ubuntu@129.221.175.154`, or a host entry. The owner's sessions froze when left idle, because their home network drops quiet connections. A keepalive in `~/.ssh/config` stops that:

  ```
  Host taxbuddy
      HostName 129.221.175.154
      User ubuntu
      IdentityFile ~/.ssh/taxbuddy-oci.key
      ServerAliveInterval 30
      ServerAliveCountMax 4
  ```

  Then `ssh taxbuddy`. To close a frozen session, press Enter, then type `~.`.
- **Who can reach SSH:** only the owner's home address (and GitHub's machine during a deployment, once [that is set up](#deploying-from-github-one-time-set-up)), through one ingress rule for TCP 22 from that address with `/32`, in the Default Security List. The address isn't written here because the repository is public.
  - **Why:** password logins are off and only the key works. Even so, from 2026-12-05 to 2026-12-07 the VM logged 4,055 failed logins from 57 addresses, all background scanning.
  - **Done on 2026-12-07:** the owner changed the rule from `0.0.0.0/0`. The agent then read the rules with the OCI CLI:
    - port 22 is open only to that address;
    - the VM's network card has no network security groups;
    - SSH from the owner's address still works, and the site still answers;
    - the last failed login was logged 7 minutes after the change, none in the 7 minutes after that.
  - **If the home address changes,** SSH and VS Code time out, but the site keeps working. Sign in to the OCI Console, which isn't affected. Go to Networking → Virtual cloud networks → `taxbuddy-vcn` → Security Lists → Default Security List, and edit the TCP 22 rule to the new address with `/32`. A browser search for "what is my IP" shows the address. The change applies within seconds.
  - **From another network,** such as a phone hotspot, add a second rule for that address, and remove it afterwards.
  - Leave the rules for TCP 80 and 443 at `0.0.0.0/0`, because visitors need them.
- **VS Code:** Remote-SSH runs on Windows, so it reads `C:\Users\<you>\.ssh\config`, and the key must be there too. Use F1 → Remote-SSH: Connect to Host → `taxbuddy`, then open `/home/ubuntu/Pa-Tax`. Its terminal runs on the VM.
- **Edit only `.env.web` on the VM.** Make code changes on the PC, push them, and pull them at release. Other edits on the VM would clash with `git pull`.

### Each release, from GitHub

Written 2026-12-19 ([ADR 014](adr/014-github-actions-ci-cd.md)), first used on 2026-12-22 for `84ecd80`.

1. Merge into `main`. GitHub builds and tests it, then the run waits under the repository's **Actions** tab.
2. Read what the release changes, its database changes above all: approving applies them, and there is no backup to return to (PRD D11).
3. Open the run → **Review deployments** → `test-site` → **Approve and deploy**. GitHub opens SSH for itself, runs the steps of the next section on the VM, closes SSH, and checks that `/health` names the commit.
4. Do steps 5 and 6 of the sequence below: the smoke test and the record.

- **If it fails,** the run names the step, and the details are on the VM in `~/taxbuddy-deploy.log`. If the database step or the build fails, the running site isn't replaced.
- **If several runs wait,** approve the newest. An older one stops with a message, so it can't put an old version back. If GitHub holds the newest behind an older one, reject the older one first; GitHub's documentation doesn't say whether it does.
- **To roll back,** use the steps by hand below, or revert on `main` and approve that run.
- The workflow's action versions and the OCI CLI version are pinned; update them by hand.

### Deploying from GitHub (one-time set-up)

Steps 1 to 3 were done on 2026-12-19 by the agent, at the owner's request ([evidence](delivery/evidence/2026-12-19-f16-ci-cd.md#set-up-in-oracle-and-github)). Steps 4 and 5 were done on 2026-12-22, after the owner updated the SSH rule; the first approved deployment followed.

1. **Oracle: a group for GitHub's rule.** In the OCI console:
   - Identity → Compartments: create `taxbuddy-deploy`.
   - Networking → `taxbuddy-vcn` → Network Security Groups: create `github-deploy` in that compartment, with no rules.
   - The VM → Attached VNICs → its VNIC: add the group. An empty group changes nothing; the security list still applies.
2. **Oracle: an account that can change only that group.**
   - Identity: create the user `taxbuddy-deploy` and a group of the same name, with the user in it. Oracle requires an email: the user has the placeholder `taxbuddy-deploy@example.invalid`, which can't receive mail. Oracle's "service user" type needs no email but can't hold an API key (tried 2026-12-19).
   - On the user, switch every capability off except API keys.
   - Policies, in the root compartment: `Allow group taxbuddy-deploy to manage network-security-groups in compartment taxbuddy-deploy`.
   - On the user, add an API key. Its fingerprint and private key go to GitHub in step 3. Keep no copy: to replace the key, add a new one, update the two secrets, and delete the old one.
3. **GitHub:** Settings → Environments → `test-site`:
   - Required reviewers: the owner. Leave "Prevent self-review" off, or the owner can't approve their own merges.
   - Deployment branches: `main` only.
   - Environment secrets, not repository secrets: `OCI_USER`, `OCI_TENANCY` and `OCI_NSG_ID` (the three OCIDs), `OCI_FINGERPRINT`, `OCI_KEY` (the private key file's text) and `DEPLOY_SSH_KEY` (step 4).
4. **An SSH key that can only deploy.** The key pair was made on 2026-12-19 with `ssh-keygen -t ed25519 -N '' -C github-deploy`. The private key is only in the secret `DEPLOY_SSH_KEY`; the public one is on the owner's PC, in `~/.ssh/taxbuddy-github-deploy.pub`. On the VM it is in `~/.ssh/authorized_keys` (added 2026-12-22, fingerprint `SHA256:pq+LN4E3…`), on one line after this prefix:

   ```
   restrict,command="/home/ubuntu/Pa-Tax/deploy/oci/deploy.sh" ssh-ed25519 …
   ```

5. **To do, the first time only:** after merging and before approving, run `git pull` in `~/Pa-Tax` on the VM, so that `deploy.sh` is there.

The VM's public host key is in [known_hosts](../deploy/oci/known_hosts). If the VM is replaced, update it and the address in the [workflow](../.github/workflows/ci-cd.yml).

### Each release, on the VM

By hand: the only way until the set-up above is done, and afterwards for rolling back or when GitHub can't deploy.


```bash
cd ~/Pa-Tax/deploy/oci
git pull
docker compose --profile migrate run --rm --build migrate           # database changes first (step 3 below)
VERSION=$(git rev-parse --short HEAD) docker compose up -d --build  # then the new build
curl -s https://taxbuddy.xjor.dev/health                          # names the commit just deployed
```

Rolling back: check out the previous commit and run the second command again; a schema change follows that release's rollback plan.

Sequence:

1. Identify the source revision and any uncommitted changes; resolve required gates in TEST-PLAN and record remaining limitations.
2. Publish with SETUP's SDK. Keep secrets out of command history, logs, source files and build output.
3. Apply database changes with the migration bundle (`docker compose --profile migrate run --rm migrate`) or a reviewed SQL script, before the new build needs them. Migrating at app startup needs a recorded decision.
4. Deploy. Open chat pages lose their connection during a restart, so users see a reconnecting notice (TP15).
5. Verify the deployed site: `/health` names the deployed commit, one public page, sign-in with Google, one message, and one notification email (TP07, TP12).
6. Record the release decision, the deployed revision, the environment and the smoke results as evidence.

Schema changes follow a two-step rule. First add the new shape while the old one keeps working. Remove the old one in a later release. This keeps a rollback to the previous build from breaking on newly written data.

Before any public launch, PRD D10 (privacy review, including a lawyer's review of the [legal drafts](legal/drafting-notes.md)) must be completed. D09 and D19 were decided on 2026-11-21: there are no licence checks, and search indexing is switched on for the public site by setting `Seo:AllowIndexing` to true (the test site leaves it off).

### Docker on the VM

Rules for running the [Compose set-up](../deploy/oci/compose.yaml) and the [shared Caddy](../deploy/proxy/compose.yaml) on the VM, written 2026-11-28 and updated 2026-12-03 for the shared Caddy:

- **Never publish port 8080.** The image trusts forwarded headers from any sender (`ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`). That is safe only because Compose keeps 8080 internal (`expose`) and the app joins only `taxbuddy-edge`, a network no other project joins, so only Caddy reaches it. If it were published, or another project joined that network, anyone there could pose as HTTPS and fake their address.
- **Request limits (F19, since 2026-12-07; deployed 2026-12-22):** counted in the app's memory for each visitor address, so a restart or a release clears them, and they hold only while exactly one `web` container runs. When a limit is reached the app's log gets one line a minute, `Request limit reached: directory` or `sign-in`, with a count and no address: `docker compose logs web | grep "Request limit"`. Lines there while ordinary people use the site mean a value is too low ([PRD D37](PRD.md#open-decisions)). They rely on Caddy's forwarded address, which is another reason port 8080 stays unpublished: straight to the app, a caller can name any address and is never limited (seen 2026-12-07).
- **Keep the volumes.** `dpkeys` (Tax Buddy's project) holds the data-protection keys, and losing it signs everyone out. `caddy_data` (the proxy's project) holds every site's certificate. Losing it forces new ones, and Let's Encrypt limits how many it issues for the same domain each week. Never run `docker compose down -v`, `docker volume prune` or `docker system prune --volumes`.
- **Another project on the VM:** in [deploy/proxy](../deploy/proxy/compose.yaml), add a network named `<project>-edge` under `networks:` and in Caddy's list. Add a block for `<project>.xjor.dev` to the [Caddyfile](../deploy/proxy/Caddyfile), proxying to the app's alias, then run `docker compose up -d` there. Every site drops for a few seconds while Caddy restarts. The project's own Compose file joins `<project>-edge` as an external network, gives its app that alias, and publishes no ports. The wildcard DNS record already covers the name. A change to the Caddyfile alone needs only `docker compose restart caddy`.
- **Keep secrets off screen.** `docker compose config` and `docker inspect taxbuddy-web-1` print the values from `.env.web`, the database password included. Don't paste their output into chats, issues or evidence.
- **Build on the VM.** An image is built for the processor of the machine that builds it. An image built on an amd64 PC fails on the Arm VM with "exec format error".
- **Order each release:** the `migrate` run first, then `up -d --build` ([above](#each-release-on-the-vm)).
- **Reboots:** `restart: unless-stopped` brings the app and Caddy back after a reboot. The exception is a container stopped by hand with `docker compose stop`. Not yet tried with the containers running (2026-12-05).
- **Disk:** each release adds an image tagged with its commit, plus build cache. Since 2026-12-22 `deploy.sh` clears the build cache after each release, once the new build runs, so every build starts from scratch; releases by hand don't. Check with `docker system df`. After the first build (2026-12-05): 1.2 GB of images and 5 GB of build cache, 3.9 GB of it reclaimable, on a 96 GB disk. `docker image ls taxbuddy-web` lists earlier releases, and `docker image prune -a` removes every image no container uses. Rolling back rebuilds from git, so old images aren't needed. `docker builder prune` clears the build cache.
- **Updates:**
  - Docker itself updates with `sudo apt upgrade`.
  - Caddy updates from `deploy/proxy` with `docker compose pull`, then `docker compose up -d`.
  - .NET patches mean moving the image tags in the [Dockerfile](../Dockerfile) (`sdk:11.0.100`, `aspnet:11.0.0`) together with `global.json` ([SETUP](SETUP.md#sdk-selection)).
- **Everyday commands**, run from `deploy/oci`: `docker compose ps` (what is running), `docker compose logs -f web` (the app's log), and `curl -s https://taxbuddy.xjor.dev/health` (the live commit). From `deploy/proxy`: `docker compose logs -f caddy` (certificates and proxy errors).

## Recovery and support

Internal testing: testers report problems directly to lumabanls. Reports carry the support code (correlation ID) shown by the site, never screenshots of other users' chats or contact details.

- **Bad deployment:** redeploy the previous build. If the schema changed, follow that release's recorded rollback plan; do not assume the old build can read the new schema.
- **Data loss:** all account and chat data is in the server database, so recovery equals database backup and restore (PRD D11).
- **Lost data-protection keys:** everyone is signed out and must sign in again. No data is lost.
- **Leaked secret:** rotate it at the provider and in the host's secret store, then redeploy.

### Reading user reports (R15, D22)

Since F10 (2026-11-18), "Report" on a profile, a review or a chat stores a row in the `reports` table. There is no admin page and no email yet. Brevo is set up since 2026-12-04 (G11), but the email to the owner about reports isn't built.

To read them:
1. Open the Supabase project, then Table Editor → `reports`. Sort by `created_at`, newest first.
2. Each row has the following columns:
   - `kind`: `Profile`, `Review` or `Conversation`.
   - `target_id`: the item.
   - `profile_id`: the accountant profile it belongs to, if any.
   - `reason` and `details`.
   - `reporter_account_id` and `created_at`.
3. Look up the item by its ID in `accountant_profiles`, `reviews` or `conversations`. For a conversation, its messages are in `messages` by `conversation_id`. Reading a private conversation is only for handling the report; keep it within the privacy terms (D10).

Reported content stays visible until you act (BR12). Review every report within 10 working days (D22, decided 2026-11-21); the report page tells reporters so.

### Acting on a report (D22)

Simple steps, asked for by the user on 2026-11-21. There's no admin page, so every action is a change in Supabase's Table Editor. Work in the test-site or production project, never with a copy on your own computer.

1. **Decide.** Does the item break the [Terms of Use](legal/terms-of-use.md) (sections 7–10) or the law? If not, take no action.
2. **Keep a record** in a private note outside this repository: the date, the report's `id`, what you decided and what you changed. Never put names or message text in the repository.
3. **Remove a review:** in `reviews`, delete the row with that `id`. The rating updates by itself.
4. **Remove only a reply:** in `reviews`, set `reply_text` and `reply_at` to NULL on that row.
5. **Remove a message:** in `messages`, delete the row with that `id`. Do this only for a message that breaks the rules; the rest of the conversation stays.
6. **Take a profile out of the directory:** in `accountant_profiles`, set `consent_to_show_contact` to false. The profile disappears at once. The accountant can list it again by editing it, so close the account (step 7) if the problem repeats.
7. **Close an account:** in `users`, find the row by `id` (a report's `reporter_account_id`, a profile's `owner_account_id`, or a message's `sender_account_id`). Check that `lockout_enabled` is true, then:
   - set `lockout_end` to `9999-12-31 00:00:00+00`, so they can't sign in again;
   - set `security_stamp` to any new text, so open sessions end within about a minute.

   For an accountant, also do step 6.
8. **Tell the people involved** by email, using the address in `users.email`. Tell the owner of the content what you removed and why. You may thank the reporter, but never tell anyone who reported them.
9. **Threats, fraud or other crimes:** keep a screenshot, close the account, and report it to the PNP Anti-Cybercrime Group or the NBI Cybercrime Division.

To undo step 7, set `lockout_end` back to NULL.

### Deletion requests by email (R09, F12)

Since F12 (2026-11-23) people delete their own account under Account → Delete account, so point them there first. If they can't sign in any more (for example, their Google account is gone), do by hand what the site does:

1. Do step 6 (an accountant's profile) and step 7 (close the account) above.
2. In `reviews`, delete the rows whose `client_account_id` is theirs.
3. In `user_logins`, delete their rows.
4. In `users`, on their row, set `display_name` to `Deleted user`, `email`, `normalized_email` and `picture_object` to NULL, and `deleted_at` to the current time.
5. Note the request and the date in your private record (step 2 above).

Their chats stay with the other person, who can no longer reply because the account is closed.

### A deleted account's picture left in storage

If the log shows event 1403, "A deleted account's picture stayed in storage", the account is deleted but its picture file isn't. In Supabase → Storage → `profile-pictures`, delete the folder `users/<account id>/`. The account ID isn't in the log; find it in `users` by a `deleted_at` near the log's time.

### Service documents left in storage

Event 1404, "N of a deleted account's documents stayed in storage", or event 1602, "A removed service document stayed in storage", means files no longer listed on the site are still in the `service-documents` bucket. They can't be downloaded through the site. To remove them:

1. In Supabase → SQL editor, list the stored names: `select object_name from service_files;`.
2. In Supabase → Storage → `service-documents`, open the `services/` folders and delete any object whose path isn't in that list. A folder is a service; an object is one document.
3. Don't delete an object that is in the list: that document is still on the site.

Preserve released migration scripts and deployment evidence.

## Private service documents gate

R19–R23 ([ADR 009](adr/009-private-service-workspaces.md)) are built in the application since 2026-11-23 (F03 stages 1 and 2), on the D24–D28 choices recorded in the PRD; some details are working values (50 documents per service) or still open (quotas, retention of service work, relationship ending). Before real client documents are accepted on a deployed site:

- create the private `service-documents` bucket in that environment's Supabase project (Public off), with the same server-only key as pictures ([SETUP](SETUP.md#local-development));
- apply migration `AddServiceDocuments`;
- decide on the privacy impact assessment the legal notes recommend before documents are accepted (legal issue 2.10, [drafting notes](legal/drafting-notes.md)), and have the owner approve legal text version `2026-11-23.2`, which describes documents;
- remember there is no virus scanning (D28): downloads are always attachments, never shown in the browser.

Progress adds no new email events. The prototype's generated samples are not production upload evidence.
