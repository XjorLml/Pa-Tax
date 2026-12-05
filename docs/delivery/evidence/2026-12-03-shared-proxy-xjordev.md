# Shared Caddy and the xjordev.com test site (F16 DP08, ADR 013): execution evidence

## Identity and attribution

- Date/time and timezone: 2026-12-03, about 18:30–19:15 Asia/Manila (UTC+8).
- Observer: agent-observed (Claude Code). The user asked whether the docs name domain tools, then which registrar to use. They answered "iwant the .com only" and asked for "a dns that can be use by different project like a subdomain so i dont need to create a new dns everytime i create new project". They named `xjor.com`, then chose "go for xjordev".
- Decision and scenarios: [ADR 013](../../adr/013-shared-proxy-xjordev-subdomains.md), amending [ADR 012](../../adr/012-oci-compute-docker-host.md) decisions 2 and 5; [F16](../../../specs/deployment-oci/spec.md) DP06 and DP08; PRD D01; RELEASE steps 7 and 11.
- Source revision: `d868f88` on branch `feature/f02-f04-theme-switch-google-sign-in`, plus uncommitted work from other tasks of the day (chat header, prototype) and this change.
- Artifact (SHA-256, first 12 characters):

  | File | Hash |
  |---|---|
  | `deploy/proxy/compose.yaml` (new) | `aefe7fcf1f62` |
  | `deploy/proxy/Caddyfile` (new; replaces `deploy/oci/Caddyfile`) | `00f1b43cd794` |
  | `deploy/oci/compose.yaml` | `3dd07c23f3b8` |
  | `deploy/oci/env.web.example` | `b54df0441db8` |
  | `deploy/oci/env.example` | Removed |

- Environment: WSL2 on the development PC, with Docker Engine 29.10.1 (amd64) and Docker Compose v5.8.0. Docker was found installed on 2026-12-03; the 2026-11-24 evidence records none. Image `caddy:2` (Caddy v2.11.9, `sha256:4851e54a46b2…`), pulled from Docker Hub.
- Fixtures: Compose override files and two test Caddyfiles in the agent's session scratch folder, outside the repository. They moved Caddy's ports to 18080 and 18443, and put `local_certs` in front of the real Caddyfile through `import`, so no certificate was requested from Let's Encrypt. In place of the app, a stub `caddy:2` container answered on port 8080 with the `X-Forwarded-Proto` and `X-Forwarded-For` it received. Project names `proxytest` and `tbtest`.

## Domain records

Read through `https://rdap.org/domain/<name>`. Only domain names were sent.

| Domain | Observation |
|---|---|
| taxbuddy.com | Registered 2007-02-07, expires 2027-02-07 |
| xjor.com | Registered 2005-12-17, expires 2026-12-17, status "client transfer prohibited", name servers at aplus.net |
| xjordev.com, xjorlabs.com, xjorhq.com, getxjor.com, xjorapps.com, xjorstudio.com | No record found (HTTP 404). Probably unregistered; not confirmed with a registrar |

`xjordev.com` was checked twice, the second time just before the files were written. It was not registered during this session.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `docker compose -f deploy/proxy/compose.yaml config -q` | Valid | Exit 0 | Pass |
| `docker compose -f deploy/oci/compose.yaml config -q --no-env-resolution`, and with `--profile migrate` | Valid; services `web`, `migrate` | Exit 0; `migrate`, `web` | Pass |
| `caddy validate` on `deploy/proxy/Caddyfile` (in `caddy:2`) | Valid | "Valid configuration" | Pass |
| `caddy fmt` on the Caddyfile, compared with the file | No difference | No difference | Pass |
| Tax Buddy's Compose file brought up before the proxy | A refusal | "network taxbuddy-edge declared as external, but could not be found" | Pass |
| Proxy up, then Tax Buddy's `web` up (stub) | Both start | Both started | Pass |
| `curl -k --resolve taxbuddy.xjordev.com:18443:127.0.0.1 https://taxbuddy.xjordev.com:18443/` | 200 from the app, with forwarded headers | 200, `proto=https for=172.18.0.1 host=taxbuddy.xjordev.com`. The address is Docker's gateway, because the request came from the PC itself | Pass |
| The same over HTTP on 18080 | Redirect to HTTPS | 308 to `https://taxbuddy.xjordev.com/` | Pass |
| HTTPS for `other.xjordev.com`, which has no site block | No certificate, no answer | curl exit 35 (TLS failure), no HTTP status | Pass |
| `docker inspect` of the `web` container; `docker port` | Only `taxbuddy-edge`, alias `taxbuddy-web`; nothing published | `taxbuddy-edge aliases=[tbtest-web-1 web taxbuddy-web]`; no published ports | Pass |
| From a container on another network (`othertest-edge`): `wget http://taxbuddy-web:8080/`, then the app's IP | Neither reaches the app | "bad address 'taxbuddy-web:8080'"; by IP, "download timed out" | Pass |
| From a container on `taxbuddy-edge` (Caddy's side) | The app answers | `proto= for= host=taxbuddy-web` | Pass |

Not shown: a WebSocket upgrade. The stub isn't a WebSocket server, so the request with upgrade headers only showed that Caddy forwards it (200). Live chat over the proxy stays in DP06.

## Restoration and limits

- Cleanup: `docker compose down -v` for both test projects removed their containers, volumes (`proxytest_caddy_data`, `proxytest_caddy_config`, `tbtest_dpkeys`) and the `taxbuddy-edge` network, and `othertest-edge` was removed. Afterwards, `docker ps -a` showed only the user's own `hello-world` container from five hours earlier, and `docker network ls` showed only Docker's defaults. The pulled `caddy:2` image was kept.
- Not run:
  - registering `xjordev.com`, its DNS record, and a real Let's Encrypt certificate;
  - the real Tax Buddy image (the stub stood in for it) and the Arm build;
  - the VM, live chat over the proxy and the smoke test (DP06, DP07).
- Acceptance: none. This shows the Compose and Caddy layout works locally. It isn't a deployment.

## Follow-up the same day: xjor.dev in place of xjordev.com

About 20:30 Asia/Manila the user wrote "ive create a cloudflare named xjor.dev". Every current document and deploy file now uses `xjor.dev` and `taxbuddy.xjor.dev`. The checks above ran with the earlier name and are kept as they were.

| Procedure / command | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `https://rdap.org/domain/xjor.dev` | Registered | Last changed 2026-12-03T12:16 UTC, expires 2027-12-03; name servers `aida.ns.cloudflare.com`, `mitchell.ns.cloudflare.com` | Pass |
| `dig +short` against 1.1.1.1: NS for `xjor.dev`; A for `xjor.dev`, `taxbuddy.xjor.dev` and a made-up subdomain | Cloudflare's name servers; no A records yet (no VM) | The two Cloudflare name servers; no A records | As expected |
| `caddy validate` and `caddy fmt` on the changed Caddyfile (`a383ad2872ba`) | Valid; no difference | "Valid configuration"; no difference | Pass |
| The same local run as above, with the stub app | `taxbuddy.xjor.dev` answers; the old name doesn't | 200, `proto=https for=172.18.0.1 host=taxbuddy.xjor.dev`; `taxbuddy.xjordev.com` curl exit 35 (no certificate) | Pass |

`deploy/oci/env.web.example` is now `6d86e4cb9fb1`. The test containers, volumes and network were removed again; only the user's `hello-world` container remained. The VM still didn't exist: the owner's retry script was on attempt 48, "out of capacity".
