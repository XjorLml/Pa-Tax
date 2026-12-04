# Prototype loading and busy states execution evidence

## Identity and attribution

- **Date and time:** 2026-12-04, about 12:30–13:45 Asia/Manila (+08). The final checker run's `observedAt` is 2026-12-04T05:35:47Z.
- **Observer:** agent-observed (Claude Code), at the user's instruction: "draw the pending states in the prototype first then start creating a plan to implement these things".
- **Scope:** [F02 BD19](../../../specs/brand-design-refresh/spec.md#loading-states-in-the-prototype-2026-12-04-bd19); the [loading standard](../../DESIGN.md#loading-and-busy-feedback); PRD D29, D33, D34. The site's plan, [F18](../../../specs/loading-feedback/spec.md), is documentation only and is not checked here.
- **Source:** HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`, with other sessions' uncommitted prototype, docs and source changes in the tree, and these changes on top, uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `3a0fb2681c8f` |
  | `prototypes/taxbuddy.css` | `a4b55f0509be` (not changed by this work) |
  | `prototypes/README.md` | `89174f6da5f0` |
  | `tools/check_prototype.mjs` | `b9cea23aadfa` |
  | [`results.json`](2026-12-04-prototype-loading-states/results.json) (final run) | `281494c1d8bc` |
- **Environment:**
  - Windows Node 22.12.0 and headless Edge 158.0.4370.45, run on a copy of `prototypes/` and `tools/` in the Windows temp folder, as the earlier records did;
  - Node 24.16.0 in WSL2 for the syntax checks.
- **Fixtures:** the prototype's synthetic personas and data only.

## What changed

- **Controls:** a Response time control (`speed=quick|slow`). Usual keeps the earlier timings, so page moves stay instant.
- **Timing helpers:** `startWait`, `stopWait` and `endWait` show an indicator after 300 ms and keep a shown one for at least 400 ms (D29).
- **Page moves (D33):** `moveTo` and `dirMove` keep the old page and address under a page-move bar. On the directory, sort and page moves also dim the results.
- **Directory skeleton:** hidden for its first 300 ms (`data-hidden`).
- **Chat:**
  - `connectChat`: chat buttons are disabled while the panel connects, on a page move or a direct load;
  - Block shows "Blocking…" (Cancel disabled), and Unblock "Unblocking…", with `busyLabel` keeping the width;
  - the chat list dims under a refresh bar after a simulated incoming message (`refreshWrap`).
- **Styles** after `.spin.lg`.
- **Notes and README:** "try" shortcuts in the notes for the directory, a chat and Chats; the README's controls, address settings and a "Loading and busy states" section.
- **Checker:** 12 new checks and 3 screenshots in `tools/check_prototype.mjs`.

## Execution

| Procedure / command | Expected result | Actual observation | Outcome |
|---|---|---|---|
| Inline script extracted, then `node --check`; `node --check prototypes/service-workspace.js`; `node --check tools/check_prototype.mjs` | No syntax errors | "syntax OK" for each | Pass |
| `node.exe tools/check_prototype.mjs <msedge.exe>`, run 1 | All pass | "Check failed: Slow: while the chat panel connects, Send and Block are disabled". The checks before it passed, including the new directory and Quick checks. Cause: a chat page opened directly was drawn without `onRoute`, so the connecting moment never started | Fail (prototype) |
| Fixed: the start-up path calls `connectChat` for a chat page. Run 2 | All pass | "PASS: 314 prototype checks; Edg/158.0.4370.45" (302 before this work, 12 new) | Pass |
| Run 3, with 3 screenshots added to the checker | All pass | "PASS: 314 prototype checks"; [`results.json`](2026-12-04-prototype-loading-states/results.json), 314 of 314 | Pass |
| Screenshots viewed: the directory during a Slow sort, the block dialog while blocking, Chats while refreshing | The states as designed | The directory's meta row and results are dimmed. The dialog shows the spinner and "Blocking…", with Cancel and Block faded as disabled. The chat list is dimmed with the bar's stripe at its top | Pass |
| A probe run on the temp copy only (the repository's checker unchanged): the page-move bar's box and a 2× crop of the top edge, 450 ms and 950 ms after a Slow sort | The bar is visible at the top of the page | The box is 3 px high and 1,118 px wide at the top of the page, under the browser bar. The track is `rgb(229, 238, 228)` and the stripe `rgb(36, 92, 70)`. At 450 ms only 58 px of the stripe had entered from the left, which is why the full screenshot barely shows it; at 950 ms the crop shows 397 px of stripe | Pass |

The new checks, all passing in run 3:
- **Slow, directory:**
  - the skeleton shows once its 300 ms are up;
  - a sort shows nothing in its first 300 ms;
  - then the page-move bar runs and the old results dim, with the address unchanged;
  - the sorted results arrive in place, no longer dimmed;
  - a link keeps the old page and its address under the bar;
  - the page after a page move has no horizontal overflow and local assets only (2 checks).
- **Quick:** answers under 300 ms show no bar, dimming or skeleton, watched by a `MutationObserver`.
- **Slow, chat:**
  - while the panel connects, Send and Block are disabled;
  - Block shows "Blocking…" at once, keeps its width within 1 px, and both buttons are disabled;
  - Unblock shows "Unblocking…" at once and is disabled;
  - an incoming message dims the chat list under a refresh bar while it reloads.

## Restoration and limits

- **Clean-up:** the temp copy `%TEMP%\taxbuddy-proto-check`, with the copied files, the artifacts and the probe's edited checker, was deleted after the runs; `results.json` was kept here first. The checker removed its isolated browser profile itself. No repository file or browser setting was changed outside the listed sources.
- **Not exercised:**
  - the phone frame and the dark theme for the new states, beyond the general checks that run on them;
  - reduced motion;
  - screen readers;
  - real phones;
  - other browsers;
  - the site: nothing in F18 is built.
- **Historical evidence reused:** none.
- **Acceptance:** pending; the owner hasn't reviewed the states.
