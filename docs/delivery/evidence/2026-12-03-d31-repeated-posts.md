# Repeated posts on every other static form (PRD D31) execution evidence

## Identity and attribution

- Date/time and timezone: 2026-12-03, about 13:00–14:00 Asia/Manila (+08).
- Observer: agent-observed (Claude Code), at the user's instruction "finish the repeated post tests".
- Requirements/scenarios/procedures:
  - [PRD D31](../../PRD.md#open-decisions) and BR18;
  - [DEVELOPMENT, double submit on static forms](../../DEVELOPMENT.md#loading-and-busy-feedback);
  - STATUS gate G19;
  - scenarios [F05 PE10](../../../specs/profile-editing/spec.md#acceptance-scenarios), [F10 RB10](../../../specs/report-block/spec.md#acceptance-scenarios), [F12 AD12](../../../specs/account-deletion/spec.md#acceptance-scenarios), and [F03 CS24, CS25](../../../specs/client-services/spec.md#repeated-posts-2026-11-25);
  - TP02 and TP28 in [TEST-PLAN](../TEST-PLAN.md#scenario-mapping).
- Source revision and working-tree changes: HEAD `0c1b065` on `feature/f02-f04-theme-switch-google-sign-in`, with these changes on top, uncommitted. The unrelated uncommitted `docs/RELEASE.md` change was left as it was. SHA-256 prefixes:
  - `src/TaxBuddy.Web/Application/Reports/ReportModels.cs` `2aabe678b6d3`
  - `src/TaxBuddy.Web/Application/Reports/ReportService.cs` `583b4d131cb4`
  - `src/TaxBuddy.Web/Data/ReportStore.cs` `608ca3bcaf7f`
  - `src/TaxBuddy.Web/Components/Pages/ReportPage.razor` `6eb3a179c5c1`
  - `src/TaxBuddy.Web/Components/Pages/ClientServicesPage.razor` `1cbf076a3425`
  - `src/TaxBuddy.Web/Components/Pages/ServicePage.razor` `7f3eb64fccf1`
  - `src/TaxBuddy.Web/Account/AccountService.cs` `e58008b15ed2`
  - `src/TaxBuddy.Web/Application/Profiles/ProfileEditorService.cs` `4652bfa778bf`
  - `tests/TaxBuddy.Web.Tests/RepeatedPostTests.cs` `d69002caa9b2`
  - `tests/TaxBuddy.Web.Tests/ServiceDocumentsTests.cs` `3dd483db787e`
- Artifact: Release build of the working tree; no published image.
- Environment: WSL2, Ubuntu 24.04.1 LTS; .NET SDK 11.0.100; Tailwind 4.3.3 in the build. The web tests use throwaway schemas on the Supabase development database, as the existing suite does. No migration.
- Preconditions/fixtures: synthetic accounts, profiles, chats, reviews and services created by the tests; pictures and documents in the tests' in-memory storage.

## Starting point

On 2026-11-26 another session had left `RepeatedPostTests` (untracked) and a new document-removal test in `ServiceDocumentsTests` unfinished ([F05 PE09 evidence](2026-11-25-f05-editor-preview.md)).

How the tests post twice: each test opens the page as one browser tab, then sends its form twice with the cookies the tab had. That is what a double click sends, because the second post leaves before the first answer arrives. Each test then checks both answers and the stored data.

## What changed

Five forms stored nothing twice, but answered the repeat wrongly. The other forms already answered both posts correctly.

| Form | Second post before | Fix | Second post after |
|---|---|---|---|
| Send report (F10) | Empty HTTP 400: the page draws the form only while a report is allowed | `ReportService` treats a report with the same reason and text as the first one as the form sent again, also when two posts race on the unique index (`IReportStore.FindByReporterAsync`). The page draws the form empty and hidden while handling a post in the "already reported" state | Back to the profile with the thanks line. Another reason or text from an older copy of the page still gets "You've already reported this" (409, RB04) |
| Delete my account (F12) | Redirect to sign in: the account was already deleted, so `DeleteAccountAsync` answered "not signed in" | A session of an account that is already deleted is signed out and answered as deleted | `/account/delete?done=1`, "Your account was deleted" |
| Save on My profile (F05) | 409, "This profile was changed in another tab or window": it carried the version the first post replaced | `ProfileEditorService.Holds`: a stale save whose content is already exactly what is stored is saved. Services and highlights are compared in order, experience without order | `/account/profile?saved=1`. Different content is still refused (PE05) |
| Add service on a client's page (F03) | Empty HTTP 400: the first post added the last service on offer, so the page no longer drew the form | While handling a post, the page draws the form empty and hidden; the service already answered "existing" | The service's page with "This service already has a workspace." |
| Remove document (F03) | Empty HTTP 400: the confirm step isn't drawn once the document is gone | While handling a post, the page draws the removal form empty and hidden; the handler already went to the list when the document is gone | The documents as they are |

All five use the precedent of [2026-11-25](2026-11-25-d31-repeat-guards.md): the hidden forms of Accept and Decline, and the checklist's stale save that changes nothing.

## Execution

| Procedure / command | Expected result | Actual observation / exit code | Outcome |
|---|---|---|---|
| `dotnet test tests/TaxBuddy.Web.Tests -c Release --filter "FullyQualifiedName~RepeatedPostTests\|FullyQualifiedName~Removing_a_document_twice"`, before any change | Find what fails | "Failed: 5, Passed: 14, Total: 19". Failing: document removal ("HTTP 400, to nowhere"), account deletion (`/signin?returnUrl=%2Faccount%2Fdelete`), profile editor ("HTTP 409: My profile \| This profile was c…"), report ("HTTP 400: "), add a service for a client ("HTTP 400: "). The 2026-11-26 full run had six failures, five of them in this file; which of those passed since wasn't determined | Fail (as found) |
| The same command after the changes, with three new tests | All pass | "Passed! - Failed: 0, Passed: 22, Skipped: 0, Total: 22", 53 s | Pass |
| `dotnet build TaxBuddy.slnx -c Release`, then `dotnet test TaxBuddy.slnx -c Release -m:1 --no-build` | 0 warnings; all pass | Build: "0 Warning(s)", "0 Error(s)". TaxBuddy.Web.Tests: "Passed! - Failed: 0, Passed: 208, Skipped: 0, Total: 208", 4 min 12 s. TaxBuddy.Tests: "Failed: 1, Passed: 223, Total: 224". The failure was `ReportServiceTests.A_signed_in_user_reports_a_profile_once_and_it_is_stored_with_its_reason`: it sent the identical report again and expected AlreadyReported, the answer RB10 replaces | Fail, expected by the change |
| That test updated: the identical report again is Sent with the same return path, another reason is AlreadyReported, one report stored (`ReportServiceTests.cs` `fd7e3888fd19`). Then `dotnet test tests/TaxBuddy.Tests -c Release` | All pass | "Passed! - Failed: 0, Passed: 224, Skipped: 0, Total: 224", 40 s. The web tests weren't run again; that edit touches only the unit project | Pass |

New tests on 2026-12-03, in `RepeatedPostTests`:
- `A_different_report_from_an_older_page_is_still_refused`: RB04 holds beside RB10.
- `Removing_an_accountant_from_my_list_twice_returns_to_the_list_both_times`: the remove form on My accountants. Already correct before the change; not run against the old code.
- `Turning_emails_back_on_twice_from_an_email_link_returns_to_the_link_page_both_times`: the email link's page, signed out. Already correct before the change; not run against the old code.

Forms covered:
- Every static form found by searching the components for `<form method="post"` on 2026-12-03 now has a post-twice test.
- The service page's forms are in `ClientServicesTests` (CS18–CS23) and `ServiceDocumentsTests` (CS23, CS25).
- The rest are in `RepeatedPostTests`:
  - sign-out, registration and agreeing to new terms;
  - account deletion, client details and the profile editor;
  - review post, review delete and the reply;
  - report;
  - adding and removing an accountant, requesting a service and adding a service for a client;
  - emails off on Account and back on from the email's link;
  - picture upload and removal;
  - the theme toggle and the start of Google sign-in.
- The profile editor's add-row and remove-row commands store nothing, so they have no post-twice test.

## Restoration and limits

The test fixture drops its throwaway schemas afterwards, and any left by a crashed run after six hours (`tests/Shared/TestDatabase.cs`); the database wasn't inspected after the run. Nothing else was changed.

Not exercised:
- **Truly simultaneous posts:** each test sends the second post after the first has been answered, which is what a double click does on the server's side. Only the report's race path (the unique index) and the profile's (version check) are in the code; neither was made to happen.
- **Interactive pages:** chat isn't covered. It disables its button while sending (DEVELOPMENT), and BR04's message ID guards it.
- **A browser and the running site:** nothing was clicked.

Acceptance decision: pending.
