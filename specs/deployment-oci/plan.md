# Deployment on OCI plan

Scenarios: [spec](spec.md). Tracking: [tasks](tasks.md).

## Modules

| Path | Change | Scenarios |
|---|---|---|
| `src/TaxBuddy.Web/Services/DeploymentSetup.cs`, `Program.cs` | Kept keys when `DataProtection:KeysPath` is set; `GET /health` with `Site:Version` | DP01, DP03 |
| `Dockerfile`, `.dockerignore` | Styles (Node 22), publish and migration bundle (SDK 11.0.100, `dotnet-ef` from the tool manifest), `migrations` and `runtime` targets on `aspnet:11.0.0`, non-root, port 8080, `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true`, `/keys` | DP02, DP04–DP06 |
| `deploy/oci/compose.yaml`, `env.web.example`; `.gitignore` | Web service and the migrations profile, the keys volume; the real `.env` files ignored. Since 2026-12-03 the web service joins only the external `taxbuddy-edge` network (alias `taxbuddy-web`); Caddy, `Caddyfile` and `env.example` left this folder | DP06–DP08 |
| `deploy/proxy/compose.yaml`, `Caddyfile` (2026-12-03) | The VM's shared Caddy on ports 80 and 443, the certificate volumes, and one network for each project; the `taxbuddy.xjor.dev` site block | DP06, DP08 |
| `tests/TaxBuddy.Web.Tests/DeploymentTests.cs`; the factory's `settings` | DP01–DP03 without a database | DP01–DP03 |
| ADR 012, ADR 007, PRD, SDD, RELEASE, SETUP, privacy text, STATUS | The decision and the steps | All |
| ADR 013, PRD D01, SDD, RELEASE, STATUS (2026-12-03) | The shared proxy, the domain and the DNS step | DP06, DP08 |
| RELEASE, STATUS, PRD D11, SETUP, notes in ADRs 012 and 013 (2026-12-05) | The first deployment: the VM's shape, the cost guard, connecting, and corrected steps (firewall line, connection-string format, Supabase region and security) | DP06, DP07 |
| `.github/workflows/ci-cd.yml`; `deploy/oci/deploy.sh`, `ssh-access.sh`, `known_hosts` (2026-12-19) | Tests on every push; deployment of `main` after approval; the release steps as one script; the SSH rule opened and closed for each run | DP09–DP14 |
| ADR 014, SDD, DEVELOPMENT, RELEASE, SETUP, STATUS (2026-12-19) | The decision, the one-time set-up and the release steps | DP09–DP14 |

## Approach

Build on the VM, so the image matches its Arm processor without cross-building. Pin images to the versions the project already pins. Forwarded headers through ASP.NET Core's own container setting rather than code, because only Caddy can reach the app's port. Database changes stay a separate, manual step before each release.

## Verification

The web tests and the full suite; the published files run locally with the container's settings; the migration bundle against the development database. Since 2026-12-03: both Compose files and the Caddyfile run under local Docker, with a stub app and Caddy's local certificates (DP08). The image build and the deployment waited for the VM. They were done on 2026-12-05, on the VM itself ([evidence](../../docs/delivery/evidence/2026-12-05-oci-first-deployment.md)).
