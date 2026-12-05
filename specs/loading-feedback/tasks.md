# Loading and busy feedback tasks

Scope and scenarios: [spec](spec.md). Sequence and dependencies: [plan](plan.md). Nothing below is done unless it links evidence.

## Definition

- [x] Governing rules linked: DESIGN's loading standard (Proposed), PRD D29–D34 (decided 2026-11-25), R10, BR18; the user's instruction of 2026-12-04; baseline and exclusions recorded in the [spec](spec.md).
- [x] The pending states drawn in the prototype first, as CLAUDE.md requires: the page-move bar, dimmed directory results, a skeleton that waits 300 ms, the chat panel connecting, "Blocking…" and "Unblocking…", the chat list refreshing, and the Response time control ([F02 BD19](../brand-design-refresh/spec.md#loading-states-in-the-prototype-2026-12-04-bd19), [evidence](../../docs/delivery/evidence/2026-12-04-prototype-loading-states.md)).
- [x] Owner: decide [D36](../../docs/PRD.md#open-decisions), busy buttons on static forms: (b), the page script, decided 2026-12-04 ("go with b").
- [ ] Owner: review the prototype's states (Response time: Slow) and the built site.

## Implementation

All on 2026-12-04 ([evidence](../../docs/delivery/evidence/2026-12-04-f18-loading-site.md)):
- [x] The prototype's loading styles in `app.css` (`.spin`, `.label-stack`, `.pagebar`, `.refreshbar`, `.refreshing`, a disabled look for `.btn`, `.linkbtn` and menu items).
- [x] The page-move bar: hidden `data-pagebar` in the layout (`data-permanent`), shown by the page script on Blazor's navigation events after 300 ms, kept 400 ms, hidden after 12 s at most; the directory's `data-dir-results` dimmed on a sort or page move (LF01–LF03, LF09).
- [x] Chat panel: Try again, Retry, Block and Unblock disabled until the panel is interactive; the phone menu's Block and Unblock enabled by the panel's script (LF04).
- [x] Chat panel: `BusyLabel`, a `busy` guard before the first `await`, "Blocking…" and "Unblocking…", Cancel and Escape waiting while blocking (LF05).
- [x] `WaitIndicator` (300 ms, 400 ms, `TimeProvider`) and the chat list's refresh dimming, with reloads serialized (LF06).
- [x] Send, Retry, Block and Unblock disabled while the connection notice shows (`data-needs-connection`, `data-offline`) (LF07).
- [x] D36: Save profile, Delete my account, Upload document and Continue with Google marked `data-busy` with a `BusyLabel`; the page script makes the pressed one busy after its form is sent and clears it on `pageshow` (LF10).
- [x] As built: DESIGN, SDD (as built in F18), PRD D33 and D36, this spec.

## Automated and build verification

- [x] `WaitIndicatorTests` (4) and `LoadingFeedbackTests` (5) pass; 4 existing assertions updated for the busy labels; the Release build has 0 warnings ([evidence](../../docs/delivery/evidence/2026-12-04-f18-loading-site.md)).
- [x] `dotnet test TaxBuddy.slnx -c Release -m:1` and the documentation checker; results in the evidence.

## Browser verification

- [x] A site check in headless Edge against a temporary host: 28 of 28, LF01–LF05, LF07 (through the notice's event) and LF10 ([evidence](../../docs/delivery/evidence/2026-12-04-f18-loading-site.md)).
- [ ] TP28 in full in Edge and Chrome with Slow 4G: the frame test on each release 1 page and move, LF06 with a real slow reload, LF07 with a real dropped connection, LF09 with script off, and Back restoring a busy page.
- [ ] Reduced motion and a screen reader (LF08); phones.
- [ ] Restore network throttling and settings; record any change.

## Acceptance

- [ ] STATUS gate G19 updated with the evidence; acceptance recorded by the owner.

Not applicable: the blocking dialog and static-page skeletons are excluded (spec).
