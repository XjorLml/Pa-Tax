# Brand and prototype refresh plan (Kuwenta, renamed Tax Buddy)

Status: authorized, local prototype work. Scenarios: [spec](spec.md); execution: [tasks](tasks.md).

Rename, 2026-11-12 (BD07): `prototypes/kuwenta.css` is now `prototypes/taxbuddy.css`, the logo files are `prototypes/assets/taxbuddy-*.svg`, and the look id is `taxbuddy`. Affected sources: the prototype page, stylesheet, service module and checker; the two logo wordmarks; current authorities and planned project names in SDD, SETUP, RELEASE and the F01/F03 plans. The plan below is the original 2026-11-11 record and keeps the names of that day.

Palette options, 2026-11-12 (BD08): `prototypes/taxbuddy.css` gains four `[data-palette]` token blocks, light and dark, that override colours only. `prototypes/index.html` gains a Palette control, a `palette` URL setting, and an inline token-coloured copy of the logo used while an option is selected. `tools/check_prototype.mjs` gains the matching checks. The default path, logo files and DESIGN's current palette are unchanged.

Theme switch in the application, 2026-11-16 (BD09):

| Source | Change |
|---|---|
| `Services/ThemePreference.cs` (new) | The cookie `taxbuddy-theme` (`light` or `dark`; absent means System; one year; HttpOnly, SameSite=Lax, Secure on HTTPS). Also the `POST /preferences/theme` endpoint, which requires an antiforgery token through `[FromForm]` and returns only to local addresses, and the return-address rule |
| `Program.cs` | `UseAntiforgery()` (SDD forms rule) and the endpoint |
| `Components/App.razor` | Writes `data-theme` on `<html>` from the cookie; leaves it out for System |
| `Components/Shared/ThemeSwitch.razor` (new), `Layout/MainLayout.razor`, `Icon.razor` | The header form: three submit buttons with `aria-pressed` in a labelled group, sun, moon and monitor icons, and the current address as the return address (the original address on not-found and error pages) |
| `Components/Shared/BrandLogo.razor` | Writes both logo files; CSS shows the one for the theme. The `<picture>` media query could only follow the browser |
| `Styles/app.css` | Dark tokens for the browser setting (when not overridden) and for a chosen dark; logo and switch rules; a matching Tailwind `dark:` variant |
| `tests/TaxBuddy.Web.Tests/ThemeSwitchTests.cs` (new) | Integration tests that need no database, plus a check that the two dark token blocks are identical |

No database, migration, package or new client is involved. The endpoint belongs to the one web app, like the planned account endpoints, so it is not an API ([AGENTS](../../AGENTS.md)).

Application aligned to the prototype, 2026-11-16 (BD10):
- Each page was rebuilt from its prototype render function, with the prototype's base styles and `taxbuddy.css` ported into `Styles/app.css`.
- New tokens: `ok`, `ok-soft`, `t1` to `t3`, `primary-strong`, radii, `elev`.
- Shell pieces are placed by pages through Blazor sections: `PhoneBar`, `PhoneTabs` and `DeskTitle` in the layout's outlets; `SiteUser` in the site bar.
- The editor's services became rows: the form model, validator and messages follow `editorParts` and `validateFormat`.
- `CLAUDE.md` records the instruction that the prototype is the design origin.
- Verification: the tests updated and passing; a comparison script screenshots the prototype and the app at 390 and 1440 px.

## Affected modules and contracts

| Source | Change | Scenario |
|---|---|---|
| `prototypes/index.html`, `prototypes/kuwenta.css` | New default direction, visual hierarchy, responsive shell, existing interactions | BD01–BD04 |
| `prototypes/assets/` | Light/dark SVG logos, icon and favicon; usage/provenance | BD05 |
| DESIGN, PRD D01, current naming references | Apply current brand and document tokens and stack mapping | BD01, BD06 |
| Prototype README, design directions, STATUS, dated evidence | Record changes and actual verification without inheriting previous passes | BD06 |

## Approach and dependencies

1. Reuse the prototype's semantic HTML, route renderer, state, initials avatars and simulated data. Add a Kuwenta look while preserving the earlier comparison directions.
2. Use CSS variables for semantic colors, spacing, type and shape. Document their later Tailwind mapping; no framework or component library is introduced. Public content remains suitable for static Blazor rendering, while chat/forms retain the interactive-server boundary in SDD.
3. Create code-native SVG assets rather than bitmap logos. Bundle every asset locally.
4. Update only current identity references; preserve historical decision/evidence records and label older design proposals.
5. Verify JavaScript syntax, local assets, meaningful flows, responsive layout, color contrast and documentation. Use an isolated browser profile and synthetic data; clean up owned browser processes.

