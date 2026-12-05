# Chat name links and chat-only clients' details (F02 BD17, F17 CD09) execution evidence

## Identity and attribution

- **Date and time:** 2026-12-03, Asia/Manila (UTC+8). The site's Edge runs finished at about 19:43 (run 1) and 19:45 (run 2).
- **Observer:** agent-observed (Claude Code).
- **What the user asked and chose:**
  - "how about the view profile? can i just add it inside the the more button? or a header name text click to navigate to the user profile? also would you suggest that accountant can see their clients profile?"
  - To the agent's suggestions they answered "1. Yes" (the name as a link, View profile in the menu, no desktop button) and "2. client only been chatted".
  - The agent then pointed out that clients had been promised otherwise, on Account, in the Privacy Policy and in BR14, and recommended services only. The user chose "Also chat-only clients" ([PRD D35](../../PRD.md#open-decisions)).
  - **The agent's addition:** a block, from either side, stops the sharing that comes from a conversation. The owner hasn't been asked about it.
- **Requirements and scenarios:**
  - [F02 BD17](../../../specs/brand-design-refresh/spec.md#chat-header-report-and-block-in-a-more-menu-2026-12-03-bd17) (the name link, View profile in the menu);
  - [F17 CD09](../../../specs/client-details/spec.md#acceptance-scenarios), with PRD R25 and BR14;
  - the Privacy Policy, version `2026-12-03` (R16, F11 LP14).
- **Source revision:** HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`, with this work and the earlier, uncommitted chat header work.
- **Artifact (SHA-256, first 12 characters), as checked:**

  | File | Hash |
  |---|---|
  | `src/TaxBuddy.Web/Data/ClientDetailsSharing.cs` (new) | `c0813d61b38a` |
  | `src/TaxBuddy.Web/Data/WorkStore.cs` | `a78ffe9295a6` |
  | `src/TaxBuddy.Web/Data/ChatStore.cs` | `4a696e09e696` |
  | `src/TaxBuddy.Web/Application/Chat/ChatModels.cs` | `6956ee003b1f` |
  | `src/TaxBuddy.Web/Application/Chat/ChatService.cs` | `046a66393251` |
  | `src/TaxBuddy.Web/Account/ClientDetailsService.cs` | `4d8af16e4b44` |
  | `src/TaxBuddy.Web/Components/Chat/ThreadMenu.razor` | `f00679ffda16` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor` | `a92ff1231fce` |
  | `src/TaxBuddy.Web/Components/Chat/ChatPanes.razor.js` | `17bb3275560c` |
  | `src/TaxBuddy.Web/Components/Chat/ChatDisplay.cs` | `c13e85649746` |
  | `src/TaxBuddy.Web/Components/Shared/PhoneBar.razor` | `1f88f6c35046` |
  | `src/TaxBuddy.Web/Components/Pages/ChatThreadPage.razor` | `7400071bd5bb` |
  | `src/TaxBuddy.Web/Components/Pages/NewChatPage.razor` | `6c67f6fc672d` |
  | `src/TaxBuddy.Web/Components/Pages/ClientServicesPage.razor` | `12e2d57b6a71` |
  | `src/TaxBuddy.Web/Components/Pages/AccountPage.razor` | `2bd6f9c3aa35` |
  | `src/TaxBuddy.Web/Components/Pages/PrivacyPage.razor` | `c3f5eed93c4d` |
  | `src/TaxBuddy.Web/Domain/AccountRole.cs` (`LegalText`) | `263adc8494c9` |
  | `src/TaxBuddy.Web/Styles/app.css` | `2d5a56f7bb39` |
  | `docs/legal/privacy-policy.md` | `5cca29c820bb` |
  | `docs/legal/terms-of-use.md` (version line only) | `bfc3f67b4c15` |
  | `tests/TaxBuddy.Web.Tests/ClientDetailsTests.cs` | `cbcabbf662dd` |
  | `tests/TaxBuddy.Web.Tests/ReportPageTests.cs` | `dcb8e17a4e1c` |
  | `tests/TaxBuddy.Web.Tests/ChatPageTests.cs` | `87650f9eb754` |
  | `tests/TaxBuddy.Web.Tests/AccountDeletionTests.cs` | `b7ea7457c95b` |
  | `prototypes/index.html` | `cd0cc1814550` |
  | `prototypes/service-workspace.js` | `6520eade03e6` |
  | `prototypes/taxbuddy.css` | `a4b55f0509be` |
  | `prototypes/options.html` | `9c3a7a302196` |
  | `tools/check_prototype.mjs` | `9a1caaf59e01` |
  | [`results.json`](2026-12-03-f17-chat-only-client/results.json) (site Edge run 2) | `71cf6c4e0542` |
- **Environment:**
  - WSL2 with .NET SDK 11.0.100 and Tailwind 4.3.3;
  - Windows Node 22.12.0 and headless Edge 158.0.4370.45;
  - the Supabase development database: the tests' throwaway schemas only.
- **Fixtures:**
  - synthetic accounts with `example.test` emails: the accountants "Andrea Villanueva" and "Jose Cruz", and the client "Olive Reyes", with invented phone, city and business details;
  - one conversation with two invented messages, and no services.

## What changed

- **Who sees a client's details:**
  - `ClientDetailsSharing` holds the one rule: a service, or a conversation that neither side has blocked. Through a conversation, the client's account must still exist.
  - `WorkStore` opens `/clients/{id}` by it. `ChatStore` and `ChatService` put `PeerClientId` on the accountant's thread. `ClientDetailsService` names the accountants on Account by it.
- **The client page for a chat-only client:** "About {first}", Open chat, and "No services with {first} yet. When {first} requests a service, it shows here.", spaced like the services list. There's no "Add a service" form.
- **The chat header:**
  - the name, with a chevron, links to the other person's page (`ChatDisplay.PeerPath`), in the panel's header and in `PhoneBar` (`TitleHref`, `TitleTip`);
  - the More menu's first item, on both sizes, is "View profile" (a client) or "View client details" (an accountant);
  - the desktop View profile button and the phone's View profile icon are gone, in a thread and a new chat;
  - the panel's script removes or restores the static app bar's client link as a block or Unblock changes access.
- **Wording:**
  - Account's sharing note with no names: "Shared with the accountants you message or request a service from. Never shown publicly."
  - Privacy Policy: the purpose row and the "who sees" line;
  - `LegalText` 2026-12-03 ("3 December 2026"), with both documents' version lines.
- **Prototype:**
  - the name link (`titleHTML`, `.title-link`) and the menu's first item;
  - a chat-only client, Paolo Tan (`c5`, with Andrea's reply, so the archived dashboard's counts stay the same);
  - `W.sharedWith` and `W.canSeeClient` open his page, and the sharing note uses them;
  - the options page's Current text.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings, 0 errors | 0 and 0, again after the last style change and after the temporary host was removed | Pass |
| `dotnet test` on `ClientDetailsTests`, `ReportPageTests`, `ChatPageTests`, `AccountDeletionTests`, `ClientServicesTests`, `TermsAgreementTests` and `SignInTests` | All pass | 68 passed | Pass |
| `dotnet test TaxBuddy.slnx -c Release --no-build -m:1` | All pass | TaxBuddy.Tests 224 passed (including LP14, the version check); TaxBuddy.Web.Tests 209 passed (one new); 0 failed, 0 skipped | Pass |
| `ClientDetailsTests` and `ClientServicesTests` again, after the last style change (a class on the no-services line) | All pass | 27 passed. The full run above came before that change | Pass |
| `node tools/check_prototype.mjs <msedge.exe>`, first run | All pass | `Check failed: Dashboard A: Andrea's listing line and four things that need her`. The new chat with Paolo ended on his message, so the archived dashboard counted one more chat waiting for a reply. The header checks before it passed | Fail (fixture) |
| The same, after Andrea's reply was added to Paolo's chat | All pass | `PASS: 292 prototype checks; Edg/158.0.4370.45` (286 before, 6 new), exit 0 | Pass |
| `node --check` on `options.html`'s script after its text change | No errors | None. The options page's click check was not run again this round | Pass |
| Site Edge check, run 1: a temporary, uncommitted HTTPS test host (the tests' factory with Kestrel, static web assets and the test sign-in), two Edge sessions | All pass | 28 of 28, no script errors. The screenshots showed "No services with Olive yet" tight under Open chat; it was given the services list's spacing | Pass, then a style change |
| Site Edge check, run 2, after the style change, on a new throwaway schema ([results](2026-12-03-f17-chat-only-client/results.json)) | All pass | 28 of 28, no script errors; listed below | Pass |
| Screenshots viewed | As the prototype | Client, desktop: "Andrea Villanueva ›" and More; the menu has View profile, Report conversation and Block Andrea. Client, 320 px: "Andrea Villa… ›", More, theme, with the same menu. Accountant, the client page: About Olive (phone, city, business), Open chat, the no-services line. Accountant, 390 px while blocked: "Olive Reyes" as plain text, More, theme, and the blocked note. The phone screenshot meant to show the client page from the menu caught the chat; the check had confirmed the address, so it was probably taken before the new page was painted | Observed |

**Site Edge check, run 2:**
- **The client, desktop:**
  - the header is the name as a link to the profile, with a chevron and the tooltip "View profile", then More, with no button;
  - the menu is View profile, Report conversation, Block Andrea;
  - View profile and the name each open the profile.
- **The client, phones at 390 and 320 px:**
  - the app bar is Back, the name as a link, More and the theme icon, with no View profile icon and no overflow;
  - the name fits in full at 390 px and keeps more than 100 px at 320 px;
  - the menu is View profile, Report conversation, Block Andrea, and the name opens the profile.
- **The client, Account:** "Shared with the accountants you contact: Andrea Villanueva." Olive has only messaged Andrea.
- **The client, a new chat (Jose Cruz):** the name links to the profile on desktop and phone, with no button or icon.
- **The accountant, desktop:**
  - the name links to `/clients/{id}` ("View client details"), and the menu is View client details, Report conversation, Block Olive;
  - the client page shows About Olive with her phone and business, no services yet, Open chat, and no "Add a service".
  - **After Block:** the name is plain text, the menu has no client page, the page answers 404, and Olive's Account no longer names Andrea.
  - **After Unblock:** the link is back.
- **The accountant, phone at 390 px (the static app bar):**
  - the name and the menu link to the client page;
  - Block from the app bar's menu removes the name's link and hides the menu item; Unblock restores both, and the composer comes back;
  - in dark, View client details opens the page with no overflow.

## Restoration and limits

- **Database:** each host run used the tests' throwaway schema, which the fixture dropped when its test ended; both host runs ended with the test passing. After each run the schema held one unblocked conversation and no services.
- **Removed:**
  - the temporary host (`tests/TaxBuddy.Web.Tests/ZzTempBrowserHost.cs`), with the solution rebuilt;
  - the scratch script, Edge profiles, screenshots and Windows temp copies.
- **Kept:** run 2's `results.json`.
- **Not exercised:**
  - asking an existing client to agree again in a browser (covered by the F11 web tests with the new version);
  - a deleted client's page through a chat in a browser (covered by a web test assertion);
  - a page first loaded while blocked, which gets the phone's name link only on its next load (desktop updates at once);
  - real phones, screen readers, other browsers;
  - the options page's click check (text change only);
  - the owner reading the new Privacy Policy wording, and a lawyer's review (G13).
- **Acceptance decision:** pending. The owner reviews the built behaviour and the Privacy Policy wording; the block rule is the agent's addition, for the owner to confirm.
