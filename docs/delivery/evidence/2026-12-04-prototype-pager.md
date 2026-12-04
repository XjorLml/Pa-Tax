# Prototype: numbered directory pages (F02 BD18) execution evidence

**Superseded in part, the same day:**
- **The layout:** before building it on the site, the agent found that the centred row described here still moves Previous and Next when a page shows more or fewer numbers. Of 8 pages, page 1 shows `1 2 … 8` and page 2 `1 2 3 … 8`. The 2-page check hadn't caught it. Previous and Next now sit at the row's edges.
- **The checks:** two more checker checks compare their places across pages with different numbers, on desktop and on a 320 px phone.
- **The site:** the user said "implement option a to the site"; see [the record of that work](2026-12-04-f02-pager-site.md).

This record stays as it was observed.

## Identity and attribution

- **Date and time:** 2026-12-04, about 08:30–09:20 Asia/Manila (UTC+8).
- **Observer:** agent-observed (Claude Code).
- **What the user asked and chose:**
  - "suggest another design for the pagination". The agent suggested, in chat:
    - A, numbered pages (recommended);
    - B, a range and two arrows;
    - C, "Show more".
  - "add option a to the prototype".
- **Requirement and scenario:** no requirement changes (R01, R02 and BR02 stay as they are; the page size is still PRD D05). The layout is [F02 BD18](../../../specs/brand-design-refresh/spec.md#directory-pages-numbered-pager-2026-12-04-bd18).
  - The site isn't changed: [DESIGN](../../DESIGN.md#screen-and-component-states) records the prototype as ahead of it.
  - The [prototype README](../../../prototypes/README.md#directory-pages) describes both designs.
- **Source revision:** HEAD `d868f88` on `feature/f02-f04-theme-switch-google-sign-in`, with this work and the earlier, uncommitted chat work.
- **Artifact (SHA-256, first 12 characters), as checked:**

  | File | Hash |
  |---|---|
  | `prototypes/index.html` | `f4be4042b757` |
  | `prototypes/options.html` | `08ba3633c1ed` |
  | `prototypes/taxbuddy.css` | `a4b55f0509be` (unchanged) |
  | `prototypes/service-workspace.js` | `6520eade03e6` (unchanged) |
  | `tools/check_prototype.mjs` | `2967cf5d1e2b` |
- **Environment:** Windows Node 22.12.0 at `C:\Program Files\nodejs\node.exe` and headless Edge 158.0.4370.45, run from WSL2 on a Windows temp copy of `prototypes/` and `tools/`. Synthetic prototype data only.

## What changed

- **`index.html`:**
  - `pagerHTML` and `pagerSlots` draw the numbered pager, the default (`S.opt.pager = 'a'`). `opt=pager-current` brings back the design before it.
  - Styles: `.pager.numbered`, `.pager-row`, `.pager-list`, `.pager-num`, `.pager-gap` and `.pager-step`, beside `.pager`. On phones there are 44 px targets with no space between the numbers, a 4 px row gap and a visually hidden step word.
  - The wide and phone numbers are both drawn, as a static page would draw them, and `.pg-wide` and `.pg-narrow` hide the other set.
  - `PAGE` is now `let`. The new `pagesize` (1 to 5) and `dirpage` address values make the 8 accountants into more pages, for review only.
- **`options.html`:** a "Directory pages" step at the end of the client's flow (step 7), with these States:
  - "Eight pages, on page 4" (`pagesize=1&dirpage=4`);
  - "Two pages".

  Current is "Numbered pages (chosen 2026-12-04)" and Before is the earlier design. The notes give why A was chosen, its scope, and why B and C weren't added.
- **Checker:** six new checks before the layout loop, plus a no-overflow and image check on the 320 px phone.

## Execution

| Procedure | Expected result | Actual observation | Outcome |
|---|---|---|---|
| `node --check` on the inline scripts of `index.html` and `options.html`, and on the checker | No syntax errors | None, before each run | Pass |
| `node tools/check_prototype.mjs <msedge.exe>`, run 1 | All pass | `Check failed: Pager, 320 px phone: …`, exit 1. A debug copy showed two causes. On the phone the arrows were squeezed to 32 px wide, because 5 targets of 44 px, two "…" and the gaps need more than the 259 px available. The check also measured against `.page`, which the phone frame doesn't have | Fail (layout and check) |
| The same, run 2. On phones the numbers now touch, "…" is 12 px wide, and every number shows only up to 3 pages | All pass | The same check failed: it still measured against `.page` | Fail (check) |
| The same, run 3, with the check measuring against the pager's own box | All pass | The same check failed. Debug: the arrows were 43.5 px wide, because the row's gap was 8 px, not 4 | Fail (layout) |
| The same, run 4, with a 4 px row gap on phones | All pass | `PASS: 300 prototype checks; Edg/158.0.4370.45` (292 before, 8 new), exit 0 | Pass |
| Options-page click check (a scratch script in headless Edge) | All pass | 7 of 7, listed below, with no script errors | Pass |
| Screenshots viewed | As described in BD18 | See below | Observed |

The new checker checks:
- **Desktop, page 1 of 2:** the numbers are 1 and 2, with 1 current ("Page 1"). Previous is dimmed and isn't a link, Next has `rel="next"`, and the range says "Accountants 1–6 of 8".
- **Page 2, after pressing 2:**
  - Previous and Next are at the same left positions as on page 1;
  - Next is dimmed and not a link, and 2 is current;
  - the range says "Accountants 7–8 of 8", and the address ends `/?page=2`.
- **8 pages, page 4, desktop:** `1 2 3 4 5 … 8` and "Accountant 4 of 8".
- **Pressing 5:** `1 … 4 5 6 7 8`, with 5 current.
- **A 320 px phone in dark, page 4 of 8:**
  - `1 … 4 … 8`, and every arrow and number is at least 44 × 44 px;
  - the arrows are still named Previous and Next;
  - the row doesn't overflow; then the general no-overflow and image checks.
- **Before (`opt=pager-current`):** "Page 1 of 2" and Next, with no numbers.

The options-page click checks:
- the client's flow has 7 steps, the last "Directory pages", after Chat header;
- Current is labelled chosen and the prototype's default, the eight-page state is first, and its frame has `pagesize=1&dirpage=4` and no `opt`;
- Before frames `opt=pager-current` and says it was replaced;
- Two pages drops the page size, and the options page's address keeps the state and the option;
- Compare all shows two frames;
- the phone frame passes `device=phone`.

The screenshots:
- **Desktop, light, page 5 of 8:**
  - a bordered "‹ Previous", then `1 … 4 (5) 6 7 8` with 5 as a pale green pill with a dark green ring, then a bordered "Next ›";
  - "Accountant 5 of 8" centred below.
- **Desktop, light, page 2 of 2:** "‹ Previous", `1 (2)`, and Next dimmed in the same place as on page 1; "Accountants 7–8 of 8" below.
- **A 320 px phone, dark, page 4 of 8:** a bordered ‹ arrow, `1 … (4) … 8`, a bordered › arrow, and "Accountant 4 of 8", with nothing cut off.

## Restoration and limits

- **Removed:** the Windows temp copy (`tb-check`), its Edge profiles, the screenshots and the debug copies of the checker. The scratch script was in this session's scratchpad. `tb-clicks-psrofG` in the Windows temp folder isn't from this work and was left alone.
- **Not exercised:**
  - the site, which still shows Previous, "Page 2 of 4" and Next (`Pager.razor`);
  - real phones, screen readers, keyboard-only use, zoom, and contrast calculations for the pill's ring;
  - pages with two- or three-digit numbers;
  - the owner's walkthrough.
- **Acceptance decision:** pending. The user asked for A in the prototype; building it on the site waits for the user.