Logo replaced, 2026-11-18 ([BD12](spec.md#logo-replaced-2026-11-18-bd12)): `prototypes/logo-directions/generate.py` writes the adopted files into `prototypes/assets`; they are copied to the site's `wwwroot/images` under the same names, so only the prototype's inline copy and the `BrandLogo` size change. Verified with the prototype checker, a Release build, the tests and screenshots of both.

One typeface, 2026-11-19 ([BD13](spec.md#one-typeface-2026-11-19-bd13)): fonts were already set through two tokens in each stylesheet, so both now name Quicksand, served from local files; a few weights tuned for a serif were raised. No markup changes.

Identity directions, 2026-12-16 ([BD20](spec.md#identity-directions-2026-12-16-bd20), proposed):

- **Styles:** each direction is one block of tokens plus a few scoped rules in `prototypes/identity-directions/identity.css`, linked after `taxbuddy.css`. Every rule is scoped to `.device[data-identity="…"]`, so the default design can't change.
- **Prototype code:** reuses the palette option's pattern (`IDENTITIES` beside `PALETTES`) and the token-coloured inline logo. One `mascotHTML` helper serves the introduction, sign-in and `stateHTML`, so all 34 states follow one rule.
- **Mascots:** generated by a standard-library Python script into SVG. The fonts are local woff2 subsets.
- **Verification:** the prototype checker, screenshot review and an independent critique. No application build applies, because nothing under `src/` changes.

Resibo applied, 2026-12-16 ([BD21](spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)):

- **Prototype first:** Resibo becomes the default identity, and the design before is kept as `identity=forest`. Palette applies only under it. The logo files are recoloured, so Resibo shows the files and B and C keep the inline logo.
- **Site tokens:** `:root` and the two dark blocks take Resibo's values, and the five new tokens. The two dark blocks stay identical (`ThemeSwitchTests`).
- **Site components:** one new section at the end of `Styles/app.css`, in `@layer components`. It comes after the rules it overrides, so it wins on order, not on specificity. Utilities in the markup that would beat it (the search panel and the 10 px corners) are removed or changed in the markup.
- **Mascot:** one `Mascot` component and a `MascotPose` enum. `MascotPoses.ForStateIcon` holds the prototype's `statePose` rule, so `StateMessage` covers every state in one place. It reads the cascading sign-in state only for the user and chat icons.
- **Verification:** the Release build and the whole test suite, with new tests for the mascot's markup, the poses and the drawings' copies. Then the prototype checker, and screenshots of the running site at 1440, 390, 340 and 320 px, light and dark.

Resibo, quiet, 2026-12-17 ([BD22](spec.md#resibo-quiet-2026-12-17-bd22)):

- **Prototype first:** a new `quiet` identity shares Resibo's token block and logo files and takes none of the shared identity rules; `mascotOn()` keeps mascots to the BD20 directions. `resibo` stays as BD21 built it, for the history page.
- **Site:** delete the BD21 section of `Styles/app.css`, so the existing plain components apply on Resibo's tokens; set the introduction and cards to `--r-lg`; after the owner's choice of the same day, drop the introduction's eyebrow and use the title "Find an independent accountant." without a width limit; drop the BD21-only tokens and `--hero-art`; restore `StateMessage` and the sign-in page from `f932413`; delete the mascot component, enum, tests and drawings.
- **Skills as checklists:** the unslop audit before and after (report only), and ui-ux-pro-max's read-only checklists. Findings inside the change are fixed here; the rest are proposals.
- **Verification:** the Release build and the whole test suite, the prototype checker with new quiet checks, and screenshots of the running site at 320, 390 and 1440 px, light and dark.

unslop audit fixes, 2026-12-17 ([BD23](spec.md#unslop-audit-fixes-2026-12-17-bd23)):

- **Plans:** the eight self-contained plans in [plans/](../../plans/README.md), executed in their order. The design-system plans come first: the `--shadow` token, phone targets, press feedback, paragraph wrapping and the two new icons. The page fixes follow: the benefits, the chevron and the inner frames.
- **Prototype first,** then `Styles/app.css` through the tokens; the two dark blocks stay identical.
- **Verification:** the prototype checker with new checks, the Release build, the tests, and measurements and screenshots of the running site, including signed-in pages saved by the tests.

Signal look, rail navigation and motion, 2026-12-17 ([BD24](spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)):

- **Prototype first:**
  - The `signal` token block and shape rules go in a new section of `identity-directions/identity.css`, scoped to `.device[data-identity="signal"]` as the other identities are.
  - The shell changes in `index.html`:
    - `desktopShell` gets the rail and the top bar;
    - `tabbarHTML` gets the pill and its index;
    - `dashNav()` is on for accountants by default (`S.opt.dash = 'b'`).
  - The motion goes in `taxbuddy.css` under `@media (prefers-reduced-motion: no-preference)`. The prototype renders by replacing `innerHTML`, so its disc can't slide from the old position. It is drawn in its final place, and the slide is shown on the site.
  - The checker in `tools/` is updated for the new default.
- **Site tokens:**
  - `:root` and the two dark blocks take Signal's values, plus `--frame`, `--pill`, `--on-pill` and `--ease`. The radii and `--elev` change.
  - The two dark blocks stay identical (`ThemeSwitchTests`).
- **Site shell:**
  - `MainLayout` replaces the site bar with a `SiteRail` (the symbol, the items and the disc) and a top bar holding `SiteUser`. The panel wraps the rail, the top bar, the outlets, `main` and the footer.
  - `NavSection` gains `Dashboard`, and one helper gives an item's index for the signed-in role. `MainLayout` and `PhoneTabs` both use it, so the rail and the tabs can't disagree.
- **Site components:** one new section at the end of `Styles/app.css`, in `@layer components`, as BD21 did. It wins on order. The colour roles are the tokens' job; the section changes only:
  - the shapes: the panel, cards, pills and the shadow in light;
  - the `.btn-primary` ink pill;
  - the rail, the top bar and the floating tab bar;
  - the entrances.
- **Site script:** `wwwroot/TaxBuddy.Web.lib.module.js`, the initializer every page already loads, gets two parts:
  - It replays the entrances on Blazor's `enhancedload`.
  - It sends the theme form in the background and runs the circle reveal. It does this only where `document.startViewTransition` exists and motion is allowed, and otherwise lets the form post.
  - No library: the demo's GSAP is not used.
- **Logo:** `logo-directions/generate.py` writes the recoloured files to `prototypes/assets`, as in BD12 and BD21, and they are copied to `wwwroot/images`.
- **Verification:**
  - the prototype checker;
  - the Release build and the whole test suite on a local PostgreSQL 17.11, since the development database is unreachable (STATUS G6), with nav tests updated for the rail and the new labels;
  - screenshots of the running site at 320, 390, 1024 and 1440 px, light and dark, with and without reduced motion;
  - the unslop audit as a checklist, with KR-15 recorded as the owner's exception.

Reference text sizes and icon look, 2026-12-17 ([BD25](spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25)):

- **Prototype first:** the `--fs-*` tokens on `.device[data-look="taxbuddy"]`; `taxbuddy.css` uses them in place of literal sizes. In `index.html`'s shared rules, each size reads its token with the old value as the fallback, so the history looks keep their sizes. `icon()` draws 1.7 px lines; the rail, tabs and theme switch pass their sizes; `chat` is redrawn.
- **Site:** the same tokens in `:root` of `Styles/app.css` only (sizes don't change with the theme, so the two dark blocks stay identical); every literal size maps to the nearest step. `Icon.razor` takes 1.7 px lines, a 20 px default and the new chat drawing; callers pass the sizes by place.
- **Verification:** new checker checks for the sizes and the icons; the Release build and the test suite on a local PostgreSQL; the running site's computed sizes and screenshots at 320, 390, 1024 and 1440 px, light and dark.

Account menu, proposed 2026-12-18 ([BD26](spec.md#account-menu-proposed-2026-12-18-bd26)), and search in the top bar ([BD27](spec.md#search-in-the-top-bar-proposed-2026-12-18-bd27)). Both started only after the owner approved them, which the owner did on 2026-12-18 ("go with your recommendations and build all three"); both were built that day:

- **Prototype first:**
  - `desktopShell`'s top bar gets the popover menu from the account pill and the search form;
  - `taxbuddy.css` gets their styles from the existing tokens;
  - new checker checks: the menu's items by role, Escape returning focus, 44 px rows, the field absent on the directory and under 900 px, and reduced motion.
- **Site:**
  - `SiteUser.razor` keeps today's link and adds the popover button and menu. The sign-out form is reused, with its antiforgery token.
  - A `TopSearch` form goes in `MainLayout`'s top bar. As built, the layout leaves it out when the path is the directory's (`/`), not by `NavSection`, whose Directory section also covers profiles.
  - `TaxBuddy.Web.lib.module.js` closes an open menu on `enhancedload`.
  - The styles go in `Styles/app.css`.
- **Tests:** web tests for BD26a, BD26c, BD27a–c. `SignInTests` keeps asserting the Account link, which stays as the fallback.
- **Verification:** the prototype checker; the Release build and the suite on a local PostgreSQL; the running site at 760, 900, 1024 and 1440 px in both themes, with the keyboard, with reduced motion, and with popover support hidden.

Worm-style navigation indicator, 2026-12-18 ([BD30](spec.md#worm-style-navigation-indicator-2026-12-18-bd30)):

- **Prototype first:** `@property --nav-lead` and `--nav-trail` in `taxbuddy.css`, the disc's top and height and the pill's left and width from them; `slide()` in `index.html` plays one three-keyframe animation per mark, since the prototype redraws the app.
- **Site:** the same properties and geometry in `Styles/app.css`; the transform and its transition go. No script, no render-mode change.
- **Verification:** BD30 checker checks; the Release build and the suites on a local PostgreSQL; the running site sampled each frame during enhanced moves, with and without reduced motion, and screenshots mid-move and settled.


The chat + people logo, adopted 2026-12-18 ([BD31](spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)). The assets were drawn first, as direction D in `prototypes/logo-directions`; after the owner's decisions BD31-O1 to O3 the same day, the rollout below was applied. Each step is small, because the site and the prototype load the logo only as files.

The owner then asked to "copy this exactly", with a second sheet. The steps stand, with these changes: direction D is in the sheet's shapes, colours and letters, not Signal's; the lockup is 207 × 48, so the logo's height becomes 37 px in `BrandLogo` and the prototype (step 3's "none" no longer holds); the favicon keeps its dots; and the checker looks for the sheet's colours and the new canvas.

1. **Generator.** Point its adopted block at direction D in Signal colours. Its current colours are 2026-11-18's forest, so as it stands a run would undo BD21's and BD24's hand recolouring.
   - The block writes the same five names to `prototypes/assets`: `taxbuddy-logo-light.svg` and `-dark.svg` (258 × 48, D's horizontal lockup), `taxbuddy-icon.svg` and `-dark.svg` (D's symbol and its reversed version) and `favicon.svg` (D's).
   - The five files are then copied to `src/TaxBuddy.Web/wwwroot/images`.
2. **iOS icon.** Copy `apple-touch-icon.png` (180 px) to both folders. Add `<link rel="apple-touch-icon" href="…">`:
   - to `App.razor`, through `@Assets[...]` like the favicon;
   - to the head of `prototypes/index.html`.
3. **Site markup:** none. `BrandLogo` (the full logo), `BrandIcon` (rail 40 px, phone app bar 30 px, sign-in 64 px) and the favicon link already load these files. Their alt texts stay as they are: "Tax Buddy" on the logo, empty on the icon. The files' own titles become "two speech bubbles, you and your accountant".
4. **Prototype:**
   - The default identity, Signal, loads the files, so its code doesn't change.
   - The older identities kept as history (Paper & Forest, Quiet, Resibo, B and C) keep drawing their inline bubble-T (`MARK_SVG`), because that was their logo.
   - `options.html` and `identity-directions/index.html` use the shared favicon, so their tabs change with it.
5. **Not affected:** emails, which show no logo; the Chats icon, a rectangular bubble with lines, which stays distinct from the round two-bubble symbol beside it in the rail; and Open Graph images, of which there are none.
6. **Checks:**
   - The prototype checker's logo-colour check still holds. New checks: the five files carry D's title, the favicon has its dark-scheme rule, and the apple-touch link loads.
   - A web test that the page's head links the apple-touch icon (`BrandIconTests`, which also fetches both icons).
   - The Release build and the suites on a local PostgreSQL.
   - Screenshots of the running site and the prototype at 390 and 1440 px, light and dark (BD31b), and of a tab with each colour scheme (BD31c).
7. **Records:**
   - DESIGN's brand row: D replaces the bubble-T, with the decision's date.
   - `prototypes/assets/README.md`: the history line and the symbol's description.
   - The logo-directions README: D adopted.
   - STATUS and the evidence.

Round avatar account button, 2026-12-18 ([BD32](spec.md#round-avatar-account-button-2026-12-18-bd32)):

- **Prototype first:** the chevron in a `.userchev` span in `desktopShell`; the top bar's `.userlink` rules in `taxbuddy.css` become the round avatar and the disc. Two checker checks.
- **Site:** the same span in `SiteUser.razor` and the same rules in `Styles/app.css`; a markup assertion in `TopBarTests`.
- **Verification:** the Release build and the suites on a local PostgreSQL; the running site's saved signed-in pages at 1440 light and 1024 dark: default, hover, Account, menu open, keyboard focus and a picture.

One title and entrance on every page, 2026-12-18 ([BD33](spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33)):

- **Prototype first:** in `desktopMain`, the h1 takes the workspace's `work-page-title` and moves out of the panel or the heading band; About, For accountants and Help use `.narrow.info` without a panel. In `taxbuddy.css`, the section cards and `.narrow` in the entrance's selector lists. Checks per page for the title, the delays and the cards, and for phones and reduced motion.
- **Site:** the same markup in the 14 page files and the same rules in `Styles/app.css`. `DeskTitle`, the heading band's component, and its outlet in `MainLayout` go, with the band's rules.
- **Verification:** the two web tests that read the old markup; the Release build and the suites on a local PostgreSQL; the running site, with signed-in pages saved by the tests, at 390, 760, 1024 and 1440 px, light and dark, with and without reduced motion, and after an enhanced move.

Compact desktop, 2026-12-22 ([BD34](spec.md#compact-desktop-2026-12-22-bd34)):

- **Prototype first:** `--hit` in `taxbuddy.css`, 36 px with the smaller title on `.device.desktop` and back to 44 px under 760 px; the shared rules in `index.html` read `var(--hit, 44px)`, so the older looks keep 44 px. The checker's three old size checks (BD25, BD26, BD33) and three new BD34 checks.
- **Site:** the same token in `Styles/app.css`: 44 px in `:root`, 36 px from 760 px, and 44 px again for `pointer: coarse`; the desktop title in the same 760 px rule.
- **Verification:** the prototype checker; the Release build and the web tests; the running site's public pages at 390, 760, 1024 and 1440 px, with and without touch emulation.

The owner's asset pack, 2026-12-22 ([BD35](spec.md#the-owners-asset-pack-2026-12-22-bd35)):

- **Prototype first:** the pack as supplied in `logo-directions/e-chat-people-pack`; the five adapted files and the iOS PNG in `prototypes/assets`; the footer logo 161 × 36 in `index.html`; the checker's logo checks take the pack's colours, its 266 × 60 lockup and no live text. The generator no longer writes the adopted files.
- **Site:** the same six files in `wwwroot/images`; `BrandLogo`'s height from 266 × 60; `BrandIconTests` expects 161 × 36.
- **Verification:** the prototype checker; the Release build and the tests; an overlay of the outlines on the pack's live text; the favicon in a dark colour scheme.

The logo and name in the desktop header, 2026-12-22 ([BD36](spec.md#the-logo-and-name-in-the-desktop-header-2026-12-22-bd36)):

- **Prototype first:** `desktopShell` puts the top bar before the rail, with `brandLogoHTML()` in a `.topbrand` link, and drops the rail's logo; `taxbuddy.css` spans the top bar across the panel and removes the `.rail-logo` rules. The checker's logo checks look in the top bar; new BD36 checks at 1440, 1024 and 760 px and after a scroll.
- **Site:** `MainLayout` moves the top bar out of the column, first in the panel, with `BrandLogo` in a link; `SiteRail` drops its logo; `app.css` makes the top bar span the panel and stick, the rail stick under it, and the page's row take the spare height. `BrandIconTests` expects the logo in the top bar.
- **Verification:** the prototype checker; the Release build and the tests; the running site at 760 to 1440 px, light and dark, scrolled and not.

No schema migration or application build applies to the 2026-11-11 and 2026-11-12 work. Domain selection, external name clearance, real phones, screen readers and application acceptance remain separate work. Authority for visual tokens stays in [DESIGN](../../docs/DESIGN.md); prototype code is a disposable implementation of that contract.
