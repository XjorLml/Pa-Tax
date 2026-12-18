# F02 BD30 worm-style navigation indicator, execution evidence

## Identity and attribution

- **Date:** 2026-12-18, Asia/Manila (+08).
  - The prototype checker's `observedAt` is `2026-12-18T03:55:54.760Z`.
  - The tests ran and the site was measured from about 12:00 to 13:20 (+08).
- **Observer:** agent-observed (Claude Code, Opus 5.5). No owner walkthrough yet.
- **Instruction:** the owner's written request of 2026-12-18 for a "stretch-and-snap" disc on the rail and pill on the phone tab bar. The Trelio demo was the inspiration only; no code, curves or assets were taken from it.
- **Scope:** [F02 BD30](../../../specs/brand-design-refresh/spec.md#worm-style-navigation-indicator-2026-12-18-bd30).
- **Source:** HEAD `ec1cc08` on `develop`, with these changes and BD29's uncommitted. SHA-256 prefixes:

  | File | SHA-256 prefix |
  |---|---|
  | `prototypes/index.html` | `e712ca95bf8d8114` |
  | `prototypes/taxbuddy.css` | `8afd3d3be228e1ec` |
  | `tools/check_prototype.mjs` | `9104dc6cb480edc9` |
  | `src/TaxBuddy.Web/Styles/app.css` | `99c11d75a8d9f11d` |
  | [prototype/results.json](2026-12-18-f02-bd30-worm-indicator/prototype/results.json) | `4631d885b35f6d4d` |

  The checker's own `sourceHashes` match the prototype files and the checker above.
- **Environment:** WSL2 Ubuntu 24.04; .NET SDK 11.0.100; Linux Node 24.16.0; Playwright's Chromium headless shell 159.0.8154.6; a local PostgreSQL 17.11 from Maven Central's zonky binaries (SHA-1 `9630574fd607bbd20eea73739b4c4e5af2265cd5`), on 127.0.0.1:55432 with a random password.
- **Fixtures:** synthetic data only: the development seed, the tests' throwaway schemas and `@example.test` accounts. The site ran in Development from the Release build on 127.0.0.1:5191 with `Email__Brevo__ApiKey` and `Email__SenderAddress` empty. An accountant's Dashboard, Clients and Chats were saved by a scratch copy of the web tests, because sign-in is Google only. Enhanced moves between them were played in Chromium by answering Blazor's page request with the saved page.

## What changed

- Prototype: `taxbuddy.css` registers `--nav-lead` and `--nav-trail` and places the disc (top, height) and the pill (left, width) from them. `slide()` in `index.html` plays one Web Animations animation per mark, from the old box through the stretched box (at 55 %, 220 ms) to the new one, over 400 ms.
- Site: `Styles/app.css` gets the same two properties at top level. `.railnav` and `.tabbar` set both from `--i` with transitions of 220 ms (`--ease`) and 400 ms (`cubic-bezier(.65, 0, .35, 1)`). The disc and the pill lose their transform and its transition. `TaxBuddy.Web.lib.module.js` and the render modes are unchanged.
- Checker: nine BD30 checks (named in [results.json](2026-12-18-f02-bd30-worm-indicator/prototype/results.json)).

## Results

| Check | Expected | Observed |
|---|---|---|
| Prototype checker, run alone | All pass | 560 of 560 |
| `dotnet build TaxBuddy.slnx -c Release` | 0 warnings | 0 warnings, 0 errors |
| Web and unit tests on the local PostgreSQL | All pass | Web 251 of 251; unit 244 of 244 |
| Visitor, `/` to `/chats` (one item), 1440 px | Stretch, then a 48 px circle on Chats | Same rail element patched in place; peak height 102 px; settled 400 ms after the page changed; 48 × 48, radius 24 px, on the Chats icon |
| Accountant, Dashboard to Clients (three items), 1440 px | Leading edge first, over Accountants and Chats; then 48 px on Clients | Peak height 211 px at about 110 to 130 ms; width 48 px throughout; settled at 400 ms; 48 × 48 on the Clients icon |
| Clients to Dashboard | Mirrored | Heights at the same moments within 0.2 px of the move down (106, 198, 209, 180, 120 px …); top edge leads, bottom stays on Clients until it follows |
| Second click (Chats) 150 ms into Dashboard to Clients | Continues from where the disc is | At the click the disc spanned 39.7 to 243.1 px; the next frames went on from there at most 1.2 px/ms, slower than the first move's start (3.7 px/ms); it ended on Chats. One 150 ms frame while the Chats page was patched in moved it 47 px |
| Reduced motion | No movement | The disc moved to the new item in one frame; peak 48 px |
| Full page load of `/chats` | In place, no transition | No `--nav-*` transitions; the disc at the Chats item from the first frame |
| Phone 390 px, Dashboard to Clients | Pill stretches sideways and ends as the tab | At 160 ms 223 px wide, from Dashboard over Chats to Clients; at the end 90 px, the Clients tab |

Screenshots in [site/](2026-12-18-f02-bd30-worm-indicator/site/), with the page's transitions paused at the named moment: Clients at 1440 light at 70 ms, 160 ms and settled; 1024 dark at 160 ms and settled; 390 light at 160 ms and settled.

**Looks:** under the stretched mark the passed icons show muted on ink; they read as passing under it. The new current icon turns to `--on-pill` over 150 ms, slightly before the leading edge covers it: at 70 ms the lower part of the Clients icon shows pale on the light rail, for under 100 ms. Recorded in the spec for the owner to judge.

## Not verified

- The fallback without registered custom properties: not measured on the site. It is reasoned from CSS: unregistered custom properties don't transition, so the mark would change in one step.
- Without script: not retried; a page without script loads in full, which the full-load row covers.
- No owner walkthrough, other browser, screen reader or real phone. The signed-in pages came from pages saved by the tests.

## Cleanup

On 2026-12-18 at about 13:27 (+08): the site (the process this session started) was stopped; the local PostgreSQL cluster was stopped and its scratch folder deleted; the scratch copy of the tests, its saved pages, the sampling scripts and the working screenshots were deleted. The screenshots kept here are copies.
