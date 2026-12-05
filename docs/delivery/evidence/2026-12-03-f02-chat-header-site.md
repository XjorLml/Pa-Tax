# Chat header: Report and Block in a More menu, chosen and built (F02 BD17) execution evidence

## Identity and attribution

- **Date and time:** 2026-12-03, Asia/Manila (UTC+8). The site's Edge runs finished at 18:25 (run 1) and 18:27 (run 2).
- **Observer:** agent-observed (Claude Code). The user chose the agent's recommendation, saying "go with option A and implement to site", then "GO WITH MORE BUTTON".
- **Requirement and scenario:**
  - no requirement changes (R15 stays as it is);
  - the layout is [F02 BD17](../../../specs/brand-design-refresh/spec.md#chat-header-report-and-block-in-a-more-menu-2026-12-03-bd17), with [F10](../../../specs/report-block/spec.md#deviations-from-the-prototype) RB06, RB07 and RB09 now applying to the menu;
  - the phone menu's path to the live panel is in the [SDD](../../SDD.md#as-built-in-f10-2026-11-18).
- **Before this:** the prototype's two-icon version and the first options page are recorded in [the earlier record](2026-12-03-prototype-chat-header.md).
- **Source revision:** HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`, with these changes and the earlier prototype work uncommitted.
- **Artifact (SHA-256, first 12 characters), as checked:**

  | File | Hash |
  |---|---|
  | `src/TaxBuddy.Web/Components/Chat/ThreadMenu.razor` (new) | `ffe9a3556e91` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor` | `5a9a1d091bc8` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor.js` | `8b03b1441a9c` |
  | `src/TaxBuddy.Web/Components/Pages/ChatThreadPage.razor` | `e2906a9a1988` |
  | `src/TaxBuddy.Web/Components/Shared/Icon.razor` | `33610c95e29e` |
  | `src/TaxBuddy.Web/Styles/app.css` | `681c2bfa2461` |
  | `tests/TaxBuddy.Web.Tests/ReportPageTests.cs` | `fe7ce6b06ebe` |
  | `tests/TaxBuddy.Web.Tests/AccountDeletionTests.cs` | `c9d4a7a2ec30` |
  | `prototypes/index.html` | `d4bc096bcdbf` |
  | `prototypes/options.html` | `f746a779cca3` |
  | `prototypes/taxbuddy.css` | `f9b9aa148e9d` (unchanged since the earlier record) |
  | `tools/check_prototype.mjs` | `bac1f42b6f6c` |
  | [`results.json`](2026-12-03-f02-chat-header-site/results.json) (site Edge run 2) | `86020387ddb0` |
- **Environment:**
  - WSL2 with .NET SDK 11.0.100 and Tailwind 4.3.3;
  - Windows Node 22.12.0 and headless Edge 158.0.4370.45;
  - the Supabase development database: the tests' throwaway schemas only.
- **Fixtures:**
  - two synthetic accounts with `example.test` emails, the accountant "Andrea Villanueva" and the client "Olive Reyes";
  - a listed profile, a conversation with two invented messages, and one report.
  - Everything was in a throwaway schema per host run.

## What changed

- **Site:**
  - **`ThreadMenu.razor`:** the More menu, a `details` element. Its icon has the spoken name "More actions for this chat". It holds View profile (phones, clients only), "Report conversation" (a link to the report page) and "Block {first}" in the danger colour, or "Unblock {first}" while blocked. Block and Unblock are left out when the other person deleted their account.
  - **`ChatPanes.razor`:**
    - draws the menu in the conversation's header (desktop only) with its own handlers;
    - drops the `thread-tools` row;
    - shows the thanks, "Blocked…" and "Unblocked." line above the message box, and announces Block and Unblock;
    - returns focus to More after Cancel, Escape or Block;
    - accepts the phone menu's presses (`FromMenu`, which checks the state again).
  - **`ChatThreadPage.razor`:** draws the menu in the phone's app bar, in place of the View profile icon.
  - **`ChatPanes.razor.js`:**
    - closes a menu on an item press, Escape or a press elsewhere;
    - passes the app bar menu's Block and Unblock to the panel;
    - shows whichever applies.
  - **Icons and styles:** new icons `flag`, `block` and `more`. `.thread-menu` and `.thread-notice` were added and the `.thread-tools` styles removed. New token `--elev-hover` from the prototype.
- **Prototype:**
  - `chathead` defaults to `a`;
  - `opt=chathead-current` shows the two icons;
  - on the options page, Current is "One More menu (chosen 2026-12-03)" and the two icons are "Before".
- **Checker:** the seven header checks now treat the menu as the default and the icons as Before. The first of them opens the page with its query in another order, so the page reloads as the client.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors | 0 and 0 (with Tailwind; again after the temporary host was removed) | Pass |
| `dotnet test` on `ReportPageTests`, `AccountDeletionTests`, `ChatPageTests` and `ThemeSwitchTests` | All pass | 44 passed. The updated tests read both menus in the page:<br>• Report conversation and Block {first} in each;<br>• View profile only in the phone's menu;<br>• the static menu's Unblock drawn hidden, then shown once the accountant blocks;<br>• no `thread-tools`;<br>• no Block or Unblock once the other person deleted their account | Pass |
| `dotnet test TaxBuddy.slnx -c Release --no-build -m:1` | All pass | TaxBuddy.Tests 224 passed; TaxBuddy.Web.Tests 208 passed; 0 failed, 0 skipped | Pass |
| `node tools/check_prototype.mjs <msedge.exe>` on a Windows temp copy, first run | All pass | `Check failed: Chat header: one More icon…`. The check opened the same address with only another hash, which doesn't reload, so the accountant from the check before stayed signed in | Fail (checker) |
| The same, after the reload fix | All pass | `PASS: 286 prototype checks; Edg/158.0.4370.45`, exit 0 | Pass |
| Options-page click checks (scratch script, both flows) | All pass | 14 of 14:<br>• Chat header is still the last step;<br>• Current is "One More menu (chosen 2026-12-03)", the default, framed without `opt` and showing the menu with "Block Andrea" or "Block Jose";<br>• the notes give why A, the scope (built on the site) and the overlap;<br>• Before is the two icons at `opt=chathead-current`;<br>• Compare shows both;<br>• the Chats pages' Current texts say "in its More menu".<br>No script errors | Pass |
| Site Edge check, first attempt: a temporary, uncommitted test host on `https://localhost:5301` (the tests' app factory with Kestrel and the test sign-in), two Edge sessions | All pass | 7 of 13, then stopped. In the Testing environment the host didn't read the static web assets manifest, so `blazor.web.js` returned 500 and the panel never connected. The host was changed to call `UseStaticWebAssets()` | Invalid (host) |
| Site Edge check, run 1 | All pass | 38 of 40. Both failures were the client's phone overflow check, which counted the conversation's `.pane-head`. On phones that's screen-reader only: 1 px wide, absolute, clipped (`inset(50%)`); measured 1 against 102. The check now leaves out 1 px elements | Fail (check) |
| Site Edge check, run 2, on a new throwaway schema ([results](2026-12-03-f02-chat-header-site/results.json)) | All pass | 40 of 40, no script errors on either page; listed below | Pass |
| Screenshots viewed (run 2) | As the prototype | Desktop 1440 light, the menu open: Andrea Villanueva, View profile, More; "Report conversation" and "Block Andrea" in red. Phone 390 light: Back, "Andrea Villanueva" in full, More, theme; the menu has View profile, Report conversation and Block Andrea. Phone 320 while blocked: "Andrea Villanu…", the menu with Unblock Andrea, "Blocked. They can't message you." above the note with Unblock. The accountant in dark, at 390 and 1440: the menu has Report conversation and Block Olive; after the report, the thanks line above the message box | Observed |

**Site Edge check, run 2:**
- **Signing in:** both sides through the test sign-in, landing on the conversation.
- **Desktop, the client:**
  - the header is the name, View profile and More, with More at the right edge;
  - nothing is above the messages, and the app bar is hidden;
  - More is 44 × 44 px with its spoken name;
  - the menu holds Report conversation and Block Andrea in another colour, inside the window;
  - Escape closes it with focus kept on More, and a press elsewhere closes it;
  - Block asks "Block Andrea?" with focus on Cancel and the menu closed; Escape closes the dialog, blocks nothing, and returns focus to More;
  - confirming shows the note with Unblock and "Blocked. They can't message you.", with focus on More;
  - the accountant sees "You can't send messages in this conversation." live;
  - the menu then offers Unblock Andrea, and Unblock from it brings both composers back, with "Unblocked.".
- **Phones, the client, at 390 and 320 px:**
  - the app bar is Back, the name, More and the theme icon, with no overflow;
  - the name shows in full at 390 px and keeps more than 100 px at 320 px;
  - the header's own menu is hidden;
  - the app bar's menu holds View profile, Report conversation and Block Andrea, each at least 44 px tall and inside the screen;
  - Escape closes it.
- **The app bar's Block (static page, through the panel's script):**
  - it opens the panel's dialog with focus on Cancel; Cancel returns focus to the app bar's More;
  - confirming blocks, the menu switches to Unblock Andrea, and the accountant is blocked live;
  - Unblock from it restores both sides, and the menu offers Block again.
- **The accountant, dark:**
  - at 390 px the app bar is Back, "Olive Reyes", More and the theme icon, and the menu holds Report conversation and Block Olive;
  - on desktop the header is the name and More;
  - Report conversation opens the report page; after sending, they're back in the chat with "Thanks. Your report was sent to the Tax Buddy team." above the message box.

## Restoration and limits

- **Database:** each host run used the tests' throwaway schema, which the fixture drops when its test ends. All three host runs ended with the test passing. After run 1 and run 2 the schema held one report and no block. Nothing was written to the development data.
- **Removed:**
  - the temporary host (`tests/TaxBuddy.Web.Tests/ZzTempBrowserHost.cs`), with the test project rebuilt;
  - the scratch scripts, Edge profiles, screenshots and Windows temp copies (`tb-site`, `tb-check`).
- **Kept:** run 2's `results.json`.
- **Not exercised:**
  - real phones and other browsers;
  - screen readers (the announcements and spoken names were read from the page, not heard);
  - keyboard-only use beyond Escape and the focus moves above;
  - contrast calculations for the muted icon colour (an existing token);
  - a block from the other side while the menu is open;
  - pages without script;
  - the owner's walkthrough.
- **Acceptance decision:** pending: the owner's review of the built menu.
