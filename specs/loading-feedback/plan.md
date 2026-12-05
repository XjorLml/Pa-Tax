# Loading and busy feedback implementation plan

[Spec](spec.md) owns the scenarios; [tasks](tasks.md) tracks the work. Status: **built 2026-12-04**, apart from the browser checks the [spec's as-built list](spec.md#as-built-2026-12-04) names. The plan below is as written before building, with D36 added once decided.

The design source is the prototype as drawn on 2026-12-04 (`prototypes/index.html`: "Waits", `moveTo`, `dirMove`, `connectChat`, `busyLabel`, `refreshWrap`, and the styles after `.spin.lg`), with the Response time control at Slow to see each state. Port its markup, class names and words; don't invent new looks ([CLAUDE.md](../../CLAUDE.md)).

## Affected modules and contracts

| Module / source path | Planned change | Scenarios |
|---|---|---|
| `src/TaxBuddy.Web/Styles/app.css` | Port from the prototype: `.spin`, `.spin.lg`, `.label-stack`, `.pagebar`, `.refreshbar`, `.refreshing-wrap`, `.refreshing` and the `slide` keyframes. The bar's colours are `--primary-soft` and `--primary` (the site's name for the prototype's `--link`). The existing reduced-motion rule stops the animation; the bar stays visible | LF01, LF02, LF05, LF06, LF08 |
| `Components/Layout/MainLayout.razor` (or wherever the site bar is drawn) | One hidden page-move bar at the top of the window: `<div class="pagebar-wrap" data-permanent hidden><div class="pagebar" role="status"><span class="sr-only">Loading the page…</span></div></div>`. `data-permanent` keeps enhanced navigation from patching it away | LF01 |
| `wwwroot/TaxBuddy.Web.lib.module.js` | In `afterWebStarted`: note the link that was clicked (a capture-phase click listener), then on `enhancednavigationstart` start a 300 ms timer that shows the bar; on `enhancednavigationend` hide it once it has had 400 ms. When the link stays on the directory (`/` to `/`), also dim `[data-dir-results]` (`refreshing`, `aria-busy`). A bar that never gets its end hides itself after 12 s (J1). The script holds no other state | LF01–LF03, LF09 |
| `Components/Shared/BusyLabel.razor` (new) | The prototype's `busyLabel`: both labels in one `.label-stack` cell, the hidden one `aria-hidden="true"`, the busy one with the 16 px spinner | LF05 |
| `Components/Shared/WaitIndicator.cs` (new, C#) | The interactive panel's one timing helper (DESIGN DelayedReveal): `Start()` shows after 300 ms, `StopAsync()` keeps a shown indicator to 400 ms; it calls back on the component's dispatcher (`InvokeAsync`). It takes a `TimeProvider`, so tests control time | LF06 |
| `Components/Chat/ChatPanes.razor` | (1) Draw Try again, Retry, Block and Unblock disabled until `RendererInfo.IsInteractive`. (2) A `_busy` field checked and set before the first `await` in `SetBlockAsync` and `RetryAsync`; Block and Unblock show `BusyLabel` ("Blocking…", "Unblocking…"), and the block dialog's Cancel is disabled meanwhile. (3) The reload after a live update runs under a `WaitIndicator`: the list stays, wrapped in `.refreshing-wrap` with the bar, named "Refreshing your chats…" | LF04, LF05, LF06 |
| `Components/Chat/ChatPanes.razor.js` | The composer listens for `components-reconnect-state-changed` on `#components-reconnect-modal` and disables Send while the notice shows; the text stays (it already does) | LF07 |
| `Components/Layout/ReconnectModal.razor` | No change: the notice keeps its wifi-off icon (D34) | — |
| Tests | `WaitIndicatorTests` (300 ms, 400 ms, a stop before 300 ms shows nothing) in TaxBuddy.Tests; a bUnit or Web.Tests check that the prerendered panel draws its buttons disabled and the layout carries the bar; the rest is TP28 in browsers | LF03–LF06 |
| DESIGN, SDD, DEVELOPMENT, TEST-PLAN, STATUS | As built: DESIGN's loading section and the Connection and chat rows; the SDD's chat panel notes (as built in F07); TP28's steps for the bar; STATUS and evidence | — |

## Dependencies and approach

1. **Styles first.** Port the prototype's styles to `app.css`; nothing uses them until step 2. No new package: Tailwind and the existing page script are enough.
2. **The page-move bar (D33).** The layout carries one hidden bar; the page script shows it. The navigation events carry no address, so the script keeps the `href` of the last link clicked (cleared on `enhancednavigationend`). Form posts aren't enhanced on this site, and search is a full page load, so the bar shows only for links. Without script there is no enhanced navigation and no bar.
3. **The chat panel.** Disabled-until-connected first (smallest, and it fixes lost presses), then the busy Block and Unblock with the second-press guard, then the refresh dimming with `WaitIndicator`.
4. **The composer during a reconnect (F4).** A few lines in the composer script.
5. **Verification and records.**

The prerendered panel already carries its data across with `[PersistentState]` and reads it once; this plan doesn't change that. D36 (busy buttons on static forms, decided 2026-12-04) is a further step in the same page script: mark the pressed submit button busy just after the form is sent (not before, so its name and value still post), and clear it on `pageshow` so a page restored by Back isn't left busy. The four buttons carry `data-busy` and a `BusyLabel`.

**No migration.** No data, schema or address changes.

## Verification

1. Unit tests: `WaitIndicator` with a fake `TimeProvider`: shown after 300 ms, held to 400 ms, a stop at 250 ms shows nothing, a second start cancels the first.
2. Web.Tests: the layout's bar markup (`data-permanent`, `role="status"`, hidden); the chat page's prerendered HTML draws Try again, Retry, Block and Unblock with `disabled`.
3. Component test where useful (bUnit): Block's busy label and Cancel disabled while the service call is held; a second click while busy calls the service once.
4. Browser, TP28 in Edge and Chrome at least, with DevTools Slow 4G and the cache off: LF01–LF09, the frame test on each release 1 page and move, reduced motion, and a screen reader for the names.
5. Run the full test suite in Release (`dotnet test TaxBuddy.slnx -c Release -m:1`) and the documentation checker; record the evidence.

## Risks and tradeoffs

| Risk / decision | Impact | Mitigation / owner |
|---|---|---|
| The navigation events carry no address | The script can't tell a sort or page move from another page from the event alone | Note the clicked link's `href`; if none was noted (Back, Forward), show the bar without dimming |
| `enhancednavigationend` doesn't come (a failed fetch falls back to a full load) | A bar left on screen | The full load replaces the page anyway; a 12 s timeout hides the bar (J1) |
| Disabled buttons on the first paint of a chat page | For about a second, buttons look unavailable | That is the standard's rule (a press then would be lost); the panel usually connects quickly. TP28 checks it on Slow 4G |
| The bar, the dimming and busy labels are new script on static pages | More to keep working | They change only presentation; every link and form works without them (LF09) |
| D36, decided 2026-12-04 | Four static forms' buttons need the page script for their busy look | Built; without script the browser's indicator remains, and the server still makes repeats harmless (D31) |

Documentation updates: DESIGN (as built, deviations), SDD (chat panel and page script as built), DEVELOPMENT (if a rule proves wrong), TEST-PLAN (TP28 steps), STATUS, evidence.
