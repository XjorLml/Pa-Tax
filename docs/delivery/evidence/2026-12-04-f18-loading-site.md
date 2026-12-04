# F18 loading and busy feedback on the site: execution evidence

## Identity and attribution

- **Date and time:** 2026-12-04, about 14:00–15:10 Asia/Manila (+08). The final site check's `observedAt` is 2026-12-04T06:51:02Z.
- **Observer:** agent-observed (Claude Code), at the user's instruction: "go with b then start implementing F18" (D36 decided as option b).
- **Scope:** [F18](../../../specs/loading-feedback/spec.md) LF01–LF10; the [loading standard](../../DESIGN.md#loading-and-busy-feedback); PRD D29–D34 and D36; [SDD as built](../../SDD.md#as-built-in-f18-2026-12-04).
- **Source:** HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`. Uncommitted, with other sessions' uncommitted work in the same files, notably `app.css`, `ChatPanes.razor` and `ThreadMenu.razor`. SHA-256 prefixes after the change:

  | File | SHA-256 prefix |
  |---|---|
  | `src/TaxBuddy.Web/Styles/app.css` | `b3419b631eb5` |
  | `src/TaxBuddy.Web/Components/Shared/BusyLabel.razor` (new) | `aeaabc260da3` |
  | `src/TaxBuddy.Web/Components/Shared/WaitIndicator.cs` (new) | `30f1116863f9` |
  | `src/TaxBuddy.Web/Components/Layout/MainLayout.razor` | `104d840f3acf` |
  | `src/TaxBuddy.Web/wwwroot/TaxBuddy.Web.lib.module.js` | `7537b4154566` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor` | `d16d739d0549` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor.js` | `aa17faf4bb9d` |
  | `src/TaxBuddy.Web/Components/Chat/ThreadMenu.razor` | `4b22a01a415c` |
  | `src/TaxBuddy.Web/Components/Pages/ProfileEditorPage.razor` | `e72e56d80ed2` |
  | `src/TaxBuddy.Web/Components/Pages/DeleteAccountPage.razor` | `9fa603307216` |
  | `src/TaxBuddy.Web/Components/Pages/ServicePage.razor` | `6ae931419067` |
  | `src/TaxBuddy.Web/Components/Pages/SignInPage.razor` | `f1722010e4df` |
  | `src/TaxBuddy.Web/Components/Pages/DirectoryPage.razor` | `63266e0a7834` |
  | `tests/TaxBuddy.Tests/Components/WaitIndicatorTests.cs` (new) | `fb3eafdbe877` |
  | `tests/TaxBuddy.Web.Tests/LoadingFeedbackTests.cs` (new) | `d20693d0cd38` |
  | [`results.json`](2026-12-04-f18-loading-site/results.json) (site check, run 8) | `6aa25d4c4848` |

  Four existing assertions were updated for the busy labels: `AccountDeletionTests`, `SignInTests`, `ServiceDocumentsTests` and `ReportPageTests`. Each now matches the label's visible half.
- **Environment:**
  - WSL2 with .NET SDK 11.0.100 and Tailwind 4.3.3;
  - Windows Node 22.12.0 and headless Edge 158.0.4370.45 for the site check;
  - the Supabase development database: the tests' throwaway schemas only.
- **Fixtures:** the synthetic development seed and two registered test accounts ("Nina Ocampo", accountant, and "Olive Reyes", client) with `example.test` emails, in a throwaway schema per run. One conversation with one invented message.

## What changed

The [SDD's as-built section](../../SDD.md#as-built-in-f18-2026-12-04) has the details. In short:
- the prototype's loading styles in `app.css`;
- a hidden page-move bar in the layout, shown by the page script;
- `data-dir-results` on the directory's results;
- `BusyLabel` on four static forms' buttons (D36) and in the chat panel's Block and Unblock;
- the chat panel's buttons disabled until it is live, and while the connection notice shows;
- `WaitIndicator` for the chat list's reload after a live update.

## Execution

| Procedure / command | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `dotnet build src/TaxBuddy.Web -c Release`, then `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors | "Build succeeded", 0 warnings and 0 errors, each time after the changes | Pass |
| `dotnet test tests/TaxBuddy.Tests -c Release --filter WaitIndicatorTests`; first build | Builds | The xUnit analyzer refused `Assert.Equal` on a count (xUnit2013, 3 places); changed to `Assert.Empty` and `Assert.Single` | Fail (test code) |
| The same, then 5 more runs with `--no-build` | 4 pass, every time | "Passed: 4" in 6 of 6 runs | Pass |
| `LoadingFeedbackTests` and the four updated classes, Release | All pass | 42 of 43: the page-bar regex didn't allow the layout's CSS-isolation attribute (`b-83630u5lss`), seen with a one-off probe, then allowed. Rerun: 5 of 5 | Pass after the test fix |
| `dotnet test TaxBuddy.slnx -c Release -m:1 --no-build`, after the temporary host was removed | All pass | TaxBuddy.Tests 242 passed (4 new); TaxBuddy.Web.Tests 214 passed (5 new); 0 failed, 0 skipped | Pass |
| Site check in headless Edge against a temporary, uncommitted HTTPS test host (`ZzTempF18BrowserHost`) and a scratch CDP script; runs 1–7 | All pass | The faults were all in the host or the script, not the site. (1) Static web assets weren't served outside Development, so `UseStaticWebAssets` was added. (2) A check asked for the old address during a page move; Blazor changes the address at once. (3) Network latency emulation didn't slow form posts, so the host delayed the three posts 3 s instead (a curl POST took 2.8 s). (4) A post held by CDP `Fetch` stalled `Runtime.evaluate`. (5) An evaluate that clicks a submit button returns only after the navigation, so the page records its busy state in `sessionStorage`. (6) A "fast" directory sort reads the database and isn't reliably under 300 ms, so the quick check uses two information pages | Fail (check) |
| Site check, run 8 ([results](2026-12-04-f18-loading-site/results.json)) | All pass | 28 of 28, no page errors; listed below | Pass |
| Screenshots viewed (dark theme, which the headless browser followed) | As the prototype | The directory during a slow sort: the bar's stripe at the top of the window, and the count, sort links and cards dimmed. My profile after Save, with "Listed in the directory" and the card | Pass |

**Site check, run 8**, desktop 1440 px:
- **Page-move bar, LF01–LF03:**
  - the bar is in every page, hidden;
  - a slow sort (1.5 s latency) shows nothing in its first 300 ms, then the bar, with the old results dimmed and still on screen. The sorted page arrives in place, with the bar hidden and the results undimmed. The address changed at once (Blazor);
  - a slow link to a profile shows the bar without dimming, and the profile arrives with the bar hidden;
  - a move between two information pages took 12 ms, and no bar ever showed.
- **Static busy buttons, LF10, each post answered 3 s late:**
  - "Redirecting to Google…", "Saving…" and "Deleting…" with the spinner, disabled and `aria-busy`, just after the form was sent;
  - each kept its width: 354, 320 and 154.78 px;
  - a second press while busy sent no second post (1 post each);
  - the saved profile and "Your account was deleted" arrived once answered.
- **Chat panel, LF04 and LF05:**
  - with 0.7 s latency, both Block buttons (the panel's menu and the phone menu) were disabled before the panel was live, then enabled;
  - Block showed "Blocking…", disabled and `aria-busy`, with Cancel disabled and the width kept;
  - Unblock showed "Unblocking…".
- **The connection notice, LF07:** with text typed, Send was enabled. When the notice's `components-reconnect-state-changed` event said `show`, `<html data-offline>` was set, Block and Send were disabled and the text stayed. On `hide`, they came back with the text.
- No page errors (exceptions or console errors) on the site's pages.

## Restoration and limits

- **Database:** each host run used a throwaway schema, which the fixture dropped when its test ended (each run passed). The account deleted in the check was in that schema.
- **Removed:**
  - the temporary host (`tests/TaxBuddy.Web.Tests/ZzTempF18BrowserHost.cs`), with the solution rebuilt and tested after;
  - the Windows temp folder `tb-f18`, with the Edge profiles, the copied script and the screenshots.
- **Kept:** the scratch script in this session's scratchpad (not the repository), and run 8's `results.json`.
- **Not exercised:**
  - LF06 in a browser; its timing is unit-tested;
  - LF07 with a real dropped connection: offline emulation doesn't close an open WebSocket, so the check sent the notice's event itself;
  - LF08 (reduced motion, screen readers) and LF09 (script off);
  - Back restoring a busy page;
  - phones, other browsers, and the full TP28 frame test on each page.
- **Acceptance:** pending.
