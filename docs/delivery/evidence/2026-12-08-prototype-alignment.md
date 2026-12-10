# Prototype alignment of the site (2026-12-08) execution evidence

## Identity and attribution

- Date/time and timezone: 2026-12-08, Asia/Manila (UTC+8).
- Observer: agent-observed (Claude Code). The user's request: "apply all missing from prototype to the site".
- Requirements and scenarios:
  - the site-wide changes are listed in [DESIGN](../../DESIGN.md#prototype-alignment-2026-12-08);
  - the scenarios are [F03 CS26–CS31](../../../specs/client-services/spec.md#prototype-alignment-2026-12-08), with notes in F04 GS01, F05, F17 CD05, F13 and F10.
- Source: uncommitted work on `develop` at `c7ffc1a`, including the files below. SHA-256 prefixes:
  - `Services/Notice.cs`: `2036ec95f04f`
  - `Components/Shared/NoticeToast.razor`: `c4efd02e7949`
  - `Services/SupportCode.cs`: `ee2a1de6bbf8`
  - `Components/Pages/ServicePage.razor`: `f30ceb77fc6c`
  - `Components/Pages/WorkspacePage.razor`: `60abbe4b9f28`
  - `Styles/app.css`: `b7eea4b6a960`
  - `wwwroot/TaxBuddy.Web.lib.module.js`: `431101db8a61`
- Prototype, SHA-256 prefixes:
  - `prototypes/index.html`: `3a0fb2681c8f`
  - `prototypes/service-workspace.js`: `6520eade03e6`
  - `prototypes/taxbuddy.css`: `a4b55f0509be`
- Environment: WSL2 (kernel 5.15.167.4) with .NET SDK 11.0.100.
- Preconditions: none changed. No browser, device setting or database data was touched.

## Method

Four read-only audits each took one group of pages:

- sign-in, account, the profile editor and the information pages;
- the directory, profile, reviews and reports;
- chats and the site shell;
- the client services pages.

Each audit read the prototype's default render functions beside the site's pages for each user. The `opt=` alternatives and `options.html` were left out. They found 85 differences, which the main session sorted:

- **Built:** missing states, bugs, stale text and wording changes toward the prototype. [DESIGN](../../DESIGN.md#prototype-alignment-2026-12-08) lists them by area.
- **Recorded:** the prototype conflicts with a decided rule or is placeholder copy. These are kept as deviations or listed for the owner.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors (`TreatWarningsAsErrors`) | 0 warnings, 0 errors, after the last change | Pass |
| `dotnet test TaxBuddy.slnx -c Release --no-build -m:1`, with the development database | All pass | Not completed. Every database test failed before its first step. The errors were `Npgsql.NpgsqlException: The operation has timed out` and `Exception while reading from stream` (inner: `Timeout during reading attempt` in `SetupEncryption`). In one run they also included `Failed to connect to [64:ff9b::…]:5432`. The session pooler accepted TCP on port 5432 but didn't answer the TLS step. It failed the same way on six tries during the session, including with `DOTNET_SYSTEM_NET_DISABLEIPV6=1`. The only failure unrelated to the database was the email wording test, which was then updated | Blocked (database unreachable) |
| The same run with `ConnectionStrings__TaxBuddy=""`, so the database tests report as skipped (SETUP) | Everything without a database passes | `TaxBuddy.Tests`: 209 passed, 33 skipped. `TaxBuddy.Web.Tests`: 70 passed, 157 skipped. 0 failed | Pass, partial |
| `node --check` on `wwwroot/TaxBuddy.Web.lib.module.js` | Parses | Parses | Pass |

Tests updated for the new behaviour, but not yet run against the database:

- the email wording (`EmailTests`);
- the added and report-thanks redirects (`?notice=added`, `?notice=report-sent`): `ClientServicesTests`, `RepeatedPostTests`, `ReportPageTests`, `ReportServiceTests`;
- "awaiting acceptance" and the service-names line;
- the declined status pill;
- the Remove form's place in My accountants.

Assertions added:

- "Message accountant" for a client;
- "Decline request";
- "No checklist changes to save.".

Other tests are likely to need updating once they run. Examples are the registration landing, the emails-off title, the support code, the details failure text, the delete failure text and the unread count signature.

## Restoration and limits

Nothing to restore.

Not exercised:

- the database tests, including every changed page's web test;
- any browser check: the toast, the editor script and its Discard dialog, the theme focus, the live Chats count, the sticky phone bar, the crash bar, and the phone back arrows;
- screen readers;
- the test site. Nothing was deployed or committed.

Acceptance is pending. Next:

1. Run the full suite when the development database answers.
2. Fix the remaining assertions.
3. Run a site check in Edge.
4. The owner decides the items listed in DESIGN and STATUS.
