# F02: Brand and prototype refresh (Kuwenta, renamed Tax Buddy)

Amended 2026-11-12: the user instructed renaming the app to Tax Buddy; see [the rename section](#rename-to-tax-buddy-2026-11-12). Amended 2026-11-16: an application theme switch ([BD09](#theme-switch-in-the-application-2026-11-16)) and a name survey ([record](#name-availability-2026-11-16)), at the user's instruction. The text before that section records the original 2026-11-11 scope under the name Kuwenta.

Status: authorized prototype work, 2026-11-11. The user asked to execute the preceding design brief: review documentation and prototype, improve the design within the existing stack, choose a replacement name, create reusable logo assets, and verify the result. This delegates the design choice; it does not approve product release or unresolved behavior.

Governing requirements: [PRD](../../docs/PRD.md) R01–R18, especially R01–R03, R06, R10–R14, R16–R17; D01 (name, domain remains open). Contracts: [DESIGN](../../docs/DESIGN.md), [SDD stack](../../docs/SDD.md#technology-stack). Implementation: [plan](plan.md); tracking: [tasks](tasks.md).

## Intent and scope

Baseline: commit `668a9a9e122787f2c86f6f6b4a63c398cc78d282`; clean working tree. The existing HTML/JavaScript prototype contains four visual proposals, directory, profiles, messaging, account, and information flows. No Blazor projects exist.

Apply Kuwenta as the current identity, with an original ledger/conversation logo, a coherent light/dark visual system, clearer directory hierarchy and responsive layouts. Keep the existing simulation controls and alternative looks. Work in this checkout; no publication, runtime scaffold, dependency change, migration, new API, or new product behavior. Historical evidence and ADRs retain the old name and their provenance. Other PRD decisions remain open.

## Acceptance scenarios

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD01 / D01 | Open the prototype and current docs | Kuwenta replaces the working identity; header, sign-in, help and simulated emails agree; domain remains an example | Source review and browser |
| BD02 / R01–R03, R12–R13 | Browse and open a profile | Search leads the directory; comparable cards show services, experience and ratings; profile contact action remains clear | Desktop/phone browser |
| BD03 / DESIGN | Switch theme and use a narrow viewport | Readable light/dark themes, visible focus, no horizontal clipping; reduced motion is respected | Browser layout and token contrast checks |
| BD04 / R04–R10, R14–R18 | Exercise existing sign-in, chat failure/retry, editor and information flows | Existing prototype interactions still work; typed text survives the simulated failures | Browser simulation, not server acceptance |
| BD05 / D01 | Open logo variants and favicon | Original SVG assets render locally without fonts or network downloads; usage and provenance documented | XML/source and browser |
| BD06 / documentation | Run documentation checks and inspect diff | Links resolve, scope remains traceable, historical observations are preserved | Documentation checker and review |

## Rename to Tax Buddy, 2026-11-12

The user's instruction was "rename the app name to tax buddy". Baseline: commit `1fccef362fe04050977c3f550997ac6637091b4b`, clean working tree.

Scope: the display name becomes Tax Buddy. Identifiers become `taxbuddy` (stylesheet, logo files, look id, example domain) and `TaxBuddy` (planned project and configuration names). The wordmark is redrawn; the logo symbol, favicon, palette, layout and behavior stay as they are. BD01 and BD05 now read with Tax Buddy as the name. ADRs and evidence dated before the rename keep their names and paths. No name/domain clearance, publication or new product behavior.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD07 / D01 | Open the prototype, logo files and current docs | Tax Buddy appears in the title, header, footer, sign-in, information pages, simulated email and generated samples; no visible "Kuwenta" or "AccApp"; both logo variants read "tax buddy" and load locally; current docs and planned project names use the new name; earlier records are preserved | Browser checker, screenshot review, documentation checker and diff |

## Palette options, 2026-11-12

The user asked for other colour palettes to be suggested, then instructed "add these choices in the index.html". Baseline: commit `1fccef362fe04050977c3f550997ac6637091b4b` plus the uncommitted rename above.

Scope: four colour proposals for the Tax Buddy look (Ink & Ledger Blue, Lagoon Teal, Plum & Blush, Marigold & Charcoal), selectable in the prototype beside the current Paper & Forest palette. They change colour tokens only. This is a comparison aid: no palette is chosen, [DESIGN](../../docs/DESIGN.md#visual-system) keeps Paper & Forest as the current palette, and the logo files and favicon are not regenerated. No new product behavior.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD08 / DESIGN | Open the prototype and use the Palette control or the `palette` URL setting | Paper & Forest is the default; each option recolours the site and its logo in light and dark, keeps layout and type, and meets the measured text and control-edge contrast targets; the control is disabled for earlier looks; the notes panel marks an option as a proposal | Browser checker with per-option contrast, screenshot review |

## Theme switch in the application, 2026-11-16

The user's instruction was "implement f02". Asked which remaining F02 work to do, the user chose: add a theme switch, check name availability, and close the F02 records. Baseline: commit `af9d3ea60af1cda9ad022322904b76a74e3900cb`, clean apart from an untracked `.vscode/`.

Before this, F01 had already brought F02's brand into the application: Paper & Forest tokens, light and dark following the browser, the logo, favicon, type, focus outline and reduced motion ([DESIGN as built](../../docs/DESIGN.md#stack-and-component-mapping)). The application had no way to choose a theme. The prototype's Theme menu is a review control, so this is new application behaviour.

Scope:
- The header gets a Light / Dark / System switch, and the choice applies on every page.
- System is the default and follows the browser setting.
- The switch is a plain form. It works on static pages without script, and the server writes the chosen theme into the first response, so the page never flashes the wrong colours.
- The choice is stored in a cookie with no personal data ([SDD](../../docs/SDD.md#data-and-persistence-contracts)).

Exclusions: no account-level setting, no change to the palette or the logo files, no other new behaviour.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD09 / DESIGN; SDD forms and no-script rule | A visitor on any page presses Light, Dark or System in the header | The page reloads at the same address with that theme; the logo, colours and the pressed option agree; the choice is kept across pages and visits until changed; System removes it and follows the browser again; without script it still works; a forged post (no antiforgery token, unknown value or an off-site return address) changes nothing or returns home; the switch is keyboard reachable with visible focus, its buttons are at least 44 px, and phones show icons with the names kept for screen readers | Web integration tests; Edge at 320–1440 px in both browser settings; screenshot review |

## Application aligned to the prototype, 2026-11-16 (BD10)

The user instructed: "update the current implementation based on the prototype, that should be the origin of the design". The prototype is now the design origin for every page ([CLAUDE.md](../../CLAUDE.md)). Baseline: branch `feature/f02-f04-theme-switch-google-sign-in` with F02 and F04 staged, plus F05 unstaged.

In scope:
- The site shell from `desktopShell` and `phoneShell`: the top bar with logo, navigation and avatar, or a "Sign in" button; the phone app bar with back and title; the phone tab bar; the footer.
- The Account page from `meHTML`.
- Sign-in and role choice from `signinHTML`.
- The profile editor from `editorParts`: status pill, listing checklist and meter, error summary, service rows with a dropdown, field labels, hints and messages, save status.
- The legal pages from `infoPage`.
- The tokens these use (`ok`, `ok-soft`, avatar tones, `primary-strong`, radii, elevation).

Kept, and recorded as deviations from the prototype:
1. The theme switch (BD09, asked for by the user) stays, moved from the header to the footer. The prototype has no theme control on the site.
2. Pages stay static and work without script (SDD; C04 for the editor). Choice buttons can't be disabled until the box is ticked, the end month can't be disabled live, and there is no leave confirmation or "Saving…" spinner; the server checks and messages replace them.
3. Links to features that aren't built yet are left out: Chats, Clients or My accountants, For accountants, About, Help, email settings, My reviews, Delete account, and the portfolio fieldset (R12). *Superseded in part:* Chats came with F07, the portfolio fieldset with F08; My reviews was later left out by the user's choice (F09).
4. Microsoft sign-in is not offered until it is built.
5. The editor's stale-save warning has no prototype counterpart; it uses the error-summary style.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD10 / DESIGN, prototype | Open the directory, a profile, sign-in, registration, Account, the profile editor and the legal pages, signed out, as a client and as an accountant, on phone and desktop, light and dark | Each page follows its prototype screen's layout, wording and states, apart from the recorded deviations. The behaviour of F01, F04 and F05 is unchanged, and their tests still pass | Web tests, Edge screenshots compared with the prototype |

## Prototype alignment check, 2026-11-18 (BD11)

The user said "check current implementation against the prototype. follow what's on the prototype then update the documentation".
- **Audit:** three read-only audits compared every built page (F01, F02, F04–F10) with its prototype render function and styles.
- **Changes:** the unrecorded differences were changed to match. The list of changes and of the deviations kept is in [DESIGN](../../docs/DESIGN.md#visual-system) ("Checked against the prototype again in BD11").
- **Kept:** the user's own decisions stay. These are the static editor, review and report pages, the report page instead of a dialog, radio inputs drawn as stars and chips, and status lines instead of toasts.
- **Evidence:** [2026-11-18 record](../../docs/delivery/evidence/2026-11-18-prototype-alignment.md).

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD11 / DESIGN, prototype | Every built page, signed out, as a client and as an accountant, at 390 and 1440 px, light and dark | Layout, wording and states follow the prototype, apart from the deviations recorded in DESIGN; all tests still pass | Web tests, Edge checks and screenshots |

## Logo replaced, 2026-11-18 (BD12)

The user gave a logo brief, reviewed three proposals ([logo directions](../../prototypes/logo-directions/README.md)) and reworked the third: "improve option c to make it more modern and eye catching", "make the T as one, not two separated lines", and, after a taxi motif was tried, "just remove the taxi related design". The user then said "update the docs then implement this to the entire app".

- **Identity:** a round speech bubble with one square corner, holding a solid T, and a drawn "Tax Buddy" wordmark in title case and two tones. It replaces the ledger with a conversation corner and the lowercase wordmark.
- **Files:** the five files in [prototypes/assets](../../prototypes/assets/README.md) keep their names and are copied to `src/TaxBuddy.Web/wwwroot/images`. The logo's box changes from 280 × 48 to 258 × 48 units, so it is shown at 161 × 30 CSS px instead of 175 × 30.
- **Prototype:** the inline copy used by the palette options is redrawn; its second word takes the palette's primary colour. The phone app bar's symbol now follows the theme, as the sign-in symbol already did.
- **Site:** `BrandLogo` takes the new size. `BrandIcon`, the favicon link and the pages need no change, because the file names are the same.
- **Not changed:** the palette, the type and every page layout.
- **Deviation from the brief:** the wordmark is a drawn rounded sans, not a serif.
- **Follow-up, 2026-11-19** (the user said "do this all" of three items the agent had left open; [evidence](../../docs/delivery/evidence/2026-11-19-f02-logo-outlines-hero.md)):
  - **Outlines:** the wordmark's letters are now filled outlines. Each stroke of a letter is its own closed shape, so the shapes overlap and are not merged into one contour.
  - **Directory illustration:** the decorative ledger keeps its open book; its rectangular speech bubble became the logo's bubble with the T, in the prototype and the site.
  - **Build:** the Tailwind step now also runs in WSL when only the Windows Node is installed ([SETUP](../../docs/SETUP.md#troubleshooting-and-maintenance)).
  - **Survey:** a preliminary web survey of similar marks and of domain records. It is not clearance.
- **Not done:** name and domain clearance (D01), a search of IPOPHL or any trademark register for the name or the figurative mark, and a comparison with the two existing TaxBuddy logos.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD12 / D01, DESIGN | Open the prototype and the site: site bar, footer, phone app bar, sign-in, browser tab, light and dark, and a palette option in the prototype | The new symbol and wordmark show everywhere the old logo did; the dark files show on dark surfaces; palette options recolour the inline copy; no old logo remains | Prototype checker, build, tests, and screenshots of the prototype and the running site ([evidence](../../docs/delivery/evidence/2026-11-18-f02-logo.md)) |

## One typeface, 2026-11-19 (BD13)

The user said "i can see that there are different font styles stick to one font style used in the logo it it stays consistent? update the docs then implement for prototype and the site". The agent read this as: one typeface across the prototype and the site, matching the logo.

- **Choice:** the logo's letters are drawn, not set in a font, so no font is identical. Ten open-licence families were rendered beside the logo; Quicksand was the closest (rounded strokes, single-storey "a", round bowls).
- **Applied:** headings, body and controls all use Quicksand. Weights: body 500, labels and buttons 600, headings 700. Sizes, spacing and layouts are unchanged.
- **Files:** two font files and the licence, in `prototypes/assets/fonts` and `src/TaxBuddy.Web/wwwroot/fonts`, loaded by `@font-face` with `font-display: swap`. Nothing is requested from another site.
- **Rule changed:** DESIGN's "system fonts, no downloads" no longer holds. The earlier comparison looks in the prototype keep their own fonts.
- **Not changed:** the logo, which stays drawn paths.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD13 / DESIGN typography | Open any page of the prototype's Tax Buddy look or of the site, light and dark | Headings, body text, buttons and the phone app bar's name are in one typeface that matches the logo; no serif remains; the font files load from the same site | Prototype checker, build, tests, and screenshots of both ([evidence](../../docs/delivery/evidence/2026-11-19-f02-typeface.md)) |

## Theme toggle in the header, 2026-11-23 (BD14)

The user sent screenshots of the footer's Light/Dark/System switch and of "Sign in" with a moon icon beside it, and said: "in the prototype and the app move these beside the sign in the theme change icon should always be in the header". This replaces BD09's footer switch and the "no theme control in the prototype" deviation.

- **Where:** at the end of the site bar, after Sign in or the account link, and at the end of the phone app bar, after a page's own actions. Every page has it, signed in or not.
- **What:** one icon button. A moon ("Switch to dark theme") shows in a light theme and a sun ("Switch to light theme") in a dark one, the same choice the logo makes, so it is right for System too. Pressing it stores light or dark (the same cookie and address as BD09) and returns to the page.
- **System:** there's no System button any more. A visitor follows the device until they press the icon; after that the choice stays for a year. The address still accepts `system`, in case a "use the device setting" link is wanted later.
- **Site:** `ThemeToggle.razor` replaces `ThemeSwitch.razor`, in `SiteUser` and `PhoneBar`. Both buttons are in the page, and the stylesheet hides one, so it works without script. The footer no longer has a theme control.
- **Prototype:** `themeToggleHTML` in `desktopShell` and `phoneShell`. It changes the prototype's theme, and the "Theme" simulation control follows.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD14 / DESIGN theme | Open any page at phone and desktop widths, with the device light and dark; press the icon, then press it again | One icon in the header: a moon on light, a sun on dark. Pressing switches to dark, then back to light, on the same page; nothing in the footer; no horizontal scroll at 320 px | Web tests, prototype checker, and Edge on the running site and the prototype ([evidence](../../docs/delivery/evidence/2026-11-23-f02-theme-toggle.md)) |

## Client details on Account, 2026-11-25 (BD15)

The user asked that clients can store and edit their basic and profile information. From three designs on the [options page](../../prototypes/README.md#client-details) they chose B: "implement the edit on account in the prototype". Later that day the user said "implement to site": it became [PRD R25](../../docs/PRD.md#requirements) and was built as [F17](../client-details/spec.md), which resolved [C05](../../docs/README.md#history-and-unresolved-conflicts). The prototype was then aligned with what F17 built: the name limit, the phone rule and the sharing line.

- **What a client stores** (the user's choice): their name (starting from the Google name), phone and city; a business name, type and industry. The email is the Google address, shown but not editable, and never shown to accountants. A note asks for no TIN or ID numbers.
- **Who sees it** (the user's choice): the accountants the client contacts. In practice that's the accountants the client has a service with, because the details show only on their client page and in requests. The form's sharing line names them. Never public (R11).
- **On Account:** a "Your details" card under the avatar card, with phone, city and business, and Edit details. Edit details opens the same card as a form, at `/account?edit=details#details`, with Save details and Cancel. Focus moves to the card's heading on Edit, Save and Cancel. A saved line shows until the client leaves Account.
- **Checks on Save:** a name is required, up to 100 characters (the account name's limit). A phone may use only digits, spaces, `+`, `-` and parentheses, 7–20 characters, with at least 7 digits. City and industry take up to 80 characters, the business name up to 120, and the type must come from the list. A refused or offline save keeps everything typed.
- **For accountants** (the user's choice): an "About Maria" card at the top of their page for that client, and inside the request panel of a service awaiting acceptance.
- **Not chosen:** A (a separate My details page) and C (that page with a preview of what accountants see). Both stay on the options page as `opt=details-a` and `opt=details-c`.
- **Prototype:** `clientDetailsCardHTML` in `meHTML`, and `aboutClientHTML` in `service-workspace.js`.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD15 / C05 (no PRD ID yet) | A client opens Account, presses Edit details, enters a phone with letters, then a valid one, and saves; presses Edit details again and Cancel; an accountant opens their page for the client | The card shows the details. The form opens in place and the address has `edit=details`. A phone with letters is refused and focused. A valid save shows the new phone and a saved line, with focus on "Your details". Cancel keeps what was saved. The accountant sees "About Maria" | Prototype checker (212 checks, 10 for this) and the options page's click checks ([evidence](../../docs/delivery/evidence/2026-11-25-prototype-client-details.md#follow-up-the-same-day-edit-on-account-is-the-prototypes-default)). On the site: [F17](../client-details/spec.md) CD01–CD07 |

## My profile: preview beside the form, 2026-11-25 (BD16)

Of the three designs for the accountant's profile editor on the [options page](../../prototypes/README.md#design-options-for-the-accountants-flow), the user chose B: "in the My profile implement Option B: Preview beside the form in the prototype". It's now the prototype's default. Later that day the user said "implement to site", and it was built as [F05 PE09](../profile-editing/spec.md).

- **Wide pages:** the form on the left, unchanged. On the right is a panel headed "Your card in the directory": the accountant's directory card as clients see it, as last saved, then "As last saved. Changes show here after you save." and View public profile. The page widens to 1000 px, and Save stays under the form.
- **Before listing:** the panel says "Not listed yet. Your card appears in the directory, and here, once everything needed to be listed is filled in and saved."
- **Phones, and desktop pages narrower than 860 px:** a closed "Preview your directory card" disclosure above the form holds the same content.
- **No new scope:** the card is the one the directory already shows (R01, R05). The preview changes only after Save, so it can differ from the form while editing (the trade-off the user accepted).
- **Without script:** works. The card is drawn on the server, and the disclosure is a `details` element. The site would use a media query where the prototype uses a container query.
- **Not chosen:** A (a section menu) and C (a compact top with Save in view). Both stay on the options page as `opt=editor-a` and `opt=editor-c`. The one long form is "Before" there (`opt=editor-current`).
- **Prototype:** the `eo === 'b'` branch of `editorParts`, with `.editor-wide`, `.editor-grid`, `.editor-preview` and `.editor-preview-mini` in `taxbuddy.css`. Client details C reuses the layout. The panel's label became an `h2` when the site was built, so the headings run h1, h2, then the card's h3.
- **Site:** the same markup and class names in `ProfileEditorPage.razor` and `app.css`. The card is the directory's own (`AccountantCardItem`), read through `DirectoryService.GetCardAsync`.
- **Site deviations:**
  - a media query from 860 px stands in for the prototype's container query;
  - the panel sticks 16 px below the top of the window, because the window scrolls, not a frame;
  - the heading band widens to 976 px, the page container's width;
  - when the card can't be read, the panel says "We couldn't load your card right now. Your profile is still listed." (no prototype state).

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD16 / R05 | A listed accountant opens My profile on a wide desktop page, changes the city and saves; the page at 700 px; a new accountant on a phone opens the disclosure | The card sits right of the form and keeps the old city until Save, then shows the new one. At 700 px the card is a closed disclosure above the form. The new accountant's disclosure says "Not listed yet" and has no card | Prototype checker (224 checks, 12 for this) and the options page's click checks ([evidence](../../docs/delivery/evidence/2026-11-25-prototype-editor-preview.md)). On the site: [F05](../profile-editing/spec.md) PE09 ([evidence](../../docs/delivery/evidence/2026-11-25-f05-editor-preview.md)) |

## Chat header: Report and Block in a More menu, 2026-12-03 (BD17)

The user said: "in the chat move the report and block above on the right side edge of the name and make it as an icon. update the prototype first and suggest for better recommendation". The prototype first made them two icons, and the agent recommended one More menu instead (option A). The same day the user chose it: "go with option A and implement to site", then "GO WITH MORE BUTTON". It's the prototype's default for clients and accountants, and it's built on the site.

- **Where:** one More icon (three dots) at the right edge of the conversation's header. On desktop that's the conversation pane's header, after View profile; on phones it's the app bar, before the theme icon (BD14). Until then Report and Block were a row of links above the messages (`thread-tools`).
- **What:** a 44 px icon in the muted text colour, with the spoken name "More actions for this chat" and the tooltip "More". It opens a menu that names each action, each with its icon:
  - the other person's page, on phones and desktop: "View profile" for a client; "View client details" for an accountant, while they can open their page for that client ([F17 CD09](../client-details/spec.md#acceptance-scenarios));
  - "Report conversation", which opens the report page (F10);
  - "Block {first}" in the danger colour, which asks first. While you've blocked them it says "Unblock {first}". Unblock also stays in the note above the message box.
- **The name is a link (2026-12-03, the user's follow-up):** the user asked to put View profile inside More or make the name a link, and agreed to both. The conversation's name, with a small chevron after it, links to the same page as the menu's first item, with that item's words as its tooltip. There's no View profile button on desktop and no View profile icon on phones. A new chat's header does the same. An accountant's link goes while the client page is closed to them (a block), and comes back after Unblock.
- **On the site:**
  - **Closing:** pressing an item, pressing Escape or pressing elsewhere closes the menu. Focus goes back to More after Escape, Cancel or Block.
  - **Messages:** "Thanks. Your report was sent to the Tax Buddy team.", "Blocked…" and "Unblocked." show as a line above the message box, where they stay in view; they used to be in the row. Block and Unblock are also announced to screen readers.
- **Why A:**
  - a flag and a ban sign are easy to mix up, and phones show no tooltips;
  - a mis-tap only opens the menu;
  - the name keeps its room. On the site it shows in full at 390 px and as "Andrea Villa…" with its chevron at 320 px; with two icons the prototype showed "A…" at 320 px.
- **No scope change:** R15 is unchanged; Report and Block stay at the top of every conversation.
- **Without script:** the menu is a `details` element and opens without script, and Report is a link. Block needs the live panel, as before.
- **Not chosen:** two icons (a flag, "Report this conversation"; a circle with a line, "Block {first}"), the prototype's default for part of that day. They stay on the options page as "Before" (`opt=chathead-current`).
- **Prototype:**
  - in `threadParts`, `safetyMenu` (the default) and `safetyIcons` (Before);
  - the `flag`, `block` and `more` icons;
  - `.thread-menu` and `.title-link` in `taxbuddy.css`, and `.thread-safety` in `index.html`;
  - `titleHTML` draws the name as a link; the conversation `c5` (Paolo Tan, chat only) shows an accountant's link to a client who has only chatted;
  - the "Chat header" step at the end of both flows in `options.html`.
- **Site:**
  - **The menu:** `ThreadMenu.razor` draws it. The live chat panel (`ChatPanes.razor`) puts it in the conversation's header, with its own handlers. The thread page (`ChatThreadPage.razor`) puts it in the phone's app bar.
  - **The phone's Block and Unblock:** that app bar is static and outside the panel, so they reach the panel through the panel's script (`ChatPanes.razor.js`), which also shows whichever applies ([SDD](../../docs/SDD.md#as-built-in-f10-2026-11-18)).
  - **The name:** the panel's header and `PhoneBar` (`TitleHref`, `TitleTip`) draw it as a link to `ChatDisplay.PeerPath`. The phone's app bar is static, so the panel's script removes or restores its address with the client page's access.
  - **Styles:** `.thread-menu`, `.title-link` and `.thread-notice` in `app.css`, with the prototype's `--elev-hover` shadow token.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD17 / R15 | A client and an accountant open a conversation on desktop and on 390 and 320 px phones, in light and dark; open More; block, then unblock, from the header and from the app bar; report the conversation; press the name; a client opens a new chat | One More icon at the right of the header, with nothing above the messages. Its menu names the other person's page (View profile, or View client details), Report conversation and Block {first}; Block asks first, and Escape or Cancel blocks nothing. The name, with a chevron, opens the same page; there's no View profile button or icon, in a thread or a new chat. While blocked the menu offers Unblock {first}, and the note keeps its Unblock. The other side sees the blocked note live. On phones the app bar is Back, the name, More and the theme icon, with no overflow. After a report, the thanks line is above the message box | Prototype checker (286 checks, 7 for this) and the options page's click checks. Web tests (`ReportPageTests`, `AccountDeletionTests`). Site Edge check, 40 of 40 ([evidence](../../docs/delivery/evidence/2026-12-03-f02-chat-header-site.md); the prototype's first version: [evidence](../../docs/delivery/evidence/2026-12-03-prototype-chat-header.md)). The name link and View profile in the menu: prototype checker (292 checks) and a site Edge check, 28 of 28 ([evidence](../../docs/delivery/evidence/2026-12-03-f17-chat-only-client.md)) |

## Directory pages: numbered pager, 2026-12-04 (BD18)

The user asked: "suggest another design for the pagination". The agent suggested three designs in chat:
- A, numbered pages (recommended);
- B, a range and two arrows;
- C, "Show more".

The user said "add option a to the prototype", and A became the prototype's default. Then they said "implement option a to the site", and it's built on the site the same day (`Pager.razor`).

- **Why the design before it fell short:**
  - Next moved: page 1 has no Previous, so Next sat elsewhere on page 2, and someone pressing it again had to aim again;
  - "Page 2 of 4" said where you are but not which accountants you're seeing;
  - you couldn't jump to a page.
- **What A shows, under the cards:**
  - Previous, the page numbers, then Next, with "Accountants 7–12 of 23" below them ("Accountant 13 of 13" when a page holds one);
  - each number is a link, read out as "Page 4", and the current one as "Page 4, current page" (`aria-current="page"`);
  - **the current page:** a pill in the cards' tag colour (`--primary-soft`, `--on-soft`) with a `--primary-edge` ring, so it isn't marked by colour alone.
- **Previous and Next keep their places:**
  - On the first and last page they're dimmed (`aria-disabled="true"`) and aren't links.
  - They sit at the row's edges, Previous at the left and Next at the right, with the numbers centred between them. The prototype first centred the whole row. Before the site was built the agent found that a centred row still moves them when a page shows more or fewer numbers: of 8 pages, page 1 shows `1 2 … 8` and page 2 `1 2 3 … 8`. The 2-page check hadn't caught it, so the prototype was changed the same day.
- **Which numbers show:**
  - **Wide screens:** every number up to 7 pages. With more, the first, the current with one each side, and the last, with "…" between; a gap of one page shows that number instead (page 5 of 8: `1 … 4 5 6 7 8`).
  - **Phones:** Previous and Next become 44 px arrow icons, and their names are still read out. Every number shows up to 3 pages; with more, the first, the current and the last (`1 … 4 … 8`). That's what fits 320 px with 44 px targets: 252 of the 259 px available. At 4 numbers it wouldn't fit.
- **Without script:** every number, Previous and Next is a plain link with the search, filter and sort, as today (`?page=n`), so Back and shared links keep working. A static page can't know the screen, so the page draws both sets of numbers and the stylesheet hides the other set (`.pg-wide`, `.pg-narrow`). On the site that's the phone breakpoint (`max-width: 47.4375rem`).
- **No scope change:** R01, R02 and BR02 are unchanged. The page size was still open then (PRD D05; 6 for now). Since 2026-12-04 it's 12, so the prototype's 8 accountants fit on one page and `pagesize=4` shows two.
- **Not suggested for the prototype:**
  - B, the range and two arrows, which can't jump to a page;
  - C, "Show more", which would change what `?page=` means and make long pages.
- **Prototype:**
  - `pagerHTML` and `pagerSlots` in `index.html`, with the `.pager.numbered` styles beside `.pager`;
  - `opt=pager-current` brings back the design before it;
  - `pagesize=1` to `5` and `dirpage=n` make the 8 synthetic accountants into more pages, for review only;
  - the "Directory pages" step at the end of the client flow in `options.html`, with the States "Eight pages, on page 4" and "Two pages".
- **Site:**
  - `Pager.razor` draws the pager, and `PagerLayout` (in `Components/Shared`) chooses the numbers for both sets and writes the range;
  - the styles are `.pager` and its parts in `app.css`. The prototype's ring token, `--primary-edge`, equals `--primary` in Paper & Forest, so the site uses `--primary`;
  - the links are the same addresses as before, built by `Display.DirectoryPath`.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD18 / R01, R02 | A visitor or client goes through the directory's pages on desktop and on 390 and 320 px phones, with 2 pages and with more | The numbers sit between Previous and Next, with the current page as a ringed pill and the range under them. Previous and Next stay at the row's edges on every page, however many numbers show, dimmed and not links at the ends. Of 8 pages, page 4 shows `1 2 3 4 5 … 8` on wide screens and page 5 `1 … 4 5 6 7 8`; phones show arrows and `1 … 4 … 8`, with 44 px targets and no overflow. The addresses are `?page=n` as before | Prototype checker (302 checks, 10 for this) and an options-page click check, 7 of 7 ([evidence](../../docs/delivery/evidence/2026-12-04-prototype-pager.md)). Site: `PagerLayoutTests` and `DirectoryPageTests`, and a site Edge check with 54 accountants ([evidence](../../docs/delivery/evidence/2026-12-04-f02-pager-site.md)) |

## Loading states in the prototype, 2026-12-04 (BD19)

The user asked whether the site had the prototype's loading patterns. The agent's review found the site had its failure states but none of the busy or loading states, apart from chat's message states, and that several states the [loading standard](../../docs/DESIGN.md#loading-and-busy-feedback) needs weren't drawn anywhere. The user said: "draw the pending states in the prototype first then start creating a plan to implement these things". The site's plan is [F18](../loading-feedback/spec.md).

- **The Response time control** (`speed=quick|slow`):
  - **Usual** keeps each screen's own timing; page moves stay instant, so every earlier check and review is unchanged;
  - **Quick** answers every wait in 0.2 s, and nothing shows;
  - **Slow** answers in 2 s, and the states below show.
- **Timing (D29):** one helper (`startWait`, `endWait`) shows an indicator only after 300 ms and keeps a shown one for at least 400 ms. A busy button shows at once. The directory's skeleton keeps its place but is hidden (`data-hidden`) for its first 300 ms.
- **Moving between pages (D33):**
  - a link keeps the old page and its address until the new one arrives, with a 3 px bar along the top of the window (`.pagebar`, a `--link` stripe on `--primary-soft`, named "Loading the page…");
  - the bar overlays the top edge, so showing it moves nothing;
  - a sort or page link on the directory also dims the old results to 0.3, not pressable and `aria-busy`. A page link then moves focus to the first new card, as before.
- **The chat panel connecting:** Send, Retry, Block and Unblock are disabled until the panel has connected, on a page move or a fresh load.
- **Busy Block and Unblock (D34):**
  - the dialog's Block shows the spinner and "Blocking…" and Cancel is disabled meanwhile; Unblock shows "Unblocking…";
  - a second press does nothing;
  - the button keeps its width: both labels share one grid cell (`.label-stack`), the hidden one `aria-hidden`. Delete my account uses the same.
- **The chat list refreshing (E1):** after a simulated incoming message, the list stays, dimmed under a thin bar named "Refreshing your chats…", until it reloads.
- **Not drawn:** the blocking dialog, which no screen in scope needs.
- **Prototype:**
  - the helpers `startWait`, `endWait`, `moveTo`, `dirMove`, `connectChat`, `busyLabel` and `refreshWrap` in `index.html`;
  - the styles after `.spin.lg`;
  - the "try" shortcuts in the notes for the directory, a chat and Chats.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD19 / DESIGN loading standard, D29, D33, D34 | Response time Slow: sort the directory, follow a link, open a chat, block and unblock, simulate an incoming message on Chats; then Quick | Nothing shows for the first 300 ms. Then the page-move bar, with the old page and address kept, and the dimmed results on a sort. The chat buttons are disabled while it connects. "Blocking…" keeps Block's width, with Cancel disabled. The chat list dims under a thin bar. With Quick, no bar, dimming or skeleton ever shows | Prototype checker, 12 checks for this ([evidence](../../docs/delivery/evidence/2026-12-04-prototype-loading-states.md)) |

## Name availability, 2026-11-16

This was a preliminary web survey for D01 and the open rename task ([record](../../docs/delivery/evidence/2026-11-16-name-availability.md)), not clearance. It found active "TaxBuddy" tax products in the Philippines (taxbuddyph.com) and India (taxbuddy.com), and a live US TAXBUDDIES mark for tax services. IPOPHL, WIPO and domain registrars were not searched directly. Nothing was decided; D01 stays with the owner.

## Evidence limits

Prototype verification cannot establish server authorization, real provider sign-in, delivery, persistence, production accessibility or release acceptance. D15's product accessibility targets remain open; tested widths and contrast are implementation observations. Results belong in [STATUS](../../docs/delivery/STATUS.md).
