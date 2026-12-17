# Stale web tests brought up to date, and a repeated agree that lost its notice

## Identity and attribution

- Date/time and timezone: 2026-12-17, about 17:40 to 18:15 +08:00.
- Observer: agent-observed (Claude Code), on the owner's request "continue with the stale web tests", after the audit must-fixes (`5acf37d`, `ec7adcf`).
- Requirements/scenarios/procedures:
  - [PRD D31](../../PRD.md#open-decisions) (repeated posts) and the notices after a redirect ([CS26](../../../specs/client-services/spec.md), 2026-12-08);
  - [LP15](../../../specs/legal-pages/spec.md), new;
  - [AD09](../../../specs/account-deletion/spec.md) wording;
  - [CS31](../../../specs/client-services/spec.md).
- Source revision and working-tree changes: `ec7adcf` (`develop`) plus uncommitted changes to 11 test and site files: 37 lines added and 51 removed. The first 16 hex characters of the SHA-256 of `git diff -- src tests` are `090dc23e265a559f`.
- Artifact: none published. Release build from the working tree.
- Environment: WSL2 Ubuntu 24.04.1 and .NET SDK 11.0.100. PostgreSQL 17.11 ran locally on 127.0.0.1:55432, from Maven Central's `io.zonky.test.postgres:embedded-postgres-binaries-linux-amd64:17.11.0` (SHA-1 checked), because the Supabase development database answers "tenant/user not found" (STATUS G6).
- Preconditions/fixtures:
  - The suites create and drop their own schemas.
  - The Brevo key and sender address were blanked in the test environment.
  - Synthetic names and `example.test` addresses only.

## What was stale, and what was not

All 46 failures were read one by one against the site, the prototype and the specs.

| Group | Tests | Cause | Change |
|---|---|---|---|
| Registration helpers | 23 | Three more copies of the registration helper expected `/terms` without the notice added on 2026-12-08 | The copies in `RepeatedPostTests`, `TermsAgreementTests` and `AccountDeletionTests` now call the shared `TestAccounts.RegisterAsync`, which takes an optional sign-in key. That is 23 fewer lines |
| Redirect notices | 11 | Sign-in, sign-out, registration, email settings and agreeing now redirect with `?notice=…` | The expected addresses include the notice |
| Editor form marker | 13 | The profile editor's checklist became `<div class="checklist" data-checklist …>` for the page script | The marker includes `data-checklist` |
| Results region | 1 | The directory's `data-dir-results` region gained `role` and `aria-label`; the script still selects `[data-dir-results]` | The pattern allows the new attributes |
| Add a service (CS31) | 1 | Since 2026-12-08 every offered service is listed, and an open one goes to its workspace | The test checks that the open service is listed and that choosing it gives "This service already has a workspace." |
| Failed deletion wording (AD09) | 1 | The site took the prototype's "Couldn't delete your account, …" on 2026-12-08 | The test and the AD09 row use it |

The counts are tests, so they add up to more than 46. In the first run: 23 helpers, 8 notices, 12 editor markers and the three single tests. Five tests reached a later check only after their helper was fixed: three notices, one editor marker and the agree repeat below.

**Not stale: a bug.** A double click on Continue on `/account/agree` stored the agreement once. But the repeat went back to the page without "Thanks. You can carry on.", and the browser shows only the last answer, so the toast was lost. `AgreePage` handled the repeat like "agreed in another browser". It now adds the notice when the post was this form's (`Form.Agree`). This is recorded as LP15, under D31's rule that a repeat answers as the first post did.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `dotnet test tests/TaxBuddy.Web.Tests -c Release` before the changes | 46 failures | 188 of 234 | Baseline |
| The same, with the test changes only | Only the agree repeat fails | 233 of 234; `Agreeing_to_new_terms_twice…` expected `/chats?notice=agreed` but got `/chats` | Bug found |
| `dotnet build TaxBuddy.slnx -c Release` with the `AgreePage` fix | 0 warnings, 0 errors | 0 warnings, 0 errors | Pass |
| `dotnet test tests/TaxBuddy.Tests -c Release` | All pass | 244 of 244 | Pass |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release` | All pass | 234 of 234 | Pass |

Artifacts/logs: test logs were kept in the session scratchpad only. The connection string was passed in the environment and not printed.

## Restoration and limits

The local PostgreSQL cluster, its password file and the downloaded binaries were deleted after the runs.

Not exercised: the agree page in a real browser with a real double click (it needs a real Google sign-in), a Docker build and deployment.

Acceptance decision: pending.
