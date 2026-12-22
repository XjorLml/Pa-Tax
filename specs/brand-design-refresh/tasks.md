# Brand and prototype refresh tasks (Kuwenta, renamed Tax Buddy)

Scope: [spec](spec.md). Approach: [plan](plan.md).

- [x] Review relevant authorities, inspect source, identify requirements and clean baseline.
- [x] Record authorization, observable scenarios, exclusions and verification boundaries.
- [x] Apply Kuwenta identity and create original SVG assets with usage/provenance.
- [x] Implement cohesive default look and responsive directory/profile/shell refinements.
- [x] Update current authorities and preserve historical records.
- [x] Check script syntax, assets, contrast and existing interactions in the available browser.
- [x] Review desktop/mobile and light/dark screenshots; record concrete limits.
- [x] Validate documentation, traceability and final diff; [dated evidence](../../docs/delivery/evidence/2026-11-11-kuwenta-refresh.md).
- [ ] Record owner review and release acceptance (pending; outside this prototype task).

Rename to Tax Buddy, 2026-11-12 (BD07):

- [x] Check the clean baseline and list every current and historical use of the name.
- [x] Rename the stylesheet, logo files, look id, example domain and planned project names; redraw the wordmark.
- [x] Update current authorities with the name history; leave ADRs and earlier evidence unchanged.
- [x] Rerun the browser checker, syntax, SVG and documentation checks; review screenshots; [dated evidence](../../docs/delivery/evidence/2026-11-12-tax-buddy-rename.md).
- [ ] Check name, trademark and domain availability for Tax Buddy (PRD D01). 2026-11-16: preliminary web survey done ([record](../../docs/delivery/evidence/2026-11-16-name-availability.md)). It found active TaxBuddy tax products in the Philippines and India and a live US TAXBUDDIES mark. Remaining: the owner's own search of IPOPHL and WIPO, a registrar check, then a decision to keep or change the name.

Palette options, 2026-11-12 (BD08):

- [x] Draft four palettes and check their values against the checker's contrast pairs before adding them.
- [x] Add the option tokens to `prototypes/taxbuddy.css` and the Palette control, `palette` URL setting and token-coloured logo to `prototypes/index.html`.
- [x] Extend the browser checker with default, per-option, phone and control checks; rerun all checks; review screenshots; [dated evidence](../../docs/delivery/evidence/2026-11-12-palette-options.md).
- [x] Record the options as proposals in DESIGN, DESIGN-DIRECTIONS and the prototype README.
- [x] Owner chooses a palette or keeps Paper & Forest; then update DESIGN, the logo files and favicon, and remove the unchosen options. On 2026-11-13 the user chose Paper & Forest ("for pallete go for paper and forest"). DESIGN records it. The logo files and favicon were already Paper & Forest, so they needed no change. By DESIGN's decision of the same day, the four proposals stay in the prototype as history and the application doesn't use them. Closed 2026-11-16.

The tasks above were prototype work; no application existed when they were done.

Theme switch in the application, 2026-11-16 (BD09):

- [x] Check the baseline and identify what F01 had already applied; record the user's chosen scope and the BD09 scenario.
- [x] Add the cookie, the endpoint with antiforgery and local-only return, `data-theme` on `<html>`, the header switch, the theme-aware logo and the stylesheet rules.
- [x] Add integration tests; build in Release; run all tests; run the browser check at four widths in both browser settings; review screenshots ([evidence](../../docs/delivery/evidence/2026-11-16-f02-theme-switch.md)).
- [x] Update DESIGN, SDD, PRD D10, SETUP, STATUS and the documentation index.
- [x] Run the database tests in an environment with the development database: 82 passed, 0 skipped, 2026-11-16 ([evidence](../../docs/delivery/evidence/2026-11-16-f02-theme-switch.md)).
- [ ] Owner walkthrough of the switch, including whether its own row on phones is acceptable (gate G9). Since BD10 the switch is in the footer.

