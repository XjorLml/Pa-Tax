# Request limits implementation plan

[Spec](spec.md) owns the scenarios; [tasks](tasks.md) tracks the work. Status: **built 2026-12-07**.

## Affected modules and contracts

| Module / source path | Change | Scenarios |
|---|---|---|
| `src/TaxBuddy.Web/Services/RequestLimits.cs` (new) | One singleton holding two partitioned fixed-window limiters from `System.Threading.RateLimiting` (part of .NET; no new package): directory and sign-in. It reads the four settings, turns an address into its key (IPv4, or the IPv6 /64), sets `Retry-After` on a refusal, and writes at most one log line a minute for each limit | RL01, RL03, RL07–RL10 |
| `Program.cs` | Registers the singleton; calls `UseProviderReturnLimit()` before authentication | RL05, RL09 |
| `Account/AccountEndpoints.cs` | `UseProviderReturnLimit`: a small step before authentication that counts the provider's return address. The start and callback endpoints ask the limiter first and redirect to the sign-in page with `error=wait`. `FailedError` and `WaitError` name the page's two `error` values | RL04–RL06 |
| `Account/AccountSetup.cs` | `GoogleReturnPath` and `MicrosoftReturnPath` name the handlers' usual addresses, and the handlers are given them, so the limit and the handlers can't drift apart. No change in behavior | RL05 |
| `Components/Pages/DirectoryPage.razor` | Asks the limiter before searching, after the redirect for two service values. Past the limit: status 429 and the wait state where the load error goes | RL01–RL03 |
| `Components/Pages/SignInPage.razor` | `error=wait` shows the request to wait | RL04–RL06 |
| `tests/TaxBuddy.Web.Tests/RequestLimitTests.cs` (new), `Support/TaxBuddyAppFactory.cs` | The scenarios. The test host sets both limits out of reach for every other test class, because the in-memory host gives requests no address and they would all share one count | RL01–RL10 |
| `deploy/oci/env.web.example` | The four optional settings, commented out | RL09 |
| PRD, SDD, DESIGN, SETUP, RELEASE, REFERENCES, TEST-PLAN, STATUS, the index | D37; the abuse-limit, proxy, address and traceability entries as built; the two states; the settings; TP29; the record | — |

## Dependencies and approach

1. **The limiter, used directly rather than through ASP.NET Core's rate-limiting middleware.** [REFERENCES](../../docs/REFERENCES.md#implementation-and-hosting) names `AddRateLimiter()` and `UseRateLimiter()`. The middleware answers a refused request itself, before the page runs, with an empty response. The site's status pages would then show "Page not found" for it, and a refused form post can't be shown as a page at all. So the page and the endpoints ask the same limiter types themselves and answer in their own way: the directory with its own page and status 429 (as the report page does for its daily limit), sign-in with a redirect to the sign-in page (as a failed sign-in does).
2. **The provider's return address is the exception.** Google's handler answers `/signin-google` inside the authentication step, not in an endpoint, and that is where the site calls Google to exchange the code. So its count is checked in a small step placed before authentication.
3. **Fixed windows.** Simple to explain ("60 a minute") and to wait out. An address can use two windows' worth across a window's edge; that is acceptable here.
4. **The address.** `HttpContext.Connection.RemoteIpAddress`, which the container's forwarded-headers setting fills from Caddy's `X-Forwarded-For` ([RELEASE](../../docs/RELEASE.md)). Caddy replaces any `X-Forwarded-For` a visitor sends, so the value is the connection's address (RL11).
5. **Settings.** `RateLimits:Directory:Permits`, `RateLimits:Directory:WindowSeconds`, `RateLimits:SignIn:Permits`, `RateLimits:SignIn:WindowSeconds`. Read once, when the site starts; a wrong value stops the start.

**No migration.** No data, schema or address changes; `/signin` gains the value `error=wait`.

## Verification

1. Web tests through the whole app, each with its own site, small limits and the container's forwarded-headers setting, naming the client's address in `X-Forwarded-For`. Without a database an allowed directory request answers 503, so a 429 shows the search never ran; one test uses the real database for the 200 answers.
2. The full suite in Release (`dotnet test TaxBuddy.slnx -c Release -m:1`).
3. The built app behind Caddy in Docker on the development PC, for RL11 and a look at both states in Edge.
4. The documentation checker; the evidence record.
5. After deployment: TP29 on the test site.

## Risks and tradeoffs

| Risk / decision | Impact | Mitigation / owner |
|---|---|---|
| People behind one shared address share a count | A busy office or mobile network could be asked to wait | Generous working values; one log line shows when a limit is reached; the values are settings (PRD D37, lumabanls) |
| Counts are in memory | A restart clears them, and several servers would each count on their own | One instance today (STATUS G18). A second instance needs a shared store first |
| Cloudflare's proxy turned on later | Every visitor through one Cloudflare server would share a count | ADR 013 keeps it off; RELEASE step 7 says why |
| The address is personal data | It is held in memory for up to a window | Never stored or logged (RL10). Whether the privacy policy should say so is open (PRD D37) |
| Development and scripted browser checks come from one address | A script that loads the directory more than 60 times a minute is asked to wait | Raise `RateLimits:Directory:Permits` for that run ([SETUP](../../docs/SETUP.md#local-development)) |

Documentation updates: PRD (D37), SDD, DESIGN, SETUP, RELEASE, REFERENCES, TEST-PLAN (TP29), STATUS, the index, F16's tasks.
