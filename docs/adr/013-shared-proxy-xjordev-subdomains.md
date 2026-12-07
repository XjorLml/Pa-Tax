# ADR 013: One shared Caddy on the VM, and the test site at taxbuddy.xjor.dev

Status: Accepted. Decision date: 2026-12-03. Decision owner: lumabanls, by the user's choices on the day. Asked which registrar to use, the user answered "iwant the .com only". They then asked for "a dns that can be use by different project like a subdomain so i dont need to create a new dns everytime i create new project". They chose `xjor.com`, which is taken, and then "go for xjordev" from the agent's alternatives (`xjordev.com`). The same day they registered `xjor.dev` at Cloudflare in its place: "ive create a cloudflare named xjor.dev". This amends [ADR 012](012-oci-compute-docker-host.md) decisions 2 (where Caddy runs) and 5 (the sslip.io address). Its other decisions stand.

## Context

ADR 012 gave the test site the VM's IP as an sslip.io name until a domain was chosen, and ran Caddy inside Tax Buddy's own Compose project. The owner wants one domain for all their projects, each project on a subdomain, with no new DNS work for each one. Several projects on one VM can't each run a Caddy: only one program can hold ports 80 and 443. Tax Buddy trusts forwarded headers from anything that reaches its port ([SDD](../SDD.md#errors-diagnostics-and-security)). So nothing but the proxy may reach that port, other projects included.

On 2026-12-03, RDAP showed `xjor.com` registered since 2005, with its term ending on 2026-12-17. It had no record for `xjordev.com`. Later that day, RDAP showed `xjor.dev` registered on 2026-12-03 until 2027-12-03, with Cloudflare's name servers ([evidence](../delivery/evidence/2026-12-03-shared-proxy-xjordev.md)).

## Decision

1. The owner's domain `xjor.dev` holds the owner's projects as subdomains. It is registered at Cloudflare Registrar, and its DNS is at Cloudflare. A wildcard A record `*.xjor.dev` points at the VM's public IP, set to "DNS only", so visitors' traffic doesn't pass through Cloudflare. A record for `xjor.dev` itself is added only when a site is served there.
2. Tax Buddy's test site is `taxbuddy.xjor.dev`. This replaces ADR 012 decision 5. It is not Tax Buddy's own domain, which stays open (PRD D01).
3. One Caddy, in its own Compose project ([deploy/proxy](../../deploy/proxy/compose.yaml)), holds ports 80 and 443 for the whole VM. It gets a certificate for each site in its [Caddyfile](../../deploy/proxy/Caddyfile). This replaces the Caddy service in Tax Buddy's Compose project (ADR 012 decision 2).
4. Each project reaches Caddy over a network of its own. The proxy's Compose file creates the network, and the project joins it as an external network. Tax Buddy's is `taxbuddy-edge`, where the app has the alias `taxbuddy-web`. The app joins no other network and publishes no port, so only Caddy can reach it.

## Alternatives and rationale

| Option | Benefits | Costs / reason chosen or rejected |
|---|---|---|
| Cloudflare Registrar with Cloudflare DNS (chosen) | Renewals at the registry's price; free WHOIS privacy and DNS | DNS has to be Cloudflare's. Its proxy must stay off, or Cloudflare would end HTTPS before Caddy and the app would see Cloudflare's addresses |
| Porkbun | Similar price, free privacy, DNS anywhere | Kept as the fallback if Cloudflare DNS isn't wanted |
| A `.ph` domain | Local | Rejected by the user. About US$46 a year, and Dynadot's page says WHOIS privacy isn't allowed |
| `xjor.com` | The name the user wanted | Registered since 2005 and renewed yearly |
| `xjordev.com` (the agent's suggestion, first chosen) | A `.com`, as the user first asked | Replaced the same day by the user's registration of `xjor.dev` |
| A record for each project | Works across several servers | A DNS change for each project, which the user wanted to avoid. Still possible beside the wildcard for a project on another server |
| A Caddy in each project's Compose file | Each project is self-contained | Two can't both hold ports 80 and 443 on one VM |
| One network shared by all projects | Simpler to add a project | Any project's container could reach Tax Buddy's port and send forged forwarded headers |
| Keep sslip.io | No domain needed | A name tied to the IP, which changes if the VM is replaced; no reuse across projects |

## Consequences and verification

- Google's OAuth client needs `https://taxbuddy.xjor.dev/signin-google` among its redirect URIs, and `Email:SiteAddress` is `https://taxbuddy.xjor.dev`.
- The shared Caddy must start before Tax Buddy: without the `taxbuddy-edge` network, Tax Buddy's Compose file refuses to start. Adding a project changes the proxy's Compose file and Caddyfile, and Caddy restarts for a few seconds, which drops every site briefly.
- The certificates live in the proxy's `caddy_data` volume. All subdomains share Let's Encrypt's weekly limit for the registered domain.
- Sites under `xjor.dev` share one registrable domain. A sibling site can set cookies that Tax Buddy receives, so only the owner's own projects go there.
- Browsers only ever open `.dev` sites over HTTPS: the whole `.dev` ending is on their built-in HTTPS-only list. Caddy serves every site over HTTPS, so nothing changes for Tax Buddy. But no project under `xjor.dev` can be served over plain HTTP, not even for a quick test.
- With the wildcard, any name under `xjor.dev` reaches the VM. Caddy answers only the names in its Caddyfile.
- Cloudflare only answers DNS. Visitors' requests don't pass through it, so the privacy text's provider table doesn't change. **Note, 2026-12-04:** the owner switched on Cloudflare Email Routing for `xjor.dev`. Cloudflare now also receives mail sent to `taxbuddy@xjor.dev`, the Brevo sender (PRD D18), and forwards it to the owner's Gmail. That includes replies to notification emails. Whether the privacy text should name Cloudflare and Google for this is open ([STATUS](../delivery/STATUS.md#remaining-gates-and-decisions) G11). **Note, 2026-12-07:** the request limits ([F19](../../specs/request-limits/spec.md)) count the visitor's address as Caddy forwards it, so they depend on this too. With Cloudflare's proxy on, Caddy would see Cloudflare's addresses; Caddy would first have to be told to trust Cloudflare's ranges. The user asked that day about Cloudflare's verification page, which needs the proxy, and chose the rate limits first; the page is not decided ([PRD D37](../PRD.md#open-decisions)).
- The proxy's files live in this repository while Tax Buddy is the only project on the VM. When a second project arrives, it adds its network and site block here, or the folder moves to its own repository. That is decided then.
- Checked on 2026-12-03 on the development PC with Docker, using a stub app and Caddy's local certificate authority ([evidence](../delivery/evidence/2026-12-03-shared-proxy-xjordev.md)): the Compose files and Caddyfile are valid. The app gets `https` and the client address through Caddy. A container on another project's network can't reach the app, by name or by address. That check used the name `taxbuddy.xjordev.com`. The Caddyfile with `taxbuddy.xjor.dev` was validated again the same day. Not yet done: the DNS record, which needs the VM's IP; a real certificate; and the image on the VM (F16 DP06).
- **Note, 2026-12-05** ([evidence](../delivery/evidence/2026-12-05-oci-first-deployment.md)): all three are done.
  - The `*` A record points at `129.221.175.154`, set to DNS only.
  - Caddy obtained a Let's Encrypt certificate for `taxbuddy.xjor.dev`.
  - The app runs on the VM, reachable only through Caddy on `taxbuddy-edge`.
- Revisit when Tax Buddy gets its own domain (D01): add its site block to the Caddyfile.
