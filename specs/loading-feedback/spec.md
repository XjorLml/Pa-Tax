# F18: Loading and busy feedback

Governing rules: the [loading and busy-feedback standard](../../docs/DESIGN.md#loading-and-busy-feedback) in DESIGN (Proposed), with its choices [PRD D29–D34](../../docs/PRD.md#open-decisions) decided on 2026-11-25; [R10](../../docs/PRD.md#requirements) for the connection; [BR18](../../docs/PRD.md#business-rules) for kept input. Implementation rules: [DEVELOPMENT](../../docs/DEVELOPMENT.md#loading-and-busy-feedback). Procedure: TP28 in [TEST-PLAN](../../docs/delivery/TEST-PLAN.md#scenario-mapping). Approach: [plan](plan.md). Tracking: [tasks](tasks.md).

## Intent and scope

On a slow connection the site gives no sign that a move between pages has started. In the chat panel, buttons can be pressed before the panel is connected, and the press does nothing. Block and Unblock show nothing while they run. People should always see that the site is working, never a flash for a quick answer, and never a press that is silently lost.

**Existing behavior (source, 2026-12-04):**
- The static pages send complete pages. A first visit, reload, search or form post shows the browser's own indicator; a link inside the site (enhanced navigation) keeps the old page with no indicator ([F01 P1](../browse-accountants/tasks.md#polish-follow-ups)).
- Every page has its failure line with Try again, and the connection notice keeps typed text (R10).
- The chat panel is the one interactive component. It prerenders once with `[PersistentState]`; its Send is disabled until the composer script runs and while a message sends, and a message shows "Sending…", "Checking whether it was sent…" or "Not sent" with Retry.
- Try again, Retry, Block and Unblock in the panel are live from the first paint, before the connection exists, and Block and Unblock have no busy state or second-press guard.
- `app.css` has none of the prototype's spinner, skeleton or busy styles; only the reduced-motion rule.
- Every static form answers a repeated post with its usual result (D31, [evidence](../../docs/delivery/evidence/2026-12-03-d31-repeated-posts.md)).

**Proposed behavior,** at the user's instruction of 2026-12-04 ("draw the pending states in the prototype first then start creating a plan to implement these things"), following the prototype as drawn that day ([F02 BD19](../brand-design-refresh/spec.md#loading-states-in-the-prototype-2026-12-04-bd19)): the scenarios below.

**Exclusions:**
- **Skeletons on the static pages:** no page streams (D32), so a page has nothing to draw while it loads. The prototype's directory skeleton stays a prototype-only stand-in for the page load (recorded deviation).
- **The blocking dialog:** no screen in scope waits in a way that blocks the page; uploads post as forms and show the browser's progress.
- **The accountant dashboard's loading line:** the dashboard is an archived proposal.
- **Busy buttons on the other static forms:** the prototype draws a busy state only for the four in LF10, so the others keep the browser's indicator (D34).

Busy buttons on static forms were an exclusion until the user decided [PRD D36](../../docs/PRD.md#open-decisions) on 2026-12-04 ("go with b"); they are LF10.

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| LF01 / D33, D29 | A slow connection; a link inside the site is followed | The old page and its address stay. After 300 ms a thin bar runs along the top of the window, named "Loading the page…" for screen readers, and stays at least 400 ms. The new page replaces the old one; the site bar, footer and title band don't move | Browser, TP28 frame test |
| LF02 / D33, E2 | A slow connection; a sort or page link on the directory | The bar as LF01, and the old results dimmed (about 0.3), not pressable, `aria-busy`. The new results arrive in place; a page link moves focus to the first new card | Browser |
| LF03 / D29 | An answer within 300 ms | No bar, dimming or busy indicator other than a busy button ever appears | Browser |
| LF04 / F2, before interactive | A chat page on a slow connection, before the panel has connected | Send, Try again, Retry, Block and Unblock are disabled, then enabled once connected; no press is silently lost | Browser; component test where the render mode can be faked |
| LF05 / F3, D34, D31 | Block is confirmed, or Unblock pressed, and the answer is slow | The button shows the 16 px spinner and "Blocking…" or "Unblocking…" at once, keeps its width, is disabled with `aria-busy`; the dialog's Cancel is disabled too. A second press does nothing. Then "Blocked…" or "Unblocked." as now | Browser; component test |
| LF06 / E1 | A live update arrives while the chat list is open, and the reload takes over 300 ms | The list stays, dimmed under a thin bar named "Refreshing your chats…", then the new list replaces it in place; a quick reload shows nothing | Browser |
| LF07 / F4, R10 | The connection notice shows on a chat page | Send, Retry, Block and Unblock are disabled; typed text stays; they come back when reconnected | Browser, TP03 |
| LF08 / H2, H3 | Reduced motion on; a screen reader | The bar and spinner stand still and stay visible; the bar's and button's names are read; the end of a wait the user started is announced ("Blocked. They can't message you.") | Browser, TP06 |
| LF09 / J1 | Script off, or the page script fails | Links and forms work as full page loads; no bar or dimming is left on screen (a bar that never ends hides itself after 12 s) | Browser |
| LF10 / D36, D34, F2 | A slow answer to Save on the profile editor, Delete my account, Upload document or Continue with Google | Just after the form is sent the button shows the spinner and "Saving…", "Deleting…", "Uploading…" or "Redirecting to Google…", keeps its width, and is disabled with `aria-busy`; a second press sends nothing more. A page restored by Back is not left busy. Without script, only the browser's indicator | Web tests (markup), browser |

## State, dependencies, and unresolved decisions

- **Decided:** D29 (300 ms and 400 ms, working values), D30 (skeletons pulse, prototype only for now), D31 (repeats on static forms are harmless on the server), D32 (no streaming), D33 (the page-move bar), D34 (the prototype's sizes, words and connection notice), D36 (busy buttons on static forms, by the page script; 2026-12-04).
- **Platform:** .NET 11's `blazor.web.js` sends `enhancednavigationstart` and `enhancednavigationend` with no address in the event (checked 2026-11-25, [REFERENCES](../../docs/REFERENCES.md#implementation-and-hosting)), so the page script notes which link started the move. `RendererInfo.IsInteractive` tells the panel when it is connected; `components-reconnect-state-changed` tells the composer script when the connection drops.
- **No data or schema change.**

## As built (2026-12-04)

At the user's instruction "go with b then start implementing F18". Contract: [SDD, as built in F18](../../docs/SDD.md#as-built-in-f18-2026-12-04); presentation: [DESIGN](../../docs/DESIGN.md#loading-and-busy-feedback); [evidence](../../docs/delivery/evidence/2026-12-04-f18-loading-site.md).

- **LF01–LF05, LF07 and LF10** are built and passed a site check in headless Edge (28 of 28), with web tests for the markup and unit tests for the timing.
- **Deviation from the prototype (LF01):** Blazor puts the new address in the browser bar when a link is pressed, before the page arrives. The old page and its content stay; only the address moves early.
- **Not yet checked in a browser:**
  - LF06: the chat list's refresh needs a live update that takes over 300 ms to reload; its timing is unit-tested (`WaitIndicatorTests`);
  - LF07 with a real dropped connection: the check sent the notice's own state event, because offline emulation doesn't close an open WebSocket;
  - LF08: reduced motion and screen readers;
  - LF09: script switched off;
  - Back restoring a busy page (LF10);
  - phones, and any browser but Edge.

## Evidence limits

The prototype's states were checked on 2026-12-04 ([evidence](../../docs/delivery/evidence/2026-12-04-prototype-loading-states.md)), and the site's in the evidence above. TP28 hasn't been run in full, and nothing is accepted. Track the rest in [tasks](tasks.md) and [STATUS](../../docs/delivery/STATUS.md).