Application aligned to the prototype, 2026-11-16 (BD10):

- [x] Record the owner's instruction in CLAUDE.md, AGENTS.md, the prototype README and DESIGN; save it to the agent's memory.
- [x] Read the prototype's render functions and styles for every built page.
- [x] Rebuild the shell (site bar, phone app bar and tab bar, footer), sign-in and role, the new Account page, the profile editor and the legal pages; port the styles and tokens.
- [x] Update the tests to the prototype's wording and fields: 149 passed, 0 skipped. Compare screenshots with the prototype at 390 and 1440 px; fix the gaps found ([evidence](../../docs/delivery/evidence/2026-11-16-f02-prototype-alignment.md)).
- [x] Record the deviations in DESIGN, the SDD, and the F04 and F05 specs.
- [x] Side-by-side check of F01's directory and profile pages against the prototype, and alignment, on 2026-11-16 ([evidence](../../docs/delivery/evidence/2026-11-16-f02-prototype-alignment.md#f01-pages-compared-and-aligned-later-the-same-day)).
- [ ] Owner walkthrough of the aligned pages (G9).

Logo replaced, 2026-11-18 (BD12):

- [x] Draw three directions from the user's brief; rework direction C three times at the user's request ([logo directions](../../prototypes/logo-directions/README.md)).
- [x] Generate the adopted files into `prototypes/assets` and copy them to `src/TaxBuddy.Web/wwwroot/images`.
- [x] Redraw the prototype's inline logo for the palette options; resize the logo in the prototype and in `BrandLogo`; make the phone app bar's symbol follow the theme.
- [x] Update DESIGN, PRD D01, STATUS, the documentation index, and the asset and prototype READMEs.
- [x] Run the prototype checker, a Release build and the tests; review screenshots of the prototype and the running site ([evidence](../../docs/delivery/evidence/2026-11-18-f02-logo.md)).
- [x] Rerun the web tests when the development database has free connections: 70 of 104 could not connect on 2026-11-18. Rerun 2026-11-19: 104 and 154 passed, 0 skipped ([evidence](../../docs/delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)).
- [x] Expand the wordmark's strokes to outlines (2026-11-19; overlapping shapes, not one merged contour).
- [x] Redraw the directory's decorative illustration with the new bubble, in the prototype and the site (2026-11-19).
- [x] Make the Release build run the Tailwind step in WSL without `-p:SkipTailwind=true` (2026-11-19).
- [x] Preliminary web survey of similar marks and of domain records (2026-11-19). Not clearance.
- [ ] Before any filing or print use: search IPOPHL and the WIPO Global Brand Database for the name and the figurative mark, compare with the TaxBuddy PH and TaxBuddy India logos, and have a designer merge the wordmark's shapes into single contours.
- [ ] Owner walkthrough of the new logo on the site (G9).

One typeface, 2026-11-19 (BD13):

- [x] Compare ten open-licence families with the logo; choose Quicksand.
- [x] Add the font files and licence to the prototype and the site; point both font tokens at it; set body 500 and headings 700.
- [x] Update DESIGN, SETUP, STATUS, the documentation index and the prototype and asset READMEs.
- [x] Run the prototype checker, a Release build and the tests; review screenshots of both ([evidence](../../docs/delivery/evidence/2026-11-19-f02-typeface.md)).
- [ ] Owner walkthrough of the typeface, including whether body text reads well at 15 px on a phone (G9).

Identity directions, 2026-12-16 (BD20, proposed; A chosen the same day):

