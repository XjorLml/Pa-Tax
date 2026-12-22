# Tax Buddy UI and UX standards

**Authority:** visual and interaction standards. [PRD](PRD.md) owns feature scope. [SDD](SDD.md) owns technical implementation. Status: visual direction applied to the prototype under the user's delegated design brief, 2026-11-11 (then named Kuwenta); renamed Tax Buddy by the user's instruction, 2026-11-12. Palette chosen by the user, 2026-11-13: Paper & Forest. Applied to the application's directory and profile pages in F01, 2026-11-13. Identity chosen by the owner on 2026-12-16: A · Resibo, carbon indigo on receipt paper with Linaw the tarsier, which replaced Paper & Forest in the prototype and the site the same day ([F02 BD21](../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)). Toned down by the owner on 2026-12-17 to "Resibo, quiet": the same colours, logo and typeface on plain panels with one border, without Linaw or BD21's devices ([F02 BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22)). Product and release acceptance remain pending.

## Scope notice

Applies to the release 1 pages in the [SDD navigation table](SDD.md#navigation-and-screen-state):
- directory
- profile
- sign-in
- conversation list
- chat thread
- my profile editor
- account settings
- private client/added-accountant lists, service requests, checklists, progress and service documents ([F03](../specs/client-services/spec.md))

It is one responsive website, used in phone and desktop browsers.

The clickable [design prototype](../prototypes/README.md) uses Tax Buddy as its default direction. The user authorized executing a brief that delegates choosing the name, creating the logo and improving the prototype, and on 2026-11-12 instructed renaming the result from Kuwenta to Tax Buddy; [F02](../specs/brand-design-refresh/spec.md) records the scope and observable outcomes. The four earlier directions remain available for comparison and are preserved in [DESIGN-DIRECTIONS](../prototypes/DESIGN-DIRECTIONS.md). Behavior depending on D03–D06 and D18 remains a proposal. A prototype is not evidence of production accessibility or authorization to expand the feature scope.

## Visual system

| Role | Value / semantic resource | Rationale and verification |
|---|---|---|
| Brand identity | Tax Buddy: two overlapping speech bubbles, you in front in green with three white dots, your accountant behind in charcoal, beside a "Tax Buddy" wordmark in two tones ("Tax" charcoal, "Buddy" green), its outlines from Quicksand Bold. Shown at 161 × 36 CSS px at the top left of the desktop top bar, always in view (since 2026-12-22, [F02 BD36](../specs/brand-design-refresh/spec.md#the-logo-and-name-in-the-desktop-header-2026-12-22-bd36)), and in the footer; the symbol alone in the phone app bar and sign-in, and at the top of the rail until BD36. On iOS home screens, a 180 px PNG of the symbol on a green tile. [Assets and usage](../prototypes/assets/README.md). Domain remains PRD D01 | **Since 2026-12-22** the files of the owner's asset pack, adapted for use as images: the text as outlines, no background, the canvas cropped to the drawing ([F02 BD35](../specs/brand-design-refresh/spec.md#the-owners-asset-pack-2026-12-22-bd35)). **From 2026-12-18** the owner's "Chat + People" concept, adopted the same day and then copied from the owner's second sheet at their request, "copy this exactly" ([F02 BD31](../specs/brand-design-refresh/spec.md#the-chat--people-logo-adopted-2026-12-18-bd31)). It replaces the bubble-T and its drawn wordmark. A preliminary web survey of similar marks found no close match; it is not clearance ([record](delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md)). The prototype's history identities keep the bubble-T. **Before that**, the bubble-T, a round speech bubble with one square corner holding a solid T, was chosen by the user on 2026-11-18 from three proposals and applied to the prototype and the site the same day ([F02 BD12](../specs/brand-design-refresh/spec.md#logo-replaced-2026-11-18-bd12)). It replaces the ledger with a conversation corner and the lowercase wordmark of 2026-11-11 and 2026-11-12. Original vector paths, no downloaded font or artwork. Since 2026-11-19 the wordmark is filled outlines, not strokes, and the directory's decorative ledger illustration carries the same bubble in place of its old rectangular one. A preliminary web survey of similar marks and of domains was made on 2026-11-19 ([record](delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)); it is not clearance. No name/domain clearance or release approval claimed. **Since 2026-12-16 (BD21)** the same shapes are in Resibo indigo (`#3B3486` and ink `#1E1B3A`; lavender `#BDB5FF` on dark surfaces), and Linaw replaced the illustration. **Since 2026-12-17 (BD22)** the introduction has no illustration or mascot; the logo files and favicon are unchanged |
| Color | **Signal, since 2026-12-17 ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)):** charcoal ink and green on a light grey page inside a darker frame; near-black panels and a brighter green in dark. The main button is the ink pill (`pill`, `on-pill`), near-white in dark; green (`primary`) is for links, focus, the current item's mark and accents. Exact values below.<br>**A · Resibo, 2026-12-16 to 2026-12-17 (history):** warm receipt paper and carbon-indigo ink for text and the primary. Since 2026-12-17 (BD22) there is no shadow colour and no highlighter: BD21's lighter carbon and pink are gone from the site. Exact semantic values below. They are implemented in [identity.css](../prototypes/identity-directions/identity.css) (prototype) and `src/TaxBuddy.Web/Styles/app.css` (site). Paper & Forest, warm paper and forest green, was the palette until then | Signal is the owner's choice of 2026-12-17 ("Trelio shape and palette"), modelled on the Trelio demo's dashboard: ideas only, with Tax Buddy's own values, checked for contrast ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)). Resibo was chosen by the owner on 2026-12-16 from three identity directions ([F02 BD20](../specs/brand-design-refresh/spec.md#identity-directions-2026-12-16-bd20), [BD21](../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21), [BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22)). **Deviation (BD24):** the green primary shares its hue with success (`ok`); success states keep their icon and words, so colour is never the only signal. No brand hue is shared with danger or warning. Error and unread states keep text and icons; observed contrast belongs in the dated evidence |
| Shapes and devices | **Signal, since 2026-12-17 ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)):** on desktop the page is one panel with 32 px corners (`--r-panel`) in a 12 px frame (`frame`). The introduction, cards, the profile and panels have 24 px corners (`--r-lg`) and a hairline `border`, with one soft shadow in light (`--elev`) and none in dark; fields and small panels 12 px (`--r-sm`, `--r-md`). Buttons and chips are pills; the main button is the ink pill. Stat tiles are surface cards with muted labels. On phones the tab bar floats as one pill with the layer shadow. Signal replaces the corners and shadows below; the rest of BD22 still holds.<br>**Resibo, quiet, 2026-12-17 (BD22), before Signal:** plain panels with one 1 px `border` and no shadow (`--elev` and `--elev-hover` are `none`): the visitor's introduction, cards, the profile and its side cards, and workspace panels. Since 2026-12-17 ([F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23)), layers above the page keep one soft shadow, `--shadow` (`0 10px 30px`; 18 % ink in light, 50 % black in dark), as the prototype does: the bottom sheet, the toast and the chat's More menu. Inside a panel, items are separated by spacing or one rule, never a second box: the For accountants benefits sit in a plain grid, and the service request's "About" the client has one rule above it (the owner's choice of 2026-12-17). Interface symbols come from the line icon set: task status uses `check` and `circle`, and rating stars use `star`, filled. Since 2026-12-17 ([F02 BD25](../specs/brand-design-refresh/spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25)) the icons draw 1.7 px lines on a 24 px grid, as the reference does: 20 px by default, 21 px in the rail, 20 px in the tab bar, 18 px on the theme switch and in fields and banners, 16 px inline, 14 px in pills; `chat` is a rounded bubble with two text lines. They are our own drawings (the owner's "Restyle our own set"); the reference's are not copied. The line width is checked against the text beside it (unslop KR-11): the 1.7 px line reads evenly beside 11 px labels and 600-weight titles, and at 16 to 18 px it draws about 1.1 to 1.3 px. Corners come from the tokens: 6 px (`--r-sm`, `--r-md`) for fields, buttons and small panels; 8 px (`--r-lg`) for the introduction, cards, the profile and large panels; pills for chips. The introduction is one column, and on wide screens the search sits 24 px under the subtitle with no panel of its own. The visitor's introduction has no eyebrow, and its title, "Find an independent accountant.", has no width limit, so it sits on one line on wide screens; there is no balanced wrapping (the owner's choice of 2026-12-17). The eyebrow style, small tracked capitals, stays for the workspace introduction.<br>**BD21's devices, 2026-12-16 to 2026-12-17 (history):** a receipt introduction with a torn edge, carbon offset shadows, a pink highlighter swipe, rubber stamps for the eyebrow and statuses, and dashed rules. The prototype still shows them with Identity set to "A · Resibo, Linaw the tarsier (2026-12-16, toned down)" | Signal's shapes: the owner's choice of 2026-12-17. **Exception:** the soft card shadow in light departs from BD23's "shadows only for layers" (unslop DEC-4, KR-5), as the chosen Trelio shape has it; dark has none ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)). BD22: the owner's decision of 2026-12-17: "simple, clean and professional" ([F02 BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22)). Nothing moves: a card's hover changes its border colour only. BD21's record is in [its section](../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)
| Mascot | **None on the site since 2026-12-17 (BD22).** States show their icon in its circle, and sign-in shows the app symbol, as before BD21. The component, its drawings and their tests were removed.<br>**Linaw** (BD21, 2026-12-16 to 2026-12-17), a chibi Philippine tarsier ([character brief](../prototypes/identity-directions/resibo/character-brief.md)), stays in the prototype as history: on the [identity-directions page](../prototypes/identity-directions/index.html) and with Identity set to "A · Resibo, Linaw the tarsier (2026-12-16, toned down)", where it showed in the visitor's introduction, at sign-in and in states, never on cards, profiles, threads or workspace content | The owner's decision of 2026-12-17: "remove the mascot from the site" ([F02 BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22)). While it was on the site it was decorative (`alt=""`, `aria-hidden="true"`) and every state kept its heading and text |
| Typography | One typeface: Quicksand, a rounded sans chosen as the closest match to the logo's drawn letters, for headings, body and controls. Fallbacks: Segoe UI, then the system sans. Weights: body 500, labels and buttons 600, headings 700. **Sizes since 2026-12-17 ([F02 BD25](../specs/brand-design-refresh/spec.md#reference-text-sizes-and-icon-look-2026-12-17-bd25)), the reference's scale as tokens `--fs-*`:** body 14 px; secondary text 12.5 px; buttons and controls 13.5 px; pills 12 px; tab and rail labels 11 px; section and card titles 17–22 px; page titles and the introduction's title `clamp(28px, 2.6vw, 38px)`, and from 760 px `clamp(26px, 2.2vw, 32px)` since 2026-12-22 ([F02 BD34](../specs/brand-design-refresh/spec.md#compact-desktop-2026-12-22-bd34)); inputs 16 px so phones don't zoom. Before BD25: body 15 px, supporting text 12–14 px, section headings 24–30 px, hero 31–52 px. Paragraphs use `text-wrap: pretty` so a paragraph doesn't end on one short word; headings wrap normally ([F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23)) | Set by the user on 2026-11-19 ("stick to one font style used in the logo"; [F02 BD13](../specs/brand-design-refresh/spec.md#one-typeface-2026-11-19-bd13)). It replaces Georgia serif headings with a Segoe UI body, and ends the earlier rule of system fonts with no downloads: the site and the prototype each serve two local font files (56 KB together), with no request to another site. Quicksand is under the SIL Open Font License 1.1; the licence file sits beside the fonts. On 2026-12-17 the owner took the Trelio reference's sizes but kept Quicksand ("Sizes only, keep Quicksand"; BD25). The logo is still drawn paths and does not use the font. Browser zoom and screen-reader acceptance remain TP06 |
| Layout | Spacing 4/8/12/16/24/32/48 px; 1040 px content including 32 px side padding; two desktop card columns. Container breakpoints 760/480 px, compact phone chrome at 420 px. Controls take their height from `--hit`: 44 px on phones and touch screens, 36 px on desktop from 760 px since 2026-12-22 ([F02 BD34](../specs/brand-design-refresh/spec.md#compact-desktop-2026-12-22-bd34)); small buttons 4 px less. Before that, buttons were 44 px on every screen | Narrow widths are observations, not closure of D15. Fixed device frames are prototype controls, not a production layout requirement |
| Motion | **Since 2026-12-17 ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)):** the page's content rises in (16 px over 600 ms, `--ease`) on every page load and after a move to another page; cards and tiles follow 60 ms apart, all in by 300 ms. Since 2026-12-18 ([F02 BD33](../specs/brand-design-refresh/spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33)) the information, legal, review, report and account pages do the same, part by part; until then most of them rose as one block. After an enhanced move the rail's disc and the phone tab bar's pill stretch and snap to the new item: since 2026-12-18 ([F02 BD30](../specs/brand-design-refresh/spec.md#worm-style-navigation-indicator-2026-12-18-bd30)) the leading edge arrives in 220 ms, so the mark spans the items between, and the trailing edge follows in 400 ms; until then they slid over 450 ms. A full load shows them in place. The theme switch reveals the new theme as a circle from the switch over 500 ms where the browser has view transitions. The navigation, the bars and the footer don't move. Before BD24: pressed, loading and sending feedback only. Since 2026-12-17 ([F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23)) pressing a button, icon button or chip scales it to 0.96 over 140 ms, and the phone "How it works" chevron turns down when open; with reduced motion neither moves. BD21's pressed carbon shadow went with BD22 | Respect the browser's reduced-motion setting: with it, nothing rises, slides or scales. **Exception:** the entrance on first render departs from unslop KR-15 by the owner's choice of 2026-12-17 ("Interaction + page-load entrances"). It is CSS, so it also plays without script. Known limit: a form that loads the page again (the site's forms are not enhanced) plays it again |
| Theme | Follows the device (System) until a person chooses. Since 2026-11-23 ([F02 BD14](../specs/brand-design-refresh/spec.md#theme-toggle-in-the-header-2026-11-23-bd14)) there is one icon button, always in the header: after Sign in or the account link in the site bar, and at the end of the phone app bar. It shows a moon ("Switch to dark theme") in a light theme and a sun in a dark one, and pressing it stores the choice | The user's instruction of 2026-11-23, in the prototype and the site; it replaces the footer switch of BD09/BD10 and its recorded deviation. Since BD24 the switch sits in the desktop top bar; with script, view transitions and motion allowed it changes the theme in place with a circle reveal and keeps focus on the switch, and otherwise the form loads the page again as before. Before that, from 2026-11-16, Light, Dark and System were toggle buttons in the footer ([F02 BD09](../specs/brand-design-refresh/spec.md#theme-switch-in-the-application-2026-11-16)) |

Centralize the variables in one stylesheet. Decided on 2026-11-11: Tailwind CSS for styling, with these variables as its theme and no component library ([SDD](SDD.md#technology-stack)). Document exceptions instead of allowing each page to invent colors, spacing, and status symbols.

### Tax Buddy palette

Signal, since 2026-12-17 ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)). Implemented in `src/TaxBuddy.Web/Styles/app.css` (site) and the prototype's [identity.css](../prototypes/identity-directions/identity.css) "Signal":

| Semantic token | Light | Dark |
|---|---|---|
| `frame` (desktop page frame) | `#CFD1CD` | `#4B4C4D` |
| `app-bg` | `#EDEEEC` | `#0A0A0A` |
| `surface` / `hero` | `#FCFCFB` | `#262626` |
| `surface-2` | `#F2F3F1` | `#303030` |
| `text` | `#141614` | `#F5F5F4` |
| `muted` | `#575E57` | `#ADADAB` |
| `primary`, `link`, `focus` | `#157A3B` | `#2BC864` |
| `primary-strong` (hover) | `#0F6630` | `#52D583` |
| `on-primary` | `#FFFFFF` | `#0B0D0B` |
| `pill` / `on-pill` (main button, current item) | `#141614` / `#F6F7F5` | `#F6F6F4` / `#0B0B0B` |
| `primary-soft` / `on-soft` | `#E1F3E7` / `#0F5A2B` | `#1F3A29` / `#BDF1CF` |
| `border` (decorative) / `ctl` (input edge) | `rgba(10,14,10,.09)` / `#767D76` | `rgba(255,255,255,.08)` / `#8C8C8A` |
| `danger` / `danger-soft` | `#B3261E` / `#FBE9E7` | `#FF8F86` / `#3D2321` |
| `warn` / `warn-soft` | `#8A5A00` / `#FBF0D6` | `#F6C35B` / `#3A3020` |
| `ok` / `ok-soft` | `#1D7A45` / `#E2F3E8` | `#6FE3A0` / `#1F3A29` |

The avatar tones `t1`–`t3` are `#DDECD9`, `#F5E2D3` and `#DCE6F2` (dark `#2C4232`, `#4A372B` and `#2B3A4C`). `--elev` is one soft shadow in light and none in dark; `--shadow` stays for layers above the page. Since BD31 the logo has its own colours, a deliberate exception to these tokens; since BD35 they are the owner's asset pack's: front bubble and "Buddy" `#245C46`, back bubble and "Tax" `#1F2937`, white dots; on dark surfaces `#35A879` for the front bubble and "Buddy", `#F8FAFC` for the back bubble and "Tax", dots `#0B0F14`. Use them in the logo only. Each has at least 4.4:1 on the site's surfaces. From BD31 to BD35 they were the concept sheet's `#166D52`, `#3A4F60` and `#20343A`, with `#A1F4D0`, `#BFF5DF`, `#EAF4F0` and `#29CE7B` on dark surfaces. The favicon switches to the dark pair with the browser's colour scheme.

**A · Resibo, 2026-12-16 to 2026-12-17 (history)**, from [F02 BD21](../specs/brand-design-refresh/spec.md#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21)), quiet from 2026-12-17 ([BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22)) until Signal. The prototype still shows it with Identity set to "Resibo, quiet (2026-12-17, before Signal)":

| Semantic token | Light | Dark |
|---|---|---|
| `app-bg` | `#F3EDE1` | `#14122A` |
| `surface` | `#FFFDF8` | `#1C1A36` |
| `surface-2` | `#EFE8DA` | `#27244A` |
| `text` | `#1E1B3A` | `#EEEBFA` |
| `muted` | `#5B5772` | `#B5B0CF` |
| `primary`, `link`, `focus` | `#3B3486` | `#BDB5FF` |
| `primary-strong` (hover) | `#2C2668` | `#D3CDFF` |
| `on-primary` | `#FFFFFF` | `#1A1640` |
| `primary-soft` / `on-soft` | `#ECE9F8` / `#2C2668` | `#2E2A5A` / `#DCD8FF` |
| `border` (decorative) / `ctl` (input edge) | `#E2DACB` / `#8A8499` | `#38345E` / `#807AA6` |
| `danger` / `danger-soft` | `#B3261E` / `#FCEAE8` | `#FFB4A9` / `#40251F` |
| `warn` / `warn-soft` | `#8A4A12` / `#FCEBD9` | `#F5BE8A` / `#3F2A18` |
| `ok` / `ok-soft` | `#2D6A3E` / `#E3F1E5` | `#A8D8A8` / `#20362A` |
| `hero` | `#FFFDF8` | `#1C1A36` |

Removed from the site on 2026-12-17 (BD22): `hero-art` (unused since BD21 removed the art box), and BD21's `carbon`, `carbon-strong`, `hl`, `on-hl` and `rule`. The prototype's Resibo token block, shared by the quiet and the history identities, still holds them for the history option. The avatar tones `t1`–`t3` are `#ECE9F8`, `#FCE3EC` and `#F3EAD6` (dark `#2E2A5A`, `#47243C` and `#3A3222`).

**Paper & Forest, 2026-11-13 to 2026-12-16 (history).** The prototype still shows it with Identity set to "Paper & Forest (before 2026-12-16)":

| Semantic token | Light | Dark |
|---|---|---|
| `app-bg` | `#F7F7F2` | `#111C18` |
| `surface` | `#FFFFFF` | `#192720` |
| `surface-2` | `#ECEFE8` | `#24352B` |
| `text` | `#1E332C` | `#EEF1E7` |
| `muted` | `#556259` | `#B3C0B3` |
| `primary`, `link`, `focus` | `#245C46` | `#B7D8A4` |
| `on-primary` | `#FFFFFF` | `#162D20` |
| `primary-soft` / `on-soft` | `#E5EEE4` / `#254C36` | `#2B402C` / `#D8EACD` |
| `border` (decorative) / `ctl` (input edge) | `#D7DED4` / `#7C8B80` | `#3A4D3F` / `#7E9383` |
| `danger` / `danger-soft` | `#A32925` / `#FCEBE9` | `#FFB4A9` / `#40251F` |
| `warn` / `warn-soft` | `#745010` / `#FAEED4` | `#ECCC8D` / `#3D321C` |
| `hero` / `hero-art` | `#E9EDE1` / `#D9E1CD` | `#223328` / `#304631` |

Palette proposals, 2026-11-12: the prototype's Palette control also offers Ink & Ledger Blue, Lagoon Teal, Plum & Blush and Marigold & Charcoal for comparison ([F02 BD08](../specs/brand-design-refresh/spec.md#palette-options-2026-11-12), [DESIGN-DIRECTIONS](../prototypes/DESIGN-DIRECTIONS.md#palette-options)). On 2026-11-13 the user chose Paper & Forest ("for pallete go for paper and forest"). The four proposals stay in the prototype stylesheet as history and are not used by the application; since 2026-12-16 the Palette control applies only under Paper & Forest. Identity directions B · Kaya Natin and C · Kalasag (BD20) stay in the prototype as proposals, not chosen.

### Stack and component mapping

The prototype uses plain CSS as a buildless design artifact. At scaffold, map the semantic roles above to Tailwind theme values and reusable Razor components: SiteHeader, BrandMark, DirectorySearch, AccountantCard, ProfileSummary, ContactPanel, MessageComposer, StatusBanner and SiteFooter. Component names are planning labels, not existing source. Keep public directory/profile HTML suitable for static rendering and the chat/editor boundary as defined in SDD; adding JavaScript interactivity here does not change those application contracts. Reuse SVG assets from `wwwroot` without an image service or component library.

As built in F01, 2026-11-13 ([evidence](delivery/evidence/2026-11-13-f01-browse-accountants.md)):
- **Tokens:** the palette table above is the only colour source, in `src/TaxBuddy.Web/Styles/app.css`. Tailwind 4's own colour palette is switched off, so a class such as `bg-surface` or `text-muted` must name a semantic role. Dark mode follows the browser's `prefers-color-scheme` setting unless the visitor chose a theme. Since 2026-11-16 (F02 BD09) the server writes `data-theme="light"` or `"dark"` on `<html>` for a chosen theme. The stylesheet holds the dark values twice, once for the browser setting and once for a chosen dark, and a test keeps the two identical. Tailwind's `dark:` variant follows the same rule.
- **Breakpoints:** 480 px (`sm`) and 760 px (`md`), as in the layout row above, plus 1040 px for the content width.
- **Razor components:** `BrandLogo` and `BrandIcon` (both files written; the stylesheet shows the one for the current theme, without script), `ThemeToggle` (the header's theme icon in `SiteUser` and `PhoneBar`, F02 BD14; it replaced the footer's `ThemeSwitch` on 2026-11-23), `SiteUser`, `PhoneBar` and `PhoneTabs` (the prototype's shell pieces, placed by pages through Blazor sections, BD10; `DeskTitle`, the desktop heading band, was one until [BD33](../specs/brand-design-refresh/spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33) on 2026-12-18), `Icon` (the prototype's line icons, hidden from screen readers), `SeoHead` (title, description, canonical address), `StateMessage` (empty, no match, unavailable and error states, each with an icon in a circle; Linaw took the icon's place from F02 BD21 until BD22, when `Mascot` was removed), `AccountantCardItem` (one link per card, covering the whole card) and `Pager`. The layout supplies the header, skip link and footer.
- **The directory form's source order matters:** text box, service menu, Search, then service buttons. Comments in `Styles/app.css` and the SDD explain why.
- **Grid columns on the hero use `minmax(0, 1fr)`,** so the search form fits at 320 px.

**Aligned to the prototype in F02 BD10 (2026-11-16):**
- **Directory:** the `heroHTML` hero (heading, arched illustration with "People behind the numbers"; since 2026-12-16, BD21, the receipt introduction with Linaw; since 2026-12-17, BD22, a plain panel with no eyebrow, the title "Find an independent accountant." and the search under the subtitle), 6 px service buttons, and the trust line "You only sign in when you send a message".
- **Cards:** `cardHTML` cards with tone-coloured avatars, 4 px tags and "Read their story".
- **Profile:** the `profileBodyHTML` layout. A breadcrumb (desktop), summary chips (years, services), sections, a services list and timeline. The contact card has an accent border and Message first. A credentials note card. On phones, a fixed Message bar.
- **Deviations:** none left for the profile's parts: "Report this profile" came with R15 (F10, 2026-11-18), and the viewer-specific Message action with BD11. Highlights came with R12 (F08, 2026-11-17); the rating line, reviews and the "Highest rated" sort with R13 and R14 (F09, 2026-11-17), when the credentials note got "read the reviews" back. Email, phone and website stay links.

**Checked against the prototype again in BD11 (2026-11-18, the user's instruction; [evidence](delivery/evidence/2026-11-18-prototype-alignment.md)).** Three read-only audits compared every built page with its render function. These unrecorded differences were then changed to match the prototype:
- **Shell:**
  - The site bar runs the full width with 32 px sides.
  - "Find an accountant" is current on profiles too.
  - The footer logo is full size.
  - The phone directory app bar shows the symbol with "Tax Buddy" in the typeface at weight 700.
- **States:** state messages are the prototype's `.state` block (a circled icon and an 18 px heading, no card).
  - Page not found: "We couldn't find that page" in a "Page not found" panel.
  - Error: "Something went wrong on our side" with the support code in bold and "Back to the directory".
  - Missing profile: "The accountant may have removed their profile, or the link is wrong." with "Back to directory".
- **Phones:**
  - Info, error, not-found and review pages lose their panel, and the title is only in the app bar.
  - On the profile there is no card, and Contact is a plain section.
  - The Message bar carries its hint.
  - The editor's Save sits in a bar at the bottom.
- **Directory:**
  - Signed-in users get the plain "Find an accountant" hero.
  - Visitors get "How it works": a toggle on phones and steps after the results on wide screens. Since 2026-12-17 the phone toggle shows a chevron that turns down when open ([F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23); the owner's choice).
  - The eyebrow, heading and meta sizes follow `taxbuddy.css`.
  - On phones the search fields sit on the hero.
  - Card summaries are muted and cards have the soft shadow.
- **Profile:**
  - The owner sees "This is your public profile. Edit profile", and other accountants "You're signed in as an accountant. Only clients can start chats."
  - A client with a chat gets "Open chat"; other clients get "It's free to send a message. Ask about pricing in the chat."
  - The name is 34 px on phones too.
- **Other pages:**
  - The review page's states sit in the panel under the "Write a review" title (inside the panel until BD33, 2026-12-18).
  - The report page says "Sign in to send a report" and its "Reason" legend is for screen readers.
  - The legal pages' section headings are 24 px, and the draft note has no icon.
  - Account says "My profile and portfolio".
  - Sign-in names the accountant ("Sign in to send your message to Nina.") and says "Go to directory" when already signed in.
  - The register agreement box has the prototype's spacing.
- **Chat:**
  - Visitors to `/chats` on wide screens see the two panes.
  - The block dialog is a centred box at every width.
  - "Blocked. They can't message you." and "Unblocked." show as a line.
  - The thread title is 18 px, and message ideas use the 12 px chip style.

**Kept and recorded as deviations in BD11:**
- **The footer** shows on every page, including the desktop single pages (R16: legal links reachable from every page).
- **Sign-in:**
  - There is no "Redirecting to Google…" step: the form posts straight to Google. Since 2026-12-04 (F18, D36) its button shows "Redirecting to Google…" with the spinner while the post is on its way.
  - The draft isn't quoted, because it lives in the tab, not on the server.
- **Legal pages:** Privacy has "Cookies" and Terms "Your account" sections, which describe what F04 does. Superseded on 2026-11-21 by F11: both pages now carry the full approved text in the long-document layout (row "Information pages" below).
- **The profile editor's failure line** reads "we couldn't reach the server", because it is a static form.
- **Chat:**
  - A visitor's `/chats/{id}` shows a single sign-in state.
  - Blocking has failure lines that the prototype lacks.
- **Reports:**
  - The report page names the item ("Nina Ocampo's profile") and has "You can't report your own …" and "You've already reported this" states.
  - "Choose a reason." sits under the chips.
- **A blocked client's profile** says "You can't review {first}." (BR19).
- **The search box's × clear button** needs script; the "Clear" link in the meta row replaces it.
- **"How it works"** says "Sign in with Google first." (it names the providers the site offers; Microsoft is archived, so it stays "Google" where the prototype says "Google or Microsoft"). It ends with "Are you an accountant? See how listing works", in the phone toggle and the wide-screen section, as in the prototype; that line was left out until the For accountants page (R17) existed, and joined on 2026-11-24.
- **State headings** are the page's h1 where the state is the whole page; they look the same as the prototype's h2.

Directory pages lead with a short introduction and labelled search, followed by comparable cards. The visitor's introduction is words and search only, never fabricated statistics or portraits (since 2026-12-17, [F02 BD22](../specs/brand-design-refresh/spec.md#resibo-quiet-2026-12-17-bd22); from 2026-12-16 it showed Linaw, the decorative mascot, and before that an original ledger illustration on wide screens). Cards show initials, career title, rating/count, location/experience, services, summary and profile action in a consistent order. Profiles keep a clearly separated contact panel; mobile keeps its contact action below the scrolling content. Serif display type is limited to brand/headings; controls, forms, messages and dense facts stay in the body face.

## Screen and component states

This table says which states each screen has. How a loading, busy or failed state looks and when it shows is in [Loading and busy feedback](#loading-and-busy-feedback) (Proposed, 2026-11-25).

| Component / workflow | States to design | Observable behavior |
|---|---|---|
| Directory list and search (R01, R02) | Ready, empty directory, no match, load error | A static page with a plain search form ([SDD](SDD.md#navigation-and-screen-state), C03 resolved 2026-11-12): search and the service menu apply when the form is submitted, and on wide screens each service button submits it at once. Sort and page are links. Search, service, sort and page live in the address, so Back and shared links keep them. No in-page loading state, and the prototype's brief placeholder stands in for the page load. A full page load (first visit, reload, Search) shows the browser's own indicator. Links inside the site use Blazor's enhanced navigation and currently show no indicator; see [F01 polish P1](../specs/browse-accountants/tasks.md#polish-follow-ups). Cards look the same to every viewer. Empty and "no match" use different messages. A failed load is an error with a retry, never an empty list. **Pager, since 2026-12-04 ([F02 BD18](../specs/brand-design-refresh/spec.md#directory-pages-numbered-pager-2026-12-04-bd18), prototype and site):** numbered pages between Previous and Next, which sit at the row's edges and are dimmed at the ends. The current page is a ringed pill, and "Accountants 7–12 of 23" sits below. Phones show arrows and the first, current and last page. Every number is a plain link with the search, filter and sort; the page draws the wide and the phone numbers, and the stylesheet hides one set. Until then it was Previous, "Page 2 of 4" and Next, kept as "Before" on the options page (`opt=pager-current`). **Deviation:** the ring uses `--primary`, which equals the prototype's `--primary-edge` in Paper & Forest. **Asked to wait (F19, 2026-12-07):** an address past its request limit sees, where the results go, the prototype's state block with the info icon, "You're searching quickly", "Wait a moment and try again." and a primary Try again that repeats the same search; the search form above keeps what was typed. The prototype has no such state; the block is its `stateHTML`, placed where the load error goes, and the words follow the chat's "You're sending messages quickly" (F07) |
| Profile (R03) | Ready, not available (removed or malformed link), error | Contact details and services are readable without sign-in. A "Message" action is shown to everyone; visitors are taken to sign-in first and returned afterwards. The contact email, phone and website are links on the site (since F01; the prototype shows them as text); on phones each contact row is 44 px tall and its link fills it ([F02 BD23](../specs/brand-design-refresh/spec.md#unslop-audit-fixes-2026-12-17-bd23), 2026-12-17) |
| Sign-in (R04) | Choose provider, redirecting, cancelled, failed, choose role | Cancelling at the provider returns to the previous page. Built in F04 and aligned to the prototype's `signinHTML` in BD10 (2026-11-16): a centred card with the symbol, "Welcome to Tax Buddy", a lead that depends on where the visitor is going, "Continue with Google", a red banner for a failure and a notice when Google isn't set up. The role step has the agreement box, then two large choice buttons. Microsoft was built in F15 (2026-11-23) and archived the same day by the owner ("Google sign-in is enough"): the page shows only "Continue with Google", and the failure line, the footnote, the page description and the help name only Google. **Deviations:** the prototype's "Continue with Microsoft" button and "Google or Microsoft" wording are left out, by the owner's decision. Since 2026-11-24, at the owner's request, "Continue with Google" starts with Google's standard four-colour "G" (`GoogleMark`, 18 px, 10 px from the text, `.btn-provider`); the prototype's button has no mark. Google's sign-in branding rules ask for the mark unchanged, so it keeps Google's own colours in both themes instead of the site's tokens, and it is hidden from screen readers because the text names Google. The choices aren't disabled until the box is ticked (that needs script); the server asks for the tick instead, and the page says "Tick the box, then choose". **Asked to wait (F19, 2026-12-07):** an address past its sign-in limit returns to this page with "Too many sign-in attempts. Wait a moment and try again." in the prototype's `banner warn inline` with the info icon, above the button, which stays. The prototype has no such state. **Fixed the same day:** the prototype's class name `inline` is also a Tailwind utility (`display: inline`), so on the site the failure banner had lost its box since it was built, with the icon alone above the words; the stylesheet now keeps `.banner.inline` a flex box |
| Profile editor (R05) | Pristine, draft, validation error, saving, failed, saved, changed elsewhere | Edits are never cleared by a failure. Leaving with unsaved changes asks for confirmation. Built in F05 as a static form and aligned to the prototype's `editorParts` in BD10 (2026-11-16): titled "Create your profile" until listed; a status pill with "View public profile"; a listing checklist with a meter and "Add: …" links; "Fix these before saving" with links to fields; fieldsets About you, Experience (rows), Services (rows with a dropdown), Contact details; markers "(needed to be listed)"; a save status line; Save. **Deviations:** the portfolio fieldset came with R12 (F08); no leave confirmation or live disabling of the end month (they need script); until 2026-12-04 no "Saving…" spinner, which the page script has added since (F18, D36); the stale-save warning has no prototype counterpart and uses the error-summary style; on phones Save sits in a bar at the bottom of the form (BD11); the failure line says "we couldn't reach the server". **Preview beside the form (2026-11-25, [F02 BD16](../specs/brand-design-refresh/spec.md#my-profile-preview-beside-the-form-2026-11-25-bd16), F05 PE09):** the user chose the design in the prototype, then had it built the same day. From 860 px the page widens and a panel right of the form shows "Your card in the directory": the directory's own card as last saved, "As last saved. Changes show here after you save." and View public profile, or "Not listed yet…" before listing. Below 860 px and on phones the same content is in a closed "Preview your directory card" disclosure above the form. **Deviations:** a media query instead of the prototype's container query; the panel sticks 16 px below the window's top; when the card can't be read, the panel says so (no prototype state) |
| Account (R04, R05) | Visitor, client, accountant | Built in BD10 from the prototype's `meHTML`: an avatar card with the name and "Accountant · Signed in with Google" (or "Client · …") and the picture pencil (R24, below), then one menu, in the prototype's order: the workspace row, "Clients and service work" for an accountant or "My accountants and service progress" for a client, with "Private checklists, shared updates and service documents", linking to `/workspace` (F03, added 2026-11-24); for an accountant, My profile and portfolio (with Listed or Not listed yet); Email notifications (F14); Sign out. A separate menu holds the red Delete account (F12). For visitors, "You're browsing as a visitor" with Sign in. **Deviations:** the accountant's "My reviews" row is left out by the user's choice in F09 (2026-11-17), confirmed on 2026-11-24. When the listing can't be read, the profile row says "Status unavailable right now", which the prototype has no state for. Until 2026-11-24 the rows for unbuilt features were left out: service work until then, email settings until F14 and delete account until F12. **Client details (F17, R25; built 2026-11-25 from the prototype's design B, [F02 BD15](../specs/brand-design-refresh/spec.md#client-details-on-account-2026-11-25-bd15)):** a client's "Your details" card under the avatar card shows phone, city and business ("Not added" when empty) with Edit details. `/account?edit=details#details` turns the card into the form: About you (name, phone, city, and the email not editable), Your business (name, type, industry), a sharing line naming the accountants with a service (since 2026-12-03 also those the client has an unblocked conversation with; with none, "Shared with the accountants you message or request a service from.", [F17 CD09](../specs/client-details/spec.md#acceptance-scenarios)), a note not to add a TIN, and Save details and Cancel. A refused field gets its message below it and a red border, with everything typed kept. After a save the card says "Saved. The accountants you contact see these details." **Deviation:** the prototype moves focus to the card's heading after Edit, Save and Cancel, which needs script; the static site uses the `#details` fragment instead |
| Avatars and profile pictures (R24) | Picture, initials (default); picture panel closed, open, result, upload not set up | Added 2026-11-16 ([F06](../specs/profile-pictures/spec.md)): one `Avatar` component everywhere. It shows the picture, cropped to fill the prototype's avatar shape and size, or by default the initials on one of the prototype's three tones (`t1` to `t3`, chosen from the name). Always decorative (`alt=""`), since the name is shown beside it. **Changing it, since 2026-11-19 ([PP10](../specs/profile-pictures/spec.md#pick-preview-save-2026-11-19-pp10), prototype `meCardHTML`, design E):** the Account avatar and the editor's About you avatar carry a round pencil badge, 28 px on a 72 px avatar, labelled "Change profile picture". On Account the pencil opens the device's file chooser. The chosen photo shows in the avatar as a preview, with "Preview. Not saved yet." and "Save" and "Cancel" beside it under the name; nothing is stored until Save. When there is a picture, a "Remove picture" link sits under the name. Results show as a banner under the name card: green for done, red for a problem. A wrong file type or a file over 5 MB is refused before the preview, with the same words the server uses. The editor's pencil goes to Account. **Without script ([PP09](../specs/profile-pictures/spec.md#pencil-on-the-picture-2026-11-19-pp09), design A):** the pencil is a plain link to `#picture`, which shows a "Profile picture" panel under the name card: a file picker with a 44 px button, "Upload picture", a hint (types, 5 MB, cropping, location removed, who sees it), "Remove picture" when there is one, and "Close". **Deviations:** the prototype keeps the picture only in the page. The site's script is a small addition on top of the static page ([SDD](SDD.md#render-modes)); when upload isn't set up the site shows no pencil and an open panel saying so. **Not chosen:** one-tap upload, a small menu and a separate page stay in the prototype's "Picture design" control for comparison ([options](../specs/profile-pictures/spec.md#picture-design-options-2026-11-19)). Earlier designs: 2026-11-16 to 2026-11-18, an always-open "Profile picture" card on Account and a "Change picture" text link in the editor, when the prototype had no picture upload; 2026-11-19, the panel alone (PP09) |
| Site shell | Desktop, phone | **Since 2026-12-17 ([F02 BD24](../specs/brand-design-refresh/spec.md#signal-charcoal-and-green-rail-navigation-and-motion-2026-12-17-bd24)):** from 760 px the page sits on one panel in a frame. On its left the **rail**: one pill group of items (the symbol sat above them until BD36), each an icon (with its label under it until 2026-12-18; since [BD28](../specs/brand-design-refresh/spec.md#icons-only-rail-and-avatar-only-account-button-2026-12-18-bd28) the label is hidden on screen and stays as the link's name for screen readers, in a 60 px item): Dashboard for accountants (F20), Accountants, Chats with the unread count, and for a signed-in user Clients or My accountants. The current item's icon sits on an ink disc that slides to the new item after an enhanced move; the rail stays in view while the page scrolls. Above the page the **top bar**: the account pill (avatar and name, a green ring when current), or "For accountants" and "Sign in", then the theme switch. **Since 2026-12-22 ([F02 BD36](../specs/brand-design-refresh/spec.md#the-logo-and-name-in-the-desktop-header-2026-12-22-bd36)):** the top bar spans the panel above the rail and the page and sticks to the top of the window while the page scrolls, with the rail under it; it starts with the logo and name, 161 × 36, a link to the directory ("Tax Buddy home"), its symbol centred over the rail's items, so the owner's "icon and app name" stay in the upper left corner at every desktop width. Keyboard order: the logo, the search, the account, the theme switch, then the rail. **Since 2026-12-18 ([F02 BD26 and BD27](../specs/brand-design-refresh/spec.md#account-menu-proposed-2026-12-18-bd26)):** the pill is a button with a chevron that opens the **account menu**; since BD28 the same day it shows the avatar without the name, which stays for screen readers. Since [BD32](../specs/brand-design-refresh/spec.md#round-avatar-account-button-2026-12-18-bd32) the same day the button is the avatar itself, a 48 px circle with no pill, and the chevron sits on a 20 px disc over its lower right edge; Account rings the circle in green. The menu is the browser's popover under it: the name and role, then Account, My profile and portfolio (accountants), Help and Sign out, 44 px rows, the current page in the link colour. It fades and drops 4 px in 140 ms, rotates its chevron, takes the layer shadow, and only appears with reduced motion. Without popover support the pill stays the link to Account. At the top bar's left, on every page but the directory and from 900 px, a **search field** ("Name, city or service", 48 px, 16 px text) sends its words to the directory's search. "My accountants" shows the client's count of services with news (F21), as Chats shows unread chats. **Phones:** the app bar as before, and on top-level screens a floating pill tab bar whose current tab sits on a sliding ink pill: Dashboard, Chats, Clients and Account for accountants; Accountants, Chats, My accountants and Account for clients; Accountants, Chats and Sign in for visitors. The current item follows the same map (`NavSection`), with Dashboard current on `/dashboard`. "Find an accountant" is now "Accountants" in the rail. **Page titles, since 2026-12-18 ([BD33](../specs/brand-design-refresh/spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33)):** every desktop page with a title of its own has it on the page in the dashboard's size (28 to 38 px), above its panel or column and under any Back link. The thin heading band is gone. Sign-in and registration keep their card's heading, and the chat panes their heads.<br>**Before BD24 (history):** aligned to the prototype's `desktopShell` and `phoneShell` in BD10, with links added as their features were built. **Site bar:** the logo, "Find an accountant", "Chats" with the unread count (F07), and for a signed-in user "Clients" or "My accountants" (F03, 2026-11-23). On the right: the avatar and name linking to Account, or for visitors a ghost "For accountants" (F13, hidden below 900 px) and a primary "Sign in"; then the theme switch as an icon (BD14, 2026-11-23). **Current item** (since 2026-11-24, the prototype's map, `NavSection`): "Find an accountant" on the directory and profiles; Chats on every chat page; Clients or My accountants on the workspace, client, service and Request a service pages; the account link on Account, the profile editor and Delete account. Nothing is current on the review, agree, report, sign-in and information pages. Until then Request a service and the review page marked "Find an accountant", the client and service pages marked nothing, and the agree page marked the account link. **Phones:** an app bar (back arrow and title, or on the directory the symbol and "Tax Buddy") and, on top-level screens, a bottom tab bar: Accountants, Chats, then Clients or My accountants and Account when signed in, or Sign in. Desktop single pages have a heading band. **Deviation:** the footer shows on every page, phones and desktop single pages included (R16); its theme switch moved to the header on 2026-11-23 (BD14). Until 2026-11-24 this row said Clients and "For accountants" would join when built; both had joined by 2026-11-23 |
| Accountant dashboard (R26, F20) | Listed, not listed (or no profile), with work, quiet sections, failed load; visitor, client | **Built 2026-12-17 ([F20](../specs/accountant-dashboard/spec.md))** from the prototype's option B (`dashB`, D38): four number tiles linking to their sections, then Your listing, New requests, Services (grouped), Messages and Reviews. A visitor is asked to sign in; a client is sent to My accountants. A failed load says so with Try again and shows no partial numbers. Dashboard is the accountant's first rail item and phone tab (BD24). Deviation: Accept and Decline post to the service page's forms and land there |
| Conversation list (R07) | Loading, ready, empty, error, signed out | Unread conversations have a badge with text, not color only. **Built in F07** from `convListHTML` in the prototype's panes: "1 new" badges, "You:" previews, Manila times; "Chats" in the navigation shows a count read as "unread" by screen readers. Since 2026-11-24 an accountant's list starts with the prototype's note, "New client messages are also emailed to you." or "Email notifications are off.", with "Change" linking to Account (R08, built in F14; left out until then). The note is left out when the setting can't be read |
| Chat thread (R06, R07) | Loading, ready, sending, sent, failed (retry), outcome unknown (checking), connection lost | Unsent text stays in the input field. Each message shows its send state until confirmed. A failed message offers retry. **Built in F07** from `messagesHTML`, `composerHTML` and `threadParts`: day separators, bubbles, message ideas, the count, Enter to send where there is a mouse. **Deviations:** a failed message's text also stays saved in the tab, so a reload puts it back in the field (BR18). Wide-screen panes fill the window, with the site footer below them (R16). A listed profile without an account says "This accountant can't receive messages yet" (no prototype state). Report and Block came with R15 (F10). The deleted-account notes came with F12 (D07). **States in place of a conversation** ("This conversation isn't available", "Only clients can start chats", "This accountant is no longer available", "can't receive messages yet"): since 2026-11-24 they sit in the detail pane under its title, with the conversation list beside them on wide screens, as in the prototype's panes. Until then they were a single centred page. They are drawn without a live connection. A visitor at a malformed conversation address gets "Sign in to see this chat", as at any conversation address |
| Email notifications (R08) | On, off | **Built in F14 (2026-11-23)** from the prototype's `emailRow` and the email-off page: "Email notifications: On/Off" on Account with the address, a line about what is sent, and Turn off/on; `/email/off` shows the state and turns emails back on. Recorded deviation: the off page shows the address only to the signed-in owner. The account page shows which address gets emails and lets the accountant turn them off. Every email has a link to turn them off |
| Connection (interactive pages) | Connected, reconnecting, could not reconnect | A visible notice while reconnecting; typed text kept (R10). If reconnecting fails, a reload button. **Built in F07** as the prototype's offline banner ("Connection lost. … Your typed text is kept."), fixed to the top of the window and not modal, so typed text stays in reach; "Try again" when reconnecting fails |
| Account deletion (R09) | Confirm, deleting, failed, deleted | Two-step confirmation that names what will be removed. Failure keeps the user signed in. **Built in F12 (2026-11-23)** from the prototype's `deleteHTML`: a red "Delete account" item in a separate Account menu; "Delete your account?" with the list for the role and the chats note; then "Are you sure?" with "Delete my account". The list names "Your profile picture and email notifications for this account." as in the prototype; until 2026-11-24 it left out the email part, while R08 wasn't built. Recorded deviations: static steps (`?step=confirm`); and a "Your account was deleted" state on the page instead of the prototype's toast on the directory, because static pages have no toasts. In chats the other person sees "Deleted user" and "This client/accountant deleted their account. You can still read this conversation, but you can't reply." |
| Ratings and reviews (R13, R14) | No reviews, some reviews, can review, cannot review (with the reason), writing, saved, replying | Stars always come with a number and a count, never stars alone. The review form explains what will be public. An accountant's own profile shows Reply on each review. **Built in F09 (2026-11-17)** from `reviewsHTML`, `reviewPageHTML`, `ratingLine` and the sort links. **Deviations:** the star picker is real radio inputs drawn as the prototype's star buttons (stars up to the checked one light up through CSS), so it works without script. Toasts become a status line in the Reviews section after the redirect. Reply and Edit reply are links that open the box (`?reply=`), and Cancel is a link. "Report this review" came with R15 (F10). No sample reviews in the development seed |
| Portfolio highlights (R12) | None, some, editing | Shown as cards on the profile and as a count on directory cards. The editor warns against naming clients. **Built in F08** (2026-11-17) from the prototype's `portfolioFieldset`, `.pf` section and card fact: the section sits between Services and Experience and is left out when there are none; "What you did" is a one-line field, as in the prototype |
| Report and block (R15) | Choose a reason, sent, cancelled; blocked by me, blocked by them | Report sits on profiles, reviews and chats. Block asks for confirmation and can be undone. **Built in F10 (2026-11-18)** from the prototype's report dialog, `REPORT_REASONS`, `thread-tools` (since 2026-12-03 the More menu, below), block dialog and notes. **Deviations:** reporting is a page (`/report/{kind}/{id}`) rather than a dialog, so it works without script. The reasons are real radio inputs drawn as the prototype's chips. The toast becomes a "Thanks. Your report was sent to the Tax Buddy team." line where the reporter returns; since 2026-12-08 it is the site's toast on the profile (profile and review reports, [below](#prototype-alignment-2026-12-08)), and the chat keeps its line above the message box. The blocked client's review page ("You can't review {first}", BR19), the profile line "You can't review {first}.", the report page's item name, "own content" and "already reported" states, and the block failure lines have no prototype counterpart. "Blocked…" and "Unblocked." show as a line (BD11). New tokens from the prototype: `--on-danger`, `--overlay`. **Since 2026-12-03 ([F02 BD17](../specs/brand-design-refresh/spec.md#chat-header-report-and-block-in-a-more-menu-2026-12-03-bd17), chosen and built):** the chat's Report and Block are in one More menu at the right edge of the conversation's header, in the app bar on phones, instead of the row of links above the messages (`thread-tools`). The menu says "View profile" (a client) or "View client details" (an accountant), "Report conversation" and "Block {first}" in red ("Unblock {first}" while blocked). The conversation's name, with a chevron, links to the same page, so there's no View profile button or icon, in a thread or a new chat. An accountant's link goes to their page for the client, which since 2026-12-03 also opens for a client who has only chatted, with "No services with {first} yet" ([F17 CD09](../specs/client-details/spec.md#acceptance-scenarios)). "Blocked…", "Unblocked." and the chat's thanks line now sit above the message box. The prototype's two-icon version is kept as "Before" on the options page (`opt=chathead-current`); not chosen. New token from the prototype: `--elev-hover` |
| Information pages (R16–R18) | Privacy, terms, about, help, for accountants, emails off, not found, error | Linked from the footer on wide screens and from the home and account pages on phones. **About, Help and contact, For accountants: built in F13 (2026-11-23)** from the prototype's `infoPage`. They're linked from the footer and Account, and visitors see "For accountants" in the site bar from 900 px. Recorded deviations: Help keeps only questions about built features (until 2026-11-23 no service work or email questions; since then the prototype's service, documents and email questions, the documents answer with the decided policy; the providers the site offers, so Google only while Microsoft is archived), and About names the real operator where the prototype keeps example contact details. For accountants tells a signed-in client that an account has one role. The emails-off page (R08, F14) has used the prototype's info-panel layout, "Emails turned off", since 2026-12-08; a visitor without a valid link sees "Sign in to change this setting" there instead (recorded deviation: the prototype has no visitor state). **Since 2026-12-18 ([F02 BD33](../specs/brand-design-refresh/spec.md#one-title-and-entrance-on-every-page-2026-12-18-bd33))**, on desktop the title stands on the page, and About, For accountants and Help put each section in its own card (24 px corners, 16 px apart), rising one after another. The other pages here keep one panel under the title. Phones are unchanged: plain text under the app bar. **Legal pages, prototype 2026-11-21 (D10):** a long-document layout made up of the draft note, a version line, a "The short version" box, a "Contents" list (two columns on wide screens, one on phones) and numbered `h2` sections in the 24 px section style. Tables (the cookie table) stack into labelled rows on phones. The contents links jump to the section heading; on the site they become plain `#` anchors. The prototype shows a summary of each section. **Site, F11 (2026-11-21):** the same layout with the full owner-approved text from [docs/legal](legal/drafting-notes.md), without the blocks for unbuilt features. It has three tables (purposes, providers and cookies), all stacking on phones, and contents links of the form `/terms#terms-3`, because a bare `#` link would resolve against the base address |
| Legal and privacy prompts (D10, 2026-11-21) | Shown always; agree page: ready, not ticked (error), failed save | Decided by the user in a question session. The prototype has them first, and the site has them since F11 (2026-11-21). **Agreeing again (R16):** prototype `agreeHTML`, site `/account/agree`. It shows "We've updated our terms", the date, the same box as registration, Continue and Sign out. Recorded deviation: on the site, Sign out is a second form under Continue, not beside it, because forms can't nest. **Registration:** "I agree to the Terms of use and have read the Privacy policy." **Chat:** a one-line hint with a lock icon above the message box, "Don't share TINs, tax returns or ID numbers in chat.", tied to the box with `aria-describedby`. **Profile editor:** the professional title hint says to use only titles you hold and not to add licence or ID numbers. **Profile:** the "doesn't check licences" note adds "check a CPA's licence with the PRC". **Report page:** "review them by hand within 10 working days" (D22). **Deleted accounts (D07):** the other person sees "Deleted user" and "You can still read this conversation, but you can't reply"; the deletion page names what is removed and that chats stay |

Link business rules to the PRD instead of redefining them. Keep keyboard focus where the user was when a list updates. On phones, the on-screen keyboard must not hide the chat send button.

### Prototype alignment, 2026-12-08

At the user's request "apply all missing from prototype to the site", four read-only audits compared the prototype's default screens with the site, page by page and per user. The `opt=` alternatives and the `options.html` proposals were left out. They found 85 differences: missing states, bugs, stale text and wording. The site was changed toward the prototype wherever the prototype doesn't conflict with a decided rule. The rest is listed at the end of this section, either as a recorded deviation or for the owner. [Evidence](delivery/evidence/2026-12-08-prototype-alignment.md).

**Toasts on the site (new).** The prototype confirms several actions with a toast on the page the action ends on. Until now the site either showed a line on that page or nothing. Now an action that ends with a redirect adds `?notice=<key>` to the address, and the layout's `NoticeToast` shows the prototype's line once. It appears in the prototype's `.toast` style, bottom centre (above the tab bar on phones), with `role="status"`, and fades after 4 seconds; with reduced motion it doesn't animate. The address holds only the key, never text or personal data. No cookie is used, so the Privacy Policy's cookie table doesn't change. The keys and their lines:

- `signed-in`: "Signed in as {name}."
- `new-accountant`: "Signed in. Create your profile so clients can find you."
- `new-accountant-chat`: "Accountants can't start chats. Create your profile…"
- `signed-out`: "Signed out."
- `emails-on`, `emails-off`: "Email notifications are on/off."
- `agreed`: "Thanks. You can carry on."
- `added`: "Accountant added to your private list." This replaces the profile's `?saved=added` line.
- `report-sent`: "Thanks. Your report was sent to the Tax Buddy team." This is for profile and review reports. It replaces the profile's thanks line, and "Report this profile" stays in its row, as in the prototype.

Results shown on the same page keep their status lines: saved, review posted, a service's done lines, and the chat's report thanks. Those deviations stand.

**Built, by area:**

- **Sign-in and account:**
  - A new client returns to where they started, or to the directory. A new accountant goes to the profile editor with the matching toast (GS01).
  - The role step's Back returns to where sign-in began.
  - The updated-terms page has the desktop title: a heading band until 2026-12-18, the large title on the page since (BD33).
  - A failed details save shows "Not saved: we couldn't reach the server. Your changes are still here." under the TIN note, instead of a banner.
  - When the email setting can't be read, the row shows "Status unavailable right now".
  - The delete failure says nothing was removed and the user is still signed in.
  - The info links appear once: on phones only, labelled "Information pages".
- **Profile editor:**
  - The not-an-accountant and load-failure states have the "My profile" title (a heading band until BD33, 2026-12-18).
  - The page script updates the listing checklist, the meter, the summary count and the current-role end month as the accountant types, as the prototype does.
  - Leaving with unsaved changes asks "Discard your changes?" ("Keep editing" or a red "Discard"). The browser's own prompt covers closing the tab.
  - Without script, the form works as before.
- **Information pages:**
  - For accountants shows its benefits in three columns from 760 px.
  - The error page's support code is short (`XXXX-XX`, the first six characters of the trace ID). It is logged with the error type (event 1801), so the team can find the error.
  - The crash bar uses the red banner, with "Reload the page" and a close button.
- **Directory and profile:**
  - The results are a polite live region, "Accountant search results".
  - An empty directory offers visitors "I'm an accountant".
  - "Clear search and filter" keeps the sort.
  - Cards lift on hover (`--elev-hover`).
  - On phones the profile's action bar is sticky, and the add hint is hidden.
  - From 760 px the add panel has the prototype's spacing.
  - Adding an unlisted accountant now returns to the page with the error instead of an empty 400.
  - A review page that fails to load keeps its panel and "Back to profile".
- **Chats and shell:**
  - The Chats count leaves out the conversation that's open, and updates live while a chat page is open.
  - On phones, the conversation's name in the header is plain text where the app bar already links it.
  - Announcements are "New message." and "Message not sent. You can retry.".
  - The connection banner adds "Send it again when you're back online.".
  - Links in the chat panes start the page-move bar.
  - A static list error's Try again is a link that works.
  - The theme switch keeps keyboard focus after the page reloads.
  - The notification email says "Open conversation" and "Turn off these emails", in the muted colour.
- **Client services:**
  - Visitors and load failures get a back arrow and no tab bar on phones. A visitor's arrow goes to the directory; a load failure's goes to the workspace.
  - Load failures say "Could not load your workspace" with Try again, on every workspace page.
  - Request a service: the sign-in state reads "Sign in to see your workspace", Back goes to the workspace, and errors follow the button.
  - The Clients list:
    - orders clients by their first service;
    - shows "N services · N awaiting acceptance" and a line of service names;
    - lifts on hover;
    - when empty, says "A client appears here after they request one of your services. Saving your profile alone does not share their details.".
  - My accountants: "Remove saved" is at the panel's top right (above). A removal says "Removed from your saved list. Existing service work remains accessible.".
  - Add a service lists every offered service. One already open goes to its workspace with "This service already has a workspace.".
  - The service page:
    - offers "Message accountant" to a client with no chat;
    - names its buttons "Accept request" and "Decline request";
    - has no separate declined panel (the status pill says "Declined");
    - shows the client's task statuses as neutral pills, and reads "Status for {task}" to screen readers;
    - shows errors after their buttons;
    - says "No checklist changes to save." when nothing changed;
    - says "No tasks yet. Progress starts after the accountant adds a checklist." for an empty checklist;
    - at 30 tasks, replaces the add-task form with "This checklist has 30 tasks, the most it can hold.";
    - rounds the percentage half up, as `Math.round` does.
  - The About card's heading keeps its size inside a request panel, and the intro has 24 px above it from 760 px.

**Kept, as recorded deviations:**

- The visitor's emails-off title.
- Help keeps its built-feature answers, without the prototype's "proposed" wording.
- The site-only states: the report page's extra states, block failures, the blocked client's review page, and the banner's extra states.
- The text stays in the box while it sends (R10).
- Send is disabled while offline ([F18 LF07](../specs/loading-feedback/spec.md)).
- The sign-in return.
- Heading levels follow the page outline.
- Request a service is hidden for an accountant without an account.
- An unlisted accountant shows "Accountant no longer listed" with "Existing service work stays private." (D24 is open).
- The note wording on Add a service: the prototype's "Proposed:" is placeholder copy.
- The service status lines.
- A full service's document limit.

**For the owner:** these conflict with a decided rule or need a decision, so they weren't changed. They are listed in STATUS.

- **Chat:** the prototype clears the box when Send is pressed; R10 and this document keep the text until the message is sent. It also shows the last 200 messages; the site shows all of them.
- **Profile:** the prototype puts experience newest first; the site keeps the order entered, and changing it needs a migration.
- **Error page:** PRD R18, SDD and [Failures](#failures) promise Try again. The prototype's error page has none; the site keeps it.
- **For accountants:** the cost wording against Terms §5.
- **D24:** what an unlisted accountant's name shows.

## Loading and busy feedback

**Status: Proposed, 2026-11-25; its open choices (D29–D34) were decided the same day, and D36 on 2026-12-04. Partly built on 2026-12-04 in [F18](../specs/loading-feedback/spec.md): the page-move bar, busy buttons on four static forms and in the chat panel, the chat panel's buttons waiting for its connection, and the chat list's refresh; see the components below. TP28 hasn't been run in full.** Written at the user's request by adapting the loading rules of another web app, which found and fixed about 60 loading defects in one audit. That app's checks and approvals are not evidence for Tax Buddy; its failures are kept below as reasons ("Why"). The [states table](#screen-and-component-states) says which states each screen has; this section says how each state looks and when it shows.
- How pages are built to it: [DEVELOPMENT](DEVELOPMENT.md#loading-and-busy-feedback).
- The procedure: TP28 in [TEST-PLAN](delivery/TEST-PLAN.md#scenario-mapping).
- Its choices, decided on 2026-11-25 by the user's instruction: [PRD D29–D34](PRD.md#open-decisions).

It applies to new pages and to changes to built ones. The pages built before 2026-11-25 haven't been compared with it.

**Where Tax Buddy waits.** Almost every page is static ([SDD render modes](SDD.md#render-modes)): the server sends a page only when it is complete, and no page streams (D32). So these pages have nothing to draw while their data loads:
- a first visit, a reload, a search or a form post shows the browser's own indicator;
- a link inside the site (enhanced navigation) keeps the old page until the new one is patched in. Since 2026-12-04 the page-move bar runs along the top of the window while it waits (D33, [F18](../specs/loading-feedback/spec.md)). **Deviation:** Blazor puts the new address in the browser bar as soon as the link is pressed, before the page arrives; the prototype keeps the old address until then. Until 2026-12-04 there was no indicator ([F01 P1](../specs/browse-accountants/tasks.md#polish-follow-ups));
- the prototype's skeletons and loading lines stand for that wait (the directory row above).

The in-page waits are in the chat panel, the one interactive component, and in page scripts: the chat composer and the picture preview. The rules below cover those, and any page the owner later lets stream or makes interactive.

**The prototype comes first** ([CLAUDE.md](../CLAUDE.md)). Where it draws a loading or busy state, follow it:
- the directory skeleton (`skeletonHTML`) and the workspace's "Loading your workspace…" line;
- the editor's "Saving…" and account deletion's "Deleting…" buttons, and the chat's "· Sending…";
- the spinner and skeleton styles (`.spin`, `.skel`, `.skeleton`, `.sk`).

Where the request behind this section differed from the prototype, the prototype stays (D34), and the rules below follow it. Since 2026-12-04 the prototype also draws the page-move bar, the dimmed directory results and chat list, the skeleton's 300 ms wait, the chat panel's buttons while it connects, and "Blocking…" and "Unblocking…" ([F02 BD19](../specs/brand-design-refresh/spec.md#loading-states-in-the-prototype-2026-12-04-bd19); set its Response time to Slow to see them). Until then they had no prototype screen. The blocking dialog is still not drawn: no screen in scope needs one. The site's plan is [F18](../specs/loading-feedback/spec.md).

### States

- **Every view that loads data has explicit states:** loading, ready, empty and error; a filtered list adds no match. A write has idle, busy, done and failed. A write whose answer was lost adds outcome unknown (checking), as the chat thread already does ("Checking whether it was sent…").
- **A view starts in loading,** never in idle or empty. Empty is something the server answered, never the starting value. *Why:* lists that started as an empty array said "No records found" before the first answer came back.
- **An error is never shown as empty.** A failed load says what failed and offers Try again in place of the empty message, with the built `StateMessage`, as the directory's "We couldn't load the accountants" does.
- **Nothing that looks like data stands in for it.** No "0 unread", "0 of 0 tasks", "No reviews yet", default name or zero count while the real value is on its way: show a skeleton for it, or nothing. *Why:* a wallet showed "0 credits" until its request answered.
- **A menu whose options are still loading** says so in the open list, for example "Loading tasks…", not "No options".
- **A check shows neither branch while it runs** (sign-in, access, a signed link). It never draws the allowed branch by default. Static pages finish their checks before anything is sent, so this binds interactive components and scripts. *Why:* a reset-password form was drawn before its link was checked.

### Which indicator, and when

| Situation | Indicator | Timing |
|---|---|---|
| First paint of a page | A static page: the finished page, with the browser's indicator until then. An interactive component with prerendering off, which loads after it is drawn: the page frame with a skeleton in the page's shape. No page streams (D32) | At once |
| Move to another page | The chrome stays, and a thin bar runs along the top of the window (D33). When the move stays on the directory, its results are dimmed too | After 300 ms, for at least 400 ms |
| A list or section loading, nothing shown yet | Skeleton rows in the list's own shape, as the prototype's `skeletonHTML`. The workspace lists show the prototype's "Loading your workspace…" line instead (D34) | After 300 ms, for at least 400 ms |
| A refresh with content on screen | The content stays, dimmed (opacity about 0.3, not clickable), with a thin bar along its top | After 300 ms, for at least 400 ms |
| A button's action | A busy button ([Writes](#writes)) | At once |
| Menu options loading | "Loading …" in the open list | At once |
| A wait the page can't continue without | One dialog with a named spinner and one line, for example "Uploading 2 files…". Rare: no page has one, and static uploads show the browser's own progress | At once |
| Connection status | The built connection notice (Connection row above): the wifi-off icon and "Reconnecting…", with no spinner (D34) | At once |

- **The delay and the minimum are working values (D29).** The 300 ms delay keeps a quick answer from flashing an indicator; the 400 ms minimum keeps one that has appeared from flickering. The prototype shows its skeletons at once.
- **Without script (server-sent HTML), the delay is CSS:** an animation keeps the element hidden for 300 ms and then shows it, so an element removed sooner is never seen.
- **Content hidden behind a skeleton shows anyway** if the script never runs or a file never loads: a CSS timeout (for example 12 s) and a `<noscript>` rule.

### Shape

- **A skeleton has the same boxes as what it stands for:** the same heights, columns, gaps and number of rows on screen. Its sizes come from the same values as the real component (for a card: its padding, avatar size and line heights), so the two can't drift apart.
- **The chrome stays:** the site bar, the phone app bar and tabs, the footer and the title band stay in place while the next page loads. A skeleton never removes them or draws them somewhere else. Enhanced navigation patches the new page into the old one, so they shouldn't flash; the frame test confirms it.
- **The frame test:** load each page on a throttled connection and look at each frame. Every step from one frame to the next must be "no change" or "content arrives". Anything that moves, resizes, disappears and comes back, or a general skeleton swapped for a specific one, is a defect (TP28). *Why:* in the other app, Home → Log in showed a grey grid, then the form's skeleton, then the form, and each swap moved the page.
- **A skeleton takes no data and no services,** so it draws the same on the server and in the browser.

### Content already on screen

- **A refresh keeps the content,** dimmed with the thin bar as in the table. It never collapses to a spinner or a skeleton, which would make the layout jump on every refresh. In the chat panel, a reload after a live update is a refresh.
- **A change only to the address** (search, service, sort, page) updates the list in place in the same way, never with a whole-page skeleton, and focus stays where it was (the rule under the states table). On the static directory, D33's script dims the results while a sort or page link loads. Until it is built, the old list stays until the new one arrives. A search is a full page load, with the browser's indicator.

### Writes

- **Check first, then go busy:** a refused field never shows a spinner. On static forms the server checks after the post, so this binds the checks made in the page: the picture preview's type and size, and the chat composer's.
- **A second press while busy does nothing.** How: [DEVELOPMENT](DEVELOPMENT.md#loading-and-busy-feedback). On a static form with a busy button the page script disables it just after the form is sent (D36). Without script, or on another static form, the browser sends the form again, and the server makes the repeat change nothing (D31).
- **A busy button** keeps its size, is disabled, sets `aria-busy="true"` and shows the 16 px spinner before its words. The words change, as the prototype's "Saving…" (editor) and "Deleting…" (account deletion) do (D34). The button is as wide as its longer label, so the change doesn't resize it. **Static forms (D36, decided 2026-12-04):** the four with a busy state in the prototype (Save on the profile editor, Delete my account, Upload document, Continue with Google) are marked `data-busy`, and the page script makes the pressed one busy just after its form is sent; Back clears it. Without script only the browser's indicator shows. Until 2026-12-04 static forms had no busy button.
- **A write the page knows will fail isn't started.** While the connection notice shows, writes are off, the notice says why, and the form stays as it is (R10).
- **A failure keeps everything typed and says what failed** ([BR18](PRD.md#business-rules)).
- **A wait that blocks the page** is the dialog in the table, used rarely.

### One spinner

The prototype's styles define it:
- `.spin`: 16 px, a 2 px ring in the current text colour with one side clear, turning every 0.8 s. Inside a button it takes the button's own text colour.
- `.spin.lg`: 32 px with a 3 px ring in `--link`, which is `--primary` in the site (the palette's shared `primary`/`link` value).
- Skeleton bars (`.sk`): 12 px lines on `surface-2` that pulse, their opacity falling to 0.45 and back every 1.2 s. They pulse rather than stay still (D30).

The request's 16, 24 and 40 px spinners were not taken (D34). Port these styles into `app.css`. Tailwind's `animate-pulse` is a different pulse (2 s, another curve), so don't use it in their place.

Contrast of each tone against what it sits on, where WCAG 1.4.11 asks for 3:1. Computed on 2026-11-25 from the palette values with the WCAG formula; not measured in a browser:

| Spinner or bar (colour) | Sits on | Light | Dark |
|---|---|---|---|
| `.spin.lg`, a ghost button's spinner, a refresh bar if drawn in `primary` | `surface` | 7.79:1 | 9.89:1 |
| The same | `app-bg` | 7.25:1 | 11.11:1 |
| The same | `surface-2` | 6.71:1 | 8.26:1 |
| In a default button (`text`) | `surface`, or `surface-2` on hover | 13.42:1, 11.55:1 | 13.58:1, 11.35:1 |
| In a primary button (`on-primary`) | `primary`, or `primary-strong` on hover | 7.79:1, 10.53:1 | 9.35:1, 11.04:1 |
| In a danger button (`on-danger`) | `danger` | 7.24:1 | 9.95:1 |
| In the connection notice (`warn`) | `warn-soft` | 6.30:1 | 8.13:1 |
| A skeleton bar (`surface-2`) | `surface` | 1.16:1 | 1.20:1 |

The skeleton bars are far below 3:1, as the prototype draws them. That is acceptable only because a skeleton carries no information: it is hidden from screen readers, and the wait has a name.

- **Every wait has a name.** A spinner with words beside it ("Saving…") is hidden from screen readers, as in the prototype. A spinner, skeleton or bar without words carries a name: `role="status"` with hidden text such as "Loading conversations…", as the prototype's directory skeleton does ("Loading accountants…"). A container that is loading sets `aria-busy="true"`.
- **The end of a wait the user started is announced** through the existing live regions, for example "Message sent." or "Couldn't save".
- **Reduced motion:** the site already stops every animation when the browser asks for reduced motion (`app.css`, as the prototype does; Motion row above), so skeletons are still and the spinner is a still ring. Its words or hidden name still say that it's busy.

### Failures

- **A page that fails** keeps the chrome and shows the built error page: a fixed message, Try again, a way back and the support code (R18; the BD11 "States" list above). Never the exception text: it can hold client names, messages or document names.
- **A list that fails** says what failed and offers Try again ([States](#states)).
- **A session that can't be confirmed,** for example when the database doesn't answer the sign-in check, shows the error page: never an empty page, and never the visitor's view. It has no screen of its own (D34).

### Live connections

- **A move must not close a live connection that the next view needs** before that view has its own. Going between the conversation list and a thread must not drop messages or the panel's live updates. The panel reads from the database whenever it is drawn ([SDD missed updates](SDD.md#live-chat-and-email-notifications)). *Why:* in the other app, a loading screen removed a call lobby as soon as the move to the call began; that closed the lobby's connection, and the other person saw "Call ended".

### Components

Planning labels, as in [Stack and component mapping](#stack-and-component-mapping); the "Built" column names the source since F18 (2026-12-04):

| Label | What it is | From | Built |
|---|---|---|---|
| Spinner | The one spinner, 16 or 32 px | Prototype `.spin`, `.spin.lg` | `.spin`, `.spin.lg` in `app.css` |
| BusyButton | A button with the busy state under [Writes](#writes) | The prototype editor's Save and "Delete my account" | `BusyLabel.razor` (`.label-stack`); static forms mark the button `data-busy` for the page script |
| Skeleton | Placeholder boxes in one list's or page's shape; one per list, sized from the real component's values | Prototype `skeletonHTML`, `.skel`, `.skeleton`, `.sk` | Not built: no page streams (D32) |
| DelayedReveal | Shows its content after 300 ms and keeps it for at least 400 ms: CSS on server-sent HTML, one shared C# helper in interactive components | The prototype's `startWait`, `endWait` (since 2026-12-04) | `WaitIndicator` (C#, the chat panel); the page script's own timers for the page-move bar |
| RefreshBar | The thin bar: along the top of the window during a move between pages (D33), or along the top of content on screen during a refresh, which it dims | The prototype's `.pagebar`, `.refreshbar`, `.refreshing` (since 2026-12-04) | The same classes in `app.css`; the layout's hidden `data-pagebar`; the directory's `data-dir-results`; the chat list's wrapper |
| ListStatus | The built `StateMessage`: empty, no match, unavailable, and error with Try again. Not a second component | Prototype `.state` | `StateMessage.razor` (before F18) |
| StatusBanner | The built connection notice, `ReconnectModal` | Prototype `offlineBanner` | `ReconnectModal.razor` (F07); since F18 the page script also disables the `data-needs-connection` buttons while it shows |

## Service workspace presentation

[PRD](PRD.md) R19–R23 / [F03](../specs/client-services/spec.md) add private work pages in the existing Tax Buddy visual system. Keep the public directory separate from private progress; no public client names, service files, completion statistics or verification badges.

**Built in the site, F03 stage 1 (2026-11-23):** the prototype's `service-workspace.js` screens, ported to static pages with the `.work-*` styles. Recorded deviations:
- A task's status is a menu of the four statuses, without the prototype's extra checkbox, so it works without script as one form field.
- A stale save shows "Saved now: …" beside the kept choice.
- Service cards said "Waiting for the accountant", "Not taken on" or "Shared service work" instead of a document count until stage 2; since stage 2 they show the count, as in the prototype.
- "Remove from my list" was a button at the foot of each saved accountant in My accountants. Since 2026-12-08 it is the prototype's ghost "Remove saved" at the panel's top right, its name including the accountant's ("Remove saved accountant Nina Ocampo"); a panel for an accountant who isn't saved shows a "Service history" pill there instead.
- Unavailable pages answer 404 with the same "This workspace is not available" message. Since 2026-11-24 that includes Request a service opened by an accountant or for an unknown or unlisted profile; until then it said "This isn't available / Only clients can request services…" with HTTP 200. A visitor at a malformed workspace address is asked to sign in first.

**Client updates, F21 (2026-12-18, [spec](../specs/client-updates/spec.md)):** on the client's My accountants, a section "New since your last visit" comes before the figures when an accountant changed something since the client last opened the service: one `dash-row` per service, newest first, with the accountant's initials, the service, "accountant · time", the newest change on one line cut with an ellipsis, the count of new changes as a badge ("N new" for screen readers) and a chevron. It is absent when nothing is new. Opening the service clears its row and the count on "My accountants".

**Aligned with the prototype on 2026-11-24** (after a [comparison](delivery/evidence/2026-11-24-prototype-site-comparison.md)):
- **Frame:** every workspace page (My accountants or Clients, Client services, Request a service, Service progress) now uses the prototype's desktop frame: the full 1040 px page width, a breadcrumb starting with "Clients" or "My accountants", and the page's h1 (`WorkFrame`, `.workspace`, `.work-page-title` at 22 px). This includes their not-available states. Until then they used the 680 px single column under a heading band, which left the service detail's main column about 356 px wide. On phones the app bar shows the title, so the breadcrumb is hidden and the h1 is kept for screen readers. Since 2026-12-18 ([F02 BD29](../specs/brand-design-refresh/spec.md#no-breadcrumb-on-the-workspace-list-2026-12-18-bd29)) the list itself (Clients or My accountants) has no breadcrumb, which only repeated its title; its title sits 28 px under the top bar, as the dashboard's does. The deeper pages keep it.
- **Failed saves:** "We couldn't change your list. Please try again." is the prototype's red `.work-error` alert, on the profile and in My accountants. It used to be styled as a success line. On My accountants it stays above the list, where it is seen after the page reloads; the prototype puts it under the list.
- **Times:** history entries show "3:05 PM" today, and "Yesterday · 3:05 PM" or "Nov 16 · 3:05 PM" before that. Until then today's entries showed the time twice.

**Built in the site, F03 stage 2, documents (2026-11-23):** the prototype's `filesHTML` panel under the checklist, with the `.work-files`, `.work-upload` and `.work-field` styles ported and the prototype's file icon. A real file input replaces the sample selector, with the hint "PDF, JPEG or PNG, up to 10 MB. Both of you can download it." and the "Attach to" menu. Each document shows its name, "Available · uploader · time · task or Whole service · size", Download, and Remove for its uploader. Recorded deviations:
- No upload progress bar: the browser shows its own progress while the form posts. Since 2026-12-04 (F18, D36) the button shows "Uploading…" with the spinner meanwhile; until then there was no "Uploading…" state either.
- After a failed or refused upload the message shows above the button, which reads "Retry upload", and the chosen task is kept; the file must be chosen again, because browsers don't keep a file choice across pages.
- The prototype's remove dialog is a confirmation step in place (`?remove=`), "Remove name?" with Cancel and a red "Remove document" button, styled `.work-confirm` with the danger edge the request panel uses in primary.
- Each list item shows the file size, which the prototype leaves out, so people know what a download costs on a phone.

| Component | States / presentation |
|---|---|
| Workspace navigation | Signed-in accountant: Clients; signed-in client: My accountants. Available in desktop navigation, phone tabs and Account. Visitors get sign-in; unrelated deep links get generic unavailable |
| Private lists | Accountant groups services by client with request counts. Client groups own services under added accountants, with profile/chat/request links. Distinct loading, empty, load-error/retry and unavailable states. Since 2026-11-25 (F17) the accountant's page for a client starts with an "About Maria" card (phone, city, business), and a request awaiting acceptance shows a compact one above Accept |
| Request/acceptance | Explicit pending, active and declined states; acceptance is not payment, booking or a verification claim. Client-name sharing is explained before request submission. Confirmed private-save/request/accept model and remaining D24 proposals are distinguished in notes/context |
| Checklist | Named tasks with visible statuses; accountant can stage checkbox/status edits and explicitly save. Client sees read-only saved values. Progress shows completed/total plus percentage, never color alone; no tasks means checklist not set |
| Shared updates | Notes/activity include author and Asia/Manila display time; newest first; no private/internal accountant notes are implied. Failed saves keep draft and say they failed |
| Service documents | Original display name, uploader, time, whole-service/task association, download and uploader-only proposed removal. Service documents do not appear in public profiles or chat. Uploading/available/failed/retry and invalid type/size are visually distinct |
| Upload prototype | Explicit generated-sample selector; no native picker or real file intake. Demo PDF/CSV/TXT and 5 MiB limits are marked proposed. A busy upload cannot be submitted again; account changes interrupt it. The site uses the decided policy instead (D26: PDF, JPEG and PNG up to 10 MB); the prototype's demo values are not updated |

Reuse existing semantic tokens, paper surfaces, the one typeface for headings and controls (serif headings until 2026-11-19), 44 px phone targets and visible focus. Desktop service detail uses a main checklist/documents column and a narrower update-history column; phone/narrow layouts stack them. Labels remain visible and no task/filename forces horizontal scrolling. Announce saves and upload failure/completion with existing live regions. Service status/progress derives from the PRD's proposed rules; do not create a second business-rule source here.

## Accessibility, responsive layout, and localization

- Use semantic HTML first: real links, buttons, headings, lists and form labels. Add ARIA only where HTML has no element for the job.
- Provide a visible focus indicator, a logical focus order, and announcements for status changes (new message, send failed, reconnecting).
- Test with a screen reader on desktop and on a phone, keyboard only, and at the zoom target in D15. Include light, dark and system themes, portrait and landscape, and the smallest supported width.
- Desktop keyboard: Enter sends a message, and Shift+Enter adds a new line (Proposed).
- English only in release 1. Keep UI text out of logic; use typed values, not display labels, in code.
- Times are displayed in Asia/Manila time (PRD BR07). RTL is out of scope.

## Verification and exceptions

Procedures: [TEST-PLAN](delivery/TEST-PLAN.md) TP06. Observed results: [STATUS](delivery/STATUS.md). The user delegated the current prototype's visual choice; owner walkthrough, unresolved behavior decisions and production accessibility remain STATUS gate G9 and TP06. Valid HTML and a passing build alone do not establish compliance.
