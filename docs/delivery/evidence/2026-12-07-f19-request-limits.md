# F19 request limits on sign-in and directory search: execution evidence

## Identity and attribution

- Date/time and timezone: 2026-12-07, about 12:20 to 13:40 Asia/Manila.
- Observer: agent-observed (Claude Code). The user asked whether Cloudflare's verification page could be added to the test site; the agent recommended the SDD's planned rate limits first; the user answered "ok go with the rate limits first".
- Requirements/scenarios/procedures: [SDD abuse limits](../../SDD.md#errors-diagnostics-and-security); [F19](../../../specs/request-limits/spec.md) RL01–RL11; [PRD D37](../../PRD.md#open-decisions); TP29's steps, on the development PC only.
- Source revision and working-tree changes: branch `develop` at `13bb4da`, plus this uncommitted work. SHA-256 prefixes of the changed source:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Services/RequestLimits.cs` (new) | `10a0f238b7de` |
  | `src/TaxBuddy.Web/Account/AccountEndpoints.cs` | `a0170262415f` |
  | `src/TaxBuddy.Web/Account/AccountSetup.cs` | `3bfef42d5f0c` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `36da20a97e78` |
  | `src/TaxBuddy.Web/Components/Pages/SignInPage.razor` | `576ed3697f33` |
  | `src/TaxBuddy.Web/Program.cs` | `81805cbe472d` |
  | `src/TaxBuddy.Web/Styles/app.css` | `5c3dcf863bde` |
  | `tests/TaxBuddy.Web.Tests/RequestLimitTests.cs` (new) | `5bd0a181cfb5` |
  | `tests/TaxBuddy.Web.Tests/Support/TaxBuddyAppFactory.cs` | `8b5f5bab9d57` |
  | `deploy/oci/env.web.example` | `0cf056b40bf5` |

- Artifact: the Release build of `TaxBuddy.Web` from that tree. Nothing was published or deployed.
- Environment:
  - WSL2 (kernel 5.15.167.4) with Ubuntu 24.04.1, .NET SDK 11.0.100 and Tailwind 4.3.3;
  - Docker Engine 29.10.1 with `caddy:2` (v2.11.9, digest `sha256:4851e54a46b2…`, the image the VM runs);
  - Windows Node 22.12.0 and headless Edge 158.0.4370.61 for the page check;
  - the development database (Supabase), in throwaway schemas, for the tests only.
- Preconditions/fixtures:
  - made-up addresses from the documentation ranges (`203.0.113.x`, `198.51.100.x`, `2001:db8::/32`);
  - for the local run, the built site in Development on port 5290 with a database address where nothing listens, so no database was used, and the email worker off;
  - Caddy on port 18080 with a scratch Caddyfile holding one plain `reverse_proxy`, as the [deployed one](../../../deploy/proxy/Caddyfile) does;
  - limits set small through the `RateLimits` settings.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings (warnings are errors) | 0 warnings, 0 errors | Pass |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release --filter "FullyQualifiedName~RequestLimit"` | The new tests pass | 19 passed, 0 failed, 0 skipped, on the first run | Pass |
| `dotnet test TaxBuddy.slnx -c Release -m:1`, first run, before the banner fix below | Everything passes | 242 and 233 passed, 0 failed, 0 skipped. One extra line: "Test Class Cleanup Failure (ClientServicesTests): Npgsql.NpgsqlException", raised while that class's throwaway schema was being dropped | Pass, with the cleanup line |
| The same, on the final source | Everything passes | 242 passed in TaxBuddy.Tests and 233 in TaxBuddy.Web.Tests (214 before, plus 19), 0 failed, 0 skipped; no cleanup line | Pass |
| RL11. Through Caddy, five directory requests with a different made-up `X-Forwarded-For` each; limit 3 | Three are allowed (503 here, as there's no database), then 429 | 503, 503, 503, then 429 and 429 with `Retry-After: 59` | Pass |
| The same header straight to the app, bypassing Caddy | Each made-up address is counted on its own, so none is refused. This is why port 8080 is never published | 503 five times, never 429 | As expected |
| RL04. "Continue with Google" three times through Caddy, with the page's form token; limit 2 | Two go to Google, the third back to the sign-in page | 302 to `accounts.google.com` twice, then 302 to `/signin?returnUrl=%2Fchats&error=wait` | Pass |
| RL05. `/signin-google?code=x&state=y` three times through Caddy; limit 2 | Two reach the handler, which refuses the made-up state; the third doesn't reach it | 302 to `…&error=failed` twice, then 302 to `/signin?returnUrl=%2F&error=wait` | Pass |
| RL10. The app's log after those requests | One line for each limit; no visitor address | "Request limit reached: directory; 1 refused since the last line" and the same for sign-in. No `198.51.100` address anywhere; `127.0.0.1` only as the unreachable database's address | Pass |
| Page check in headless Edge at 390 and 1440 px, light and dark: the directory past its limit, `/signin?error=wait` and `/signin?error=failed`. First run | The wait state and the notice are drawn as the prototype's state block and banner | The directory passed. **Both sign-in banners failed:** their computed `display` was `inline`, so the box was lost, with the icon alone above the words and scraps of background. The failure banner has been on the site since F04; the wait notice copied its markup | Fail |
| Fix, then the same check | 12 of 12 pass | `.banner.inline` was given `display: flex !important` (the prototype's class name `inline` is also a Tailwind utility, and utilities win over the components layer). Then 12 of 12 passed: no sideways overflow; the directory answers 429 with "You're searching quickly", "Wait a moment and try again.", a 97 × 44 px Try again linking to `/?q=tax`, and "tax" still in the search box; both banners are flex boxes, 64 px high, with the icon beside the words and `role="alert"` | Pass |
| `python3 tools/check_docs.py` after the documentation changes | Links and anchors resolve | PASS: 156 Markdown files, 1869 local links, 0 errors | Pass |
| `python3 tools/check_docs.py --ready` | No unresolved placeholders outside templates | 1 error, not from this work: `docs/RELEASE.md:110` holds a Docker format string in double braces (the logging driver) in a command, committed in `13bb4da`, which the checker reads as a placeholder | Fail, already there before this work |

Artifacts/logs: the final Edge run's [results.json](2026-12-07-f19-request-limits/results.json) (measurements, no screenshots). The screenshots, the scratch script, the Caddyfile and the app's logs stayed in the session's scratch folder, outside the repository. Failures and retries: the first Edge run's failure is kept in the table above; the first local start failed on a shell quoting mistake of the agent's and was started again.

## Restoration and limits

- **Stopped and removed:** the local site (port 5290), the Caddy container (`tb-rl-caddy`, started with `--rm`), the Windows temp folder `tb-f19` and the three Edge profiles beside it. Checked: nothing listens on 5290 or 18080, and no `tb-rl` container is left.
- **Database:** the tests' throwaway schemas are dropped by the tests. The schema of the one class whose cleanup failed in the first run may still exist; the test helper drops schemas older than six hours on a later run. No development data was read or changed by the local run.
- **Not changed:** the test site, the VM, Cloudflare, the legal text.

Not exercised:
- the limits on the test site (TP29), which isn't deployed with this work;
- a real browser pressing "Continue with Google" past the limit (curl posted the form);
- phones, screen readers, and browsers other than Edge;
- a real IPv6 visitor (the VM has no IPv6 record; the /64 rule is shown by tests only);
- the working values under real use.

Historical evidence reused: none. Acceptance decision: pending. The owner hasn't confirmed the working values or decided the privacy question (PRD D37).