- [x] Diagnose the current design in the browser: phone and desktop, light and dark.
- [x] Run a public web survey of the names, animals and colours. As a result, drop the carabao and rename "Silip" and "Tong". This is not clearance.
- [x] Draw three mascots as original SVG (`prototypes/identity-directions/generate.py`): five poses and a head each. Redraw any pose that reads as crude, off-model or clip art at any size.
- [x] Add the Identity control, the `identity` and `dir` settings and `identity.css` to the prototype, with local, open-licence fonts.
- [x] Build the comparison page, the character briefs and the folder README.
- [x] Extend the prototype checker with identity checks, and run it ([evidence](../../docs/delivery/evidence/2026-12-16-prototype-identity-directions.md)).
- [x] Get an independent critique of the screenshots, and act on it.
- [x] Record the directions in this spec, DESIGN-DIRECTIONS, the prototype and tools READMEs, STATUS and the index.
- [x] Owner chooses a direction, or none (G9): A · Resibo, 2026-12-16 (BD21).
- [ ] Now that A is chosen:
  - [x] update DESIGN's tables (BD21; BD13 holds, since Resibo keeps Quicksand);
  - [ ] ~~commission the illustrator from the [character brief](../../prototypes/identity-directions/resibo/character-brief.md);~~ not needed since BD22 (no mascot on the site);
  - [ ] search IPOPHL and WIPO for the name and the character;
  - [x] plan the site's changes: done within F02 as BD21, at the owner's instruction to apply it to the site.

Resibo applied to the prototype and the site, 2026-12-16 (BD21):

- [x] Make Resibo the prototype's default; keep Paper & Forest as `identity=forest`, with Palette only under it; mark B and C "not chosen".
- [x] Recolour the logo files and the favicon to Resibo, in `prototypes/assets` and the site's `wwwroot/images`.
- [x] Update the prototype checker for the new default.
- [x] Port Resibo's tokens to the site's `:root` and both dark blocks.
- [x] Port Resibo's component rules to a new section of `Styles/app.css`; remove the art box's rules and the utilities that would override the port.
- [x] Add `Mascot` and `MascotPose`; show Linaw in the visitor's introduction, at sign-in and in `StateMessage`; copy the five poses to `wwwroot/images/linaw`.
- [x] Use the prototype's Resibo wording in the introduction.
- [x] Make the highlighted word a `span` and pad the wide How it works steps, in the prototype and the site.
- [x] Tests: `MascotTests`, and new assertions in `DirectoryPageTests`, `ProfilePageTests` and `SignInTests`.
- [x] Release build, the test suite, the prototype checker and screenshots of the running site ([evidence](../../docs/delivery/evidence/2026-12-16-f02-resibo-site.md)).
- [x] Update DESIGN, DESIGN-DIRECTIONS, the prototype, assets and tools READMEs, STATUS and the index.
- [ ] ~~Owner walkthrough of the site in Resibo, including Linaw's placement on phones (G9).~~ Replaced by BD22's walkthrough.
- [ ] ~~Screen-reader check that Linaw is silent and every state reads in full (TP06).~~ Not needed since BD22 removed Linaw from the site.

Resibo, quiet, 2026-12-17 (BD22):

- [x] Run the unslop audit before any edit; save the report with the evidence.
- [x] Add the `quiet` identity as the prototype's default, with `mascotOn()`; keep `resibo`, B, C and `forest` for comparison.
- [x] Prototype checker: the default is quiet, plain and without a mascot, in light and dark, at 1440, 390 and 320 px.
- [x] Site: remove the BD21 section, the BD21-only tokens and `--hero-art`; introduction, cards, the profile and its side cards on `--r-lg`; no frame around How it works.
- [x] Site: remove `Mascot`, `MascotPose`, `MascotTests` and `wwwroot/images/linaw`; `StateMessage` and sign-in back to `f932413`.
- [x] Email footer colour `#5B5772`.
- [x] Release build, the test suite, screenshots of the running site, and the unslop audit after ([evidence](../../docs/delivery/evidence/2026-12-17-f02-quiet-resibo.md)).
- [x] Update DESIGN, DESIGN-DIRECTIONS, the prototype and tools READMEs, STATUS and the index.
- [ ] Owner walkthrough of the quiet site (G9).
- [x] Owner, 2026-12-17: "keep the sentence breaks and apply both wording proposals": no balanced wrapping (KR-7), no eyebrow, and the title "Find an independent accountant." on one line on wide screens, in the prototype, the checker, the site and its test.

