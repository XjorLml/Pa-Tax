# Audit must-fixes: Identity advisories, deleted-account chat actions, checklist history line

## Identity and attribution

- Date/time and timezone: 2026-12-17, about 16:30 to 17:30 +08:00.
- Observer: agent-observed (Claude Code), on the owner's request "plan on the needed fix and start with the most critical", after a repository audit of the same day.
- Requirements/scenarios/procedures:
  - [SETUP](../../SETUP.md) package versions;
  - [PRD D07](../../PRD.md#open-decisions) with [AD13](../../../specs/account-deletion/spec.md);
  - R22 and BR16 with [CS32](../../../specs/client-services/spec.md).
- Source revision and working-tree changes: `d80b19f` (`develop`) plus uncommitted changes to 9 source and test files: 102 lines added and 10 removed. The first 16 hex characters of the SHA-256 of `git diff -- src tests dotnet-tools.json`, with the new test file included, are `293c07b36f9a620d`.
- Artifact: none published. Release build from the working tree.
- Environment: WSL2 Ubuntu 24.04.1, .NET SDK 11.0.100, PostgreSQL 17.11 started locally on 127.0.0.1:55432. Its binaries are `io.zonky.test.postgres:embedded-postgres-binaries-linux-amd64:17.11.0` from Maven Central, SHA-1 checked. The Supabase development database answers "tenant/user not found" (STATUS G6).
- Preconditions/fixtures:
  - The test schemas are created and dropped by the suites.
  - The Brevo key and sender address were blanked in the test environment.
  - Synthetic names and `example.test` addresses only.

## Changes

1. **Identity advisories.**
   - `Microsoft.AspNetCore.Identity.EntityFrameworkCore`, `Microsoft.EntityFrameworkCore.Relational`, `Microsoft.EntityFrameworkCore.Design` and the `dotnet-ef` tool moved from 10.0.15 to 10.0.16.
   - Version 10.0.15 had GHSA-47j5-f64q-w7xc (moderate, NU1902) on the Identity EF store and `Microsoft.Extensions.Identity.Core`, and GHSA-fq9x-gv3c-8fxr (high, NU1903) on `Microsoft.Extensions.Identity.Core`.
   - With warnings treated as errors, a clean restore failed, and so did the Dockerfile's `dotnet restore`.
2. **Deleted accounts in open chat tabs (AD13, D07).**
   - Deleting an account blocks its conversations, so the other person can't reply. A chat tab left open keeps its live connection, which never re-checks sign-in, so pressing Unblock there lifted the block.
   - `ChatStore.SetBlockAsync` now refuses any block change by a deleted account.
   - `ChatStore.AddMessageAsync` refuses a first message from a deleted account, which would have created a new conversation.
3. **Checklist history line (CS32).**
   - A checklist save wrote all its changes as one history line into a 1000-character column, so 30 changes with 120-character titles always failed.
   - The new `WorkRules.StatusNote` drops whole entries from the end and counts them as "and N more".
4. **Test helper.** Two copies of the registration helper (`Support/FormPosts.cs` and `AccountDeletionTests.cs`) expected `/terms` without the `?notice=` added on 2026-12-08 (CS26). They now expect `RegisterPage.AfterRegistration(role, "/terms")`. Without this, the new deletion test couldn't run.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `dotnet restore TaxBuddy.slnx --force -p:NuGetAuditMode=all` | No NU1902 or NU1903 | Restore successful, no audit warnings | Pass |
| `dotnet tool restore` | `dotnet-ef` 10.0.16 | "Tool 'dotnet-ef' (version '10.0.16') was restored" | Pass |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors | 0 warnings, 0 errors | Pass |
| `dotnet test tests/TaxBuddy.Tests -c Release` (local PostgreSQL) | All pass, including the 2 new `WorkRulesTests` | 244 of 244 | Pass |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release`, after the version change only | The same 133 failures as the BD22 baseline | 100 of 233; the same 133 failures | Pass (no regression) |
| `dotnet test tests/TaxBuddy.Web.Tests -c Release`, with all changes | No failure outside the baseline; the new tests pass | 188 of 234. All 46 failures are in the baseline: RepeatedPost 19, ProfileEditor 13, TermsAgreement 5, SignIn 4, and one each in MicrosoftSignIn, LoadingFeedback, EmailNotification, ClientServices and AccountDeletion | Pass (87 fewer failures) |
| The AD13 test with `ChatStore.cs` restored to `d80b19f` | Fails | `Assert.False() Failure`: Unblock returned true | Pass (the test catches the bug) |
| The CS32 web test with the old `string.Join` line | Fails | `Expected: Done, Actual: Failed` | Pass (the test catches the bug) |

Artifacts/logs: test logs were kept in the session scratchpad only. They contain no secrets: the connection string was passed in the environment and not printed.

## Restoration and limits

The local PostgreSQL cluster, its password file and the downloaded binaries were deleted after the runs.

Not exercised:
- a Docker image build;
- a deployment to the test site (it still runs 10.0.15);
- the two fixes in a real browser;
- the 46 stale web tests, which are audit finding 4's remainder.

Acceptance decision: pending; not committed.