unslop audit fixes, 2026-12-17 (BD23):

- [x] Audit the site with unslop and write the fix plans ([plans/](../../plans/README.md)).
- [x] Owner, 2026-12-17: "execute the plans, add the chevron, drop the inner frames".
- [x] Plans 001–008 in the prototype first, then the site: layer shadow, phone targets, press feedback, paragraph wrapping, icons, benefits, chevron, no inner frames.
- [x] Prototype checker: 14 new checks.
- [x] Owner, "fix it": the profile's contact links are 44 px tall on phones (site only; the prototype shows text).
- [x] Release build, tests, measurements and screenshots of the running site ([evidence](../../docs/delivery/evidence/2026-12-17-f02-unslop-fixes.md)).
- [x] Update DESIGN, STATUS, the index and the tools README.
- [ ] Owner walkthrough (G9).

Signal look, rail navigation and motion, 2026-12-17 (BD24):

- [x] Review the Trelio demo twice (stylesheet and script; then screenshots), and ask the owner the four scope questions. Answers recorded in the [spec](spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24).
- [x] Prototype: the `signal` identity as the default (tokens in light and dark, shapes); the rail and top bar on desktop; the floating tab bar; the motion; dashboard option B on for accountants.
- [x] Prototype checker: the new default, contrast in both themes, the rail and tab bar, reduced motion.
- [x] Recolour the logo files and favicon; copy them to the site.
- [x] Site: Signal tokens in `:root` and both dark blocks (kept identical); the shapes section in `Styles/app.css`.
- [x] Site: `SiteRail`, the top bar and the panel in `MainLayout`; `NavSection.Dashboard` and the item index; the floating `PhoneTabs` with its pill.
- [x] Site: the entrances, the disc and pill slide, and the theme reveal in the page script, all off with reduced motion.
- [x] Tests: nav markup (items per role, one `aria-current`, labels), the dark-block test, and any assertion on the old site bar.
- [x] Release build, the test suite and screenshots of the running site ([evidence](../../docs/delivery/evidence/2026-12-17-f02-f20-signal-dashboard.md)).
- [ ] The unslop audit after: not run. The exceptions to KR-15 (entrances on first render) and DEC-4 (the card shadow in light) are recorded in DESIGN.
- [x] Update DESIGN (Visual system rows, palette, shell), the prototype README, STATUS and the index.
- [ ] Owner walkthrough (G9).

Reference text sizes and icon look, 2026-12-17 (BD25):

- [x] Measure the reference's sizes and icons, and ask the owner about the typeface and the icons. Answers in the [spec](spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25).
- [x] Prototype: the `--fs-*` tokens and sizes; 1.7 px icon lines, sizes by place, and the redrawn chat icon.
- [x] Prototype checker: sizes and icons.
- [x] Site: the tokens and sizes in `Styles/app.css`; `Icon.razor` and its callers.
- [x] Release build, the test suite and the running site's sizes, icons and screenshots.
- [x] Update DESIGN (Typography, Shapes), the prototype and tools READMEs, STATUS and the [evidence](../../docs/delivery/evidence/2026-12-17-f02-bd25-sizes-icons.md).
- [ ] Owner walkthrough (G9).

Account menu and search in the top bar, proposed 2026-12-18 ([BD26](spec.md#account-menu-proposed-2026-12-18-bd26), [BD27](spec.md#search-in-the-top-bar-proposed-2026-12-18-bd27)):

- [x] Observe the demo's menu and search, and write the proposals and scenarios.
- [x] The owner approves BD26 and BD27, or changes them (2026-12-18: "go with your recommendations and build all three").
- [x] Prototype: the menu and the search form; checker checks.
- [x] Site: `SiteUser`, `TopSearch`, the `enhancedload` close and the styles.
- [x] Web tests; Release build and the suite; the running site's checks (2026-12-18; limits in the spec's results).
- [x] DESIGN, SDD, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

Icons-only rail and avatar-only account button, decided 2026-12-18 ([BD28](spec.md#icons-only-rail-and-avatar-only-account-button-2026-12-18-bd28)):

- [x] The owner's two instructions recorded.
- [x] Prototype: hidden rail labels, 60 px items, the avatar-only button; checker checks.
- [x] Site: the same in `app.css` and `SiteUser`.
- [x] Release build and the web tests; the running site.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

No breadcrumb on the workspace list, decided 2026-12-18 ([BD29](spec.md#no-breadcrumb-on-the-workspace-list-2026-12-18-bd29)):

- [x] The owner's instruction recorded.
- [x] Prototype and checker; site (`WorkFrame`, `app.css`); the web test.
- [x] Release build and the tests; the running site.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

Worm-style navigation indicator, decided 2026-12-18 ([BD30](spec.md#worm-style-navigation-indicator-2026-12-18-bd30)):

- [x] The owner's request recorded.
- [x] Prototype (`taxbuddy.css`, `slide()`) and nine checker checks.
- [x] Site: `app.css` only.
- [x] Release build and the tests; the running site sampled each frame.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

The chat + people logo, adopted 2026-12-18 ([BD31](spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)):

- [x] The owner's concept sheet recorded and redrawn as direction D: lockups, symbol, app icon, iOS PNG, favicon and a preview page.
- [x] Owner decisions BD31-O1 to O3: adopt D, the back bubble's colour, and a survey of similar marks (all as recommended, 2026-12-18; the survey found no close match).
- [x] "Copy this exactly" (the owner, 2026-12-18, with a second sheet): shapes, colours and letters measured from the sheet and redrawn; O2's charcoal replaced by the sheet's slate. Finished 2026-12-19.
- [x] Rollout as planned: the generator's adopted block, the five files and the iOS icon in both folders, and the apple-touch link.
- [x] Checker checks, a web test, the Release build and the suites; screenshots of the running site and the prototype.
- [x] DESIGN, the asset READMEs, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

Round avatar account button, decided 2026-12-18 ([BD32](spec.md#round-avatar-account-button-2026-12-18-bd32)):

- [x] The owner's picture and instruction recorded.
- [x] Prototype and two checker checks; site (`SiteUser`, `app.css`); the web test.
- [x] Release build and the tests; the running site.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

One title and entrance on every page, decided 2026-12-18 ([BD33](spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33)):

- [x] The pages surveyed, and the owner's two answers recorded.
- [x] Prototype and its checker checks; site (14 page files, `MainLayout`, `app.css`, `DeskTitle` removed); the two web tests.
- [x] Release build and the tests; the running site on desktop and phones, with reduced motion and after a move.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

Compact desktop, decided 2026-12-22 ([BD34](spec.md#compact-desktop-2026-12-22-bd34)):

- [x] The owner's choice recorded; prototype, checker, site (`app.css`).
- [x] Prototype checker, Release build and web tests; the running site.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

The owner's asset pack, decided 2026-12-22 ([BD35](spec.md#the-owners-asset-pack-2026-12-22-bd35)):

- [x] The pack kept as supplied; the adapted files in the prototype and the site; the generator, the checker and the web test.
- [x] Prototype checker, Release build and tests; overlay and dark favicon.
- [x] DESIGN, the asset READMEs, STATUS and the evidence.
- [ ] Owner walkthrough (G9).

The logo and name in the desktop header, decided 2026-12-22 ([BD36](spec.md#the-logo-and-name-in-the-desktop-header-2026-12-22-bd36)):

- [x] The owner's choice recorded; prototype, checker, site, web test.
- [x] Prototype checker, Release build and tests; the running site, scrolled and not.
- [x] DESIGN, STATUS and the evidence.
- [ ] Owner walkthrough (G9).
