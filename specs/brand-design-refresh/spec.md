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
- **No scope change:** R01, R02 and BR02 are unchanged. The page size is still open (PRD D05; 6 for now).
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

## Identity directions, 2026-12-16 (BD20)

**Status: decided 2026-12-16.** The owner chose A · Resibo the same day: see [BD21](#resibo-applied-to-the-prototype-and-the-site-2026-12-16-bd21). B and C stay as proposals, not chosen. The rest of this section is the proposal as it was recorded before the choice.

The user said: "provide new color theory, theme and design to make it playful but professional. provide a mascott a chibi of an animal that represents this app because my website looks so generic and ai slop so i want an identity". The agent wrote a brief from this. The user pasted the brief back as their request and approved the plan. The brief's rules:

- presentation only, with no new features, pages or behaviour;
- wording changes shown as samples and listed as proposals;
- pages keep working without script, with no new motion;
- assets local and openly licensed;
- the mascot decorative, hidden from screen readers, with nothing communicated by the mascot alone;
- the directions recorded as Proposed, with DESIGN's tables and `src/` unchanged.

Baseline: commit `f932413`, with only an untracked `.claude/` folder.

- **Diagnosis:** checked in the browser in phone and desktop frames, light and dark. Its findings:
  - one hue at one strength;
  - template devices: an uppercase eyebrow, a slogan headline, a filler art box, a lock trust line and a three-step "How it works", repeated in the workspace;
  - every surface the same 1 px box;
  - flat Quicksand 500;
  - no character;
  - grey icon-in-a-circle states;
  - a stock dark mode;
  - a lone sign-in card.

  The full list is in [DESIGN-DIRECTIONS](../../prototypes/DESIGN-DIRECTIONS.md#identity-directions-proposed-2026-12-16).
- **The three directions:** each has its own colour tokens (light and dark), one typeface, shapes, one signature device and a mascot.
  - **A · Resibo:** carbon indigo on receipt paper, with a pink highlighter. Torn receipt edge, carbon-copy shadows and a rubber stamp. Quicksand stays. Mascot: Linaw, a Philippine tarsier.
  - **B · Kaya Natin:** slate, an apricot sun block and a mango accent. Sticker outlines with solid shadows. Rubik. Mascot: Bitbit, an ant.
  - **C · Kalasag:** a night-teal band with a scale pattern, cream sheets and sea glass. Layered sheets behind cards. Bricolage Grotesque. Mascot: Kupkop, a Philippine pangolin.
- **Mascots:**
  - Original SVG drawn in code by `prototypes/identity-directions/generate.py`.
  - Each has five poses (main, greet, empty, success, apology) and a head that reads at 32 px.
  - Each has a character brief for an illustrator.
- **Where the mascot appears:**
  - It replaces the art box in the visitor's directory introduction, the app symbol at sign-in, and the icon in states drawn by `stateHTML`:
    - list and search icons show the empty pose;
    - the alert icon shows the apology pose;
    - the check icon shows the success pose;
    - user and chat icons show the greeting when signed out, and the empty pose when signed in;
    - the lock and connection icons keep their icon.
  - It is kept out of chat threads, workspace content, the editor, legal pages, and accountant cards and profiles, so it never looks as if it vouches for an accountant.
- **Wording:** only the introduction's eyebrow, heading and the line under it change in the prototype. The other lines are samples on the comparison page. Two first drafts were replaced before review, because they read as claims about the accountants, which Tax Buddy doesn't check: "who reads every receipt" and "in safe hands".
- **Survey (not clearance, D01):** a public web survey changed three things before review:
  - the carabao became the ant, because Lista has "Finn the Carabao";
  - "Silip" became Linaw, because of its meaning, a film title and Tarsi's peeking tarsier;
  - "Tong" became Kupkop, because *tong* is slang for bribe money.

  It also moved colours away from nearby brands. The sources are in the [evidence](../../docs/delivery/evidence/2026-12-16-prototype-identity-directions.md).
- **Critique before review:** a fresh agent, given only the brief and the screenshots, critiqued the three directions. Acting on it:
  - all three mascots were redrawn in places (Kupkop's snout and arms, Bitbit's antennae, legs and empty pose, Linaw's success eyes and empty pose);
  - B lost most of its outlines and shadows, so the stickers keep their weight;
  - C's mascot got a pale moon on the band;
  - A's dark highlighter became full-height pink under dark ink;
  - A's eyebrow became "Independent accountants", because "Free to browse" repeated the trust line.

  What it found and what changed are in the [evidence](../../docs/delivery/evidence/2026-12-16-prototype-identity-directions.md).
- **Tension with BD13 (one typeface matching the logo):**
  - A keeps Quicksand, so BD13 holds.
  - B and C each keep one family, but a different one. In the prototype their wordmark is set in that face as inline SVG text, as a proposal only.
  - If B or C is chosen, BD13 needs amending and the wordmark redrawing as outlines. The bubble-T symbol stays in every direction.
- **Prototype:**
  - The **Identity** control and the `identity` setting. Palette is disabled while an identity is on.
  - A `dir=normal|slow|empty|error` setting for the directory's states.
  - The helpers `IDENTITIES`, `identityOn`, `wordmarkSVG`, `mascotHTML` and `statePose` in `index.html`.
  - The styles in `prototypes/identity-directions/identity.css`.
  - The comparison page `prototypes/identity-directions/index.html`.
- **Not changed:**
  - DESIGN's tables, `src/`, the logo files and the favicon;
  - the default prototype, which still shows Paper & Forest with the art box;
  - motion, which stays limited to pressed, loading and sending feedback. Hover changes only colour and shadow.
- **Recommendation (for the owner to decide):** A · Resibo. It is the only idea that comes from the work itself. It keeps the logo and BD13, and stands apart from Philippine finance brands and both TaxBuddys. The trade-offs are on the comparison page.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD20 / DESIGN, D01 (proposal) | Open the comparison page, or the prototype with Identity A, B or C, on the directory, sign-in, an empty state, an error, a workspace and a chat, phone and desktop, light and dark | Current stays the default. Each direction applies its tokens and token-coloured logo, and meets 4.5:1 for text and 3:1 for control edges, including its introduction's own pairs. The mascot shows only where listed, as a decorative image, and every state keeps its words. Nothing overflows at 1440, 700, 390 or 320 px | Prototype checker, 136 identity checks ([evidence](../../docs/delivery/evidence/2026-12-16-prototype-identity-directions.md)); screenshot review. Not user testing, screen readers, real devices or clearance |

## Resibo applied to the prototype and the site, 2026-12-16 (BD21)

**Superseded in part on 2026-12-17 by [BD22](#resibo-quiet-2026-12-17-bd22):** the owner kept Resibo's colours and logo files, removed Linaw and the devices (highlighter, torn edge, stamp, dashed rules, carbon shadows) from the site and from the prototype's default, and replaced the introduction's eyebrow and title. The record below is BD21 as built.

The user said "go with Resibo and apply it to the site", then "continue". This chooses A · Resibo from [BD20](#identity-directions-2026-12-16-bd20) and authorizes applying it to the site. BD20's rules still hold:

- presentation only, with no new features, pages or behaviour;
- pages work without script, with no new motion;
- assets are local and openly licensed;
- Linaw is decorative and hidden from screen readers, and nothing is said by Linaw alone.

Baseline: commit `f932413` with BD20's uncommitted work.

- **Prototype:**
  - A · Resibo is the default identity.
  - The Identity control keeps "Paper & Forest (before 2026-12-16)" as the design before. Its setting is `identity=forest`, formerly `current`.
  - B and C stay in the control, marked "not chosen".
  - The Palette options apply only under Paper & Forest.
  - With Resibo the logo comes from the logo files; with the others it is the token-coloured inline logo.
- **Logo files and favicon:** the same shapes (BD12), recoloured to Resibo:
  - forest `#245C46` to indigo `#3B3486`;
  - ink `#1E332C` to `#1E1B3A`;
  - the dark files' sage `#B7D8A4` to lavender `#BDB5FF` and `#EEF1E7` to `#EEEBFA`.

  This applies in `prototypes/assets/` and `src/TaxBuddy.Web/wwwroot/images/`, which stay identical.
- **Site tokens:** in `src/TaxBuddy.Web/Styles/app.css`, `:root` and both dark blocks take Resibo's values.
  - New tokens: `--carbon`, `--carbon-strong`, `--hl`, `--on-hl` and `--rule`.
  - Corners: `--r-md` is 6 px and `--r-lg` 8 px.
  - `--elev` and `--elev-hover` are `none`: the carbon shadows replace the soft ones.
  - DESIGN's palette table holds the values.
- **Site components:** a new "F02 BD21" section at the end of the stylesheet ports `identity.css`'s Resibo rules and the shared mascot rules:
  - carbon-copy shadows on cards, the profile, its side card, workspace panels and people;
  - the introduction as a receipt with a torn edge. On wide screens the search sits on it under a dashed tear line, with no panel of its own;
  - the pink highlighter under one word of the title;
  - the stamp eyebrow and stamped workspace statuses;
  - dashed rules and ringed step numbers;
  - sign-in as a receipt on wide screens.

  The art box's rules are removed. Utilities in the markup changed to match: the search panel's utilities are gone, and the search box, the service menu and the card link's focus outline have 6 px corners.
- **Linaw on the site:**
  - `Components/Shared/Mascot.razor` draws one pose as `<img alt="" aria-hidden="true">`, with its width and height set.
  - The five poses are in `wwwroot/images/linaw/`, copied unchanged from `prototypes/identity-directions/resibo/`. A test keeps the two copies identical.
  - **Directory introduction (visitors only):** Linaw holding a receipt replaces the art box. It is 220 px on wide screens; on phones it stands beside the subtitle, and under 340 px it is 84 px on the search panel.
  - **Sign-in:** Linaw waving replaces the app symbol.
  - **States (`StateMessage`):** the pose follows the icon, as the prototype's `statePose` does (`MascotPoses.ForStateIcon`). Other icons, such as the lock, keep their circle.
  - **Kept out**, as in BD20: chat threads, workspace content, the editor, legal pages, and accountant cards and profiles.
- **Wording:** only the introduction changes, to the prototype's Resibo lines:
  - eyebrow "Independent accountants";
  - title "Bring your receipts. Find your accountant.", with "receipts" highlighted;
  - subtitle "Compare independent accountants by service and experience. Message the one who fits when you're ready."

  The other samples on the comparison page are not adopted.
- **Two corrections, made in the prototype first and then on the site:**
  - The highlighted word is a `span`, not `mark`. It is emphasis by design, not a search match, and some screen readers announce `mark` as "highlighted" inside the title.
  - On wide screens each How it works step is a padded slip. Before, the step number touched the shadowed box's edge.
- **Not changed:** behaviour, routes, data, the typeface (Quicksand, so BD13 holds), and motion. Pressing the main button moves its shadow closer, with no animation.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD21 / DESIGN, BD20 decision | Open the site's directory as a visitor and signed in, sign-in, the not-found page and the directory's unavailable state, phone and desktop, light and dark; open the prototype with no settings | The prototype opens in Resibo with the logo files. The site matches it: Resibo tokens in light and both dark blocks, the receipt introduction with the new wording, and Linaw as a decorative image with `alt=""` and `aria-hidden="true"` in the visitor's introduction, at sign-in and in states, never on cards or profiles or for signed-in people in the introduction. Every state keeps its heading and text. Nothing overflows at 1440, 390 or 320 px | Release build; the test suite on a local PostgreSQL 17.11, where the 14 new `MascotTests` and the new assertions in `DirectoryPageTests` and `ProfilePageTests` pass, and the 133 failures are the same as on the committed baseline (stale `?notice=` redirects since 2026-12-08), so the new signed-in check in `SignInTests` didn't run; the prototype checker, 451 of 451; screenshots of the running site ([evidence](../../docs/delivery/evidence/2026-12-16-f02-resibo-site.md)). Not user testing, screen readers, real devices or clearance |

## Resibo, quiet, 2026-12-17 (BD22)

**Decided by the owner on 2026-12-17:** "Tax Buddy should look simple, clean and professional. Tone down the F02 BD21 'A · Resibo' identity into a quiet version, and remove the mascot from the site." The brief keeps the Resibo colour tokens, the recoloured logo and favicon, Quicksand and BD21's wording, and removes the mascot and the playful devices "from the site and from the prototype's default look", with "plain panels with one quiet border instead". BD20's identity-directions page and its mascot art stay in `prototypes/` as history. Presentation only; pages work without script; motion unchanged.

Baseline: commit `f932413` with BD20's and BD21's uncommitted work.

- **Prototype (first):**
  - A new identity, `quiet` ("Resibo, quiet"), is the default. It takes Resibo's token block (light and dark, shared with `resibo`) and the logo files, and none of the shared identity rules, devices or mascots. A short "Resibo, quiet" section in `identity-directions/identity.css` gives the introduction the tokens' 8 px radius and one column, takes the search out of its own panel (space sets it apart), and lifts the title's 610 px width limit so the one-sentence title sits on one line on wide screens.
  - `resibo` keeps BD21's look, with Linaw, for comparison with B and C and for the history page. Its label says it was toned down on 2026-12-17.
  - `mascotOn()` decides where a mascot may show: every identity but `forest` and `quiet`.
- **Site:**
  - The "F02 BD21" section at the end of `Styles/app.css` is removed, so the plain components come back on Resibo's tokens: one 1 px border, no shadow (`--elev` stays `none`), radii from the tokens.
  - The introduction, the directory cards, the profile's main panel and its side cards take `--r-lg` (8 px) in place of 20, 12, 12 and 10 px, as in the prototype's quiet section; the card link's focus outline follows (`after:rounded-[var(--r-lg)]`). The introduction has one column; on wide screens the search sits 24 px below the subtitle with no panel of its own.
  - Found while checking the site, and fixed there: the site's generic `.row` rule (an editor row) also matched How it works (`ol.steps.row`) and drew a border and background around the three steps. The prototype doesn't have that frame. `.steps.row` now sets `border: 0; background: none`. This predates BD21.
  - Tokens removed: `--carbon`, `--carbon-strong`, `--hl`, `--on-hl` and `--rule` (BD21 only), and `--hero-art` with `--color-hero-art` (unused since BD21 removed the art box). Both dark blocks stay identical.
  - Linaw is removed: `Mascot.razor`, `MascotPose.cs`, `MascotTests.cs` and `wwwroot/images/linaw/`. `StateMessage` and the sign-in page are back to their `f932413` versions: the state's icon in its circle, and the app symbol at sign-in.
  - The introduction has no eyebrow and its title has no width limit (see Wording). The eyebrow style itself stays for the workspace introduction.
  - The new-message email's footer is `#5B5772`, Resibo's muted colour, in place of Paper & Forest's `#556259`.
- **Wording, decided by the owner the same day:** "keep the sentence breaks and apply both wording proposals". The visitor's introduction has no eyebrow (it repeated the subtitle's "independent accountants") and the plainer title "Find an independent accountant." in place of "Bring your receipts. Find your accountant.". BD21's subtitle stays: "Compare independent accountants by service and experience. Message the one who fits when you're ready." The title is one sentence, so the per-sentence spans went with the old title; the decision on wrapping holds: no balanced wrapping. With BD21's 610 px limit the new title left "accountant." alone on a second line on wide screens, so the limit is lifted and the title sits on one line there; on phones it wraps naturally (two lines at 390 px, three at 320 px).
- **Skills used as checklists** ([evidence](../../docs/delivery/evidence/2026-12-17-f02-quiet-resibo.md)):
  - The unslop audit (canon `public-2026.11.06-1`), before and after. Its findings inside this change were fixed: carbon shadows (DEC-4), the gradient torn edge and highlighter (DEC-9), dashed rules and the search panel inside the introduction's panel (DEC-2, DEC-3), the stamp above the title (DEC-7, ST-5), and `text-wrap: balance` on the two-sentence title (KR-7). The rest are listed as proposals.
  - ui-ux-pro-max (third-party; its scripts were read first and only its read-only checklists used). Its palettes, fonts and style presets were not used.
  - Anthropic's frontend-design skill isn't installed in this environment, so it wasn't used.
- **Conflict between the two skills, decided by the owner on 2026-12-17:** ui-ux-pro-max recommends balanced wrapping on short headings (`heading-line-balance`); unslop's KR-7 counts `text-wrap: balance` on a title of two sentences as a finding. Neither PRD, SDD nor DESIGN decided it, so the owner was asked, and chose KR-7: "keep the sentence breaks". No balanced wrapping.
- **Not changed:** behaviour, routes, data, the typeface, motion, the logo files and favicon, BD20's identity-directions page and its mascot art.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD22 / owner decision 2026-12-17 | Open the prototype with no settings (directory, sign-in, the directory's empty and failed states, the error page), and the site's directory (results, empty, unavailable) and sign-in, at 320, 390 and 1440 px, light and dark | The prototype opens in "Resibo, quiet". Prototype and site show Resibo's colours and logo on plain panels with one border and no shadow, with no mascot, highlighter, torn edge, stamp or dashed rules; states show their icon and keep their words. The visitor's introduction has no eyebrow and the title "Find an independent accountant.", without balanced wrapping, on one line at 1440 px. Text meets 4.5:1 and control edges 3:1 in light and dark. Nothing overflows | Release build with 0 warnings; 242 unit tests pass; web tests on a local PostgreSQL 17.11, where the BD22 directory assertions and the dark-block test pass and the 133 failures are the known stale `?notice=` expectations, none new; the prototype checker, 480 of 480, with quiet contrast and plain-panel checks in light and dark; 24 screenshots of the running site with no overflow, mascot, highlighter or shadow; unslop before and after ([evidence](../../docs/delivery/evidence/2026-12-17-f02-quiet-resibo.md)). Not the owner walkthrough, signed-in pages in a browser, screen readers, real devices or user testing |

## unslop audit fixes, 2026-12-17 (BD23)

**Decided by the owner on 2026-12-17:** after the unslop audit of the site, whose eight fix plans are in [plans/](../../plans/README.md), the owner said "execute the plans, add the chevron, drop the inner frames". The two open choices both took route A:
- the phone "How it works" toggle gets the icon set's chevron;
- both nested frames lose their inner box: the For accountants benefits, and the service request's "About" the client.

Presentation only. Pages work without script, and nothing changes in behaviour, routes or data.

Baseline: commit `f932413` with BD20's to BD22's uncommitted work.

Each fix went into the prototype first, then into the site through the tokens.

- **Layers keep a shadow** (plan 001; unslop KR-5, DEC-4).
  - A new site token, `--shadow`: `0 10px 30px` at 18 % ink in light, and 50 % black in both dark blocks. These are the prototype's values.
  - It is used by the bottom sheet, the toast and the chat's More menu. The prototype's sheet and toast already used it; its More menu (`.opt-more-menu`) now does too.
  - Cards and panels stay flat: `--elev` and `--elev-hover` stay `none`.
  - Reading of BD22: the owner removed BD21's carbon shadows from panels, and these three are layers above the page, not panels. DESIGN's word "menus" in the no-shadow list was the agent's wording, so it was corrected.
- **Phone touch targets of 44 px** (plan 002; KR-3):
  - footer links have a 44 px minimum width;
  - the legal contents links are 44 px tall;
  - the app-bar logo link is 44 px tall;
  - chips are 44 px tall on phones. The prototype's phone frame already had this; the site had not ported it.
- **Press feedback** (plan 003; KR-10). Buttons, icon buttons and chips scale to 0.96 over 140 ms when pressed. With reduced motion they don't move.
- **Paragraphs** (plan 004; KR-7). `text-wrap: pretty`. Headings keep BD22's normal wrapping.
- **Icons in place of typed characters** (plan 005; ST-1, KR-11).
  - ✓ ○ ★ are outside Quicksand's character set, so each device drew them in its own font.
  - Task status now uses the set's `check` and a new `circle`, and the stars use a new `star`, filled. The icons were added in `Icon.razor` and the prototype's `ICONS`.
  - Colours, labels and screen-reader text are unchanged.
- **Benefits line up** (plan 006; ST-3). Each benefit starts at the top of its cell (`align-content: start`).
- **Chevron on the phone How it works toggle** (plan 007, route A; J-12). It points right when closed and turns down when open.
- **No box inside a box** (plan 008, route A; DEC-2, DEC-3).
  - The benefits lose their border and tint.
  - The compact About-client inside the service request has one rule above it, in place of a second box.
  - Found while executing: without boxes, the benefits' 10 px gap left the three columns nearly touching. The gap is now 16 px between rows and 24 px between columns, from the spacing scale.
- **Profile contact links on phones** (fixed after the plans; the owner: "fix it"; KR-3).
  - Found while checking the plans on the running site: the email, phone and website links on an accountant's profile were 23 px tall on phones.
  - Each contact row is now 44 px tall on phones, and its link fills that height.
  - Site only: the site has linked these since F01, while the prototype shows them as text, so the prototype has no link to change. DESIGN's Profile row records the difference.
  - Desktop stays 23 px, which is fine for a mouse.
- **Prototype checker.** 14 new checks, 494 in all:
  - the menu shadow in light and dark;
  - the 44 px phone targets;
  - the chevron, closed and open;
  - paragraph wrapping;
  - press feedback, with and without reduced motion;
  - the benefits and the About-client without inner boxes;
  - the stars, the picker and the task status as icons.
- **Not changed:**
  - desktop control sizes: the 36 px site-bar links and chips stay as a soft KR-3d note;
  - the prototype's phone checkbox tick (`::after` "✓"), which the site doesn't have;
  - the email templates.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD23 / owner decision 2026-12-17 | Open the prototype and the site at 390 and 1440 px, light and dark: the directory, For accountants, privacy, sign-in, a service workspace with tasks, a service request seen by the accountant, the review page, a profile with reviews, a chat with its More menu open, the report page, and a toast | The More menu, the toast and the sheet have a soft shadow; cards and panels don't. On phones the footer, legal contents, logo link and chips are at least 44 × 44 px. Buttons shrink to 0.96 while pressed, except with reduced motion. Paragraphs wrap `pretty`. No typed ✓ ○ ★ remain: tasks and stars are icons. The benefits sit flat and line up. The About-client has one rule, not a box. The phone How it works chevron turns down when open. Nothing overflows | Release build with 0 warnings. The dark-block tests pass, and the web tests show the same 133 known failures as BD22, none new. In a scratch copy with the stale sign-in assertion relaxed, the chat, client details, report, review, profile, directory and service tests pass. Prototype checker 494 of 494. Measurements and screenshots of the running site on a local PostgreSQL ([evidence](../../docs/delivery/evidence/2026-12-17-f02-unslop-fixes.md)). Not the owner walkthrough, real devices or screen readers |

## Signal: charcoal and green, rail navigation and motion, 2026-12-17 (BD24)

**Decided by the owner on 2026-12-17.** The owner asked the agent to explore the Trelio demo, a paid sales-CRM template by codeandchill.store at `demo.codeandchill.store/trelio/home`, and to "get ideas" for its dashboard theme, navigation and animation. The agent reviewed it twice: its stylesheet and script on the first pass, then screenshots in headless Chromium. The owner then said "migrate this app into this setup" and answered the agent's four questions:

| Question | The owner's answer | Replaces |
|---|---|---|
| Look | "Trelio shape and palette": a framed rounded panel, 24 px cards without borders, pill buttons, and a charcoal-and-green palette of Tax Buddy's own values modelled on the demo. The logo is recoloured | BD22's plain panels (1 px border, no shadow, 6–8 px corners) and the Resibo colours of BD21 |
| Desktop navigation | "Rail, icons with labels": a left rail in a pill group, with a short label under each icon and a disc that slides to the current item. A top bar holds the account link or Sign in, and the theme switch. Since 2026-12-18 the labels are hidden on screen ([BD28](#icons-only-rail-and-avatar-only-account-button-2026-12-18-bd28)) | The top site bar of BD10 and BD11 |
| Motion | "Interaction + page-load entrances": the sliding disc, a circle reveal when the theme changes, and press feedback. On top of those, content rises into place when a page loads. All of it is CSS, so it works without script, and reduced motion turns it off | DESIGN's Motion row (BD23: pressed, loading and sending feedback only). It also overrides unslop's KR-15 ("no animation on first render") for page content |
| Dashboard | "Also build the accountant dashboard": the prototype's archived option B, as [F20](../accountant-dashboard/spec.md) | The 2026-11-26 decision to archive it (STATUS) |

**Provenance.** Only ideas were taken. The demo's licence says "All rights reserved. Licensed, not sold", so no code, CSS, image, font or text was copied from it. The colour values below are Tax Buddy's own, chosen to pass contrast. The demo's typeface, Urbanist, is not used: Quicksand stays, because the owner set it to match the logo in BD13 and none of these answers changed that.

The name "Signal" is the agent's working label for this look (charcoal and signal green). The prototype's Identity control uses it, and DESIGN can rename it.

- **Prototype (first):**
  - A new identity, `signal`, becomes the default. It has its own token block for light and dark, and the shape rules in the next bullet.
  - `quiet` (BD22), `resibo`, `forest` and BD20's B and C stay as history.
  - The shell changes for every identity, since navigation isn't part of one identity: a rail on desktop and a floating tab bar on phones.
  - Dashboard option B becomes the default for accountants.
- **Shapes:**
  - Desktop: the page sits in one panel with 32 px corners on a darker frame.
  - Cards and panels have 24 px corners and no visible border (a faint 8 % line in the theme's ink). Small panels and fields have 12 px corners. Buttons and chips are pills.
  - In light, cards get one soft shadow. In dark, they get none; the difference in surface colour separates them.
  - Layers above the page (the sheet, the toast, the menu and the phone tab bar) keep `--shadow`.
- **Colour roles:**
  - The main button is an ink pill (`--pill` and `--on-pill`): near-black in light, near-white in dark. The rail's disc uses it too.
  - Green is `--primary`: links, focus, the current item's accents, the unread badge and filled accents such as the chat's own messages.
  - Success shares green's hue, so DESIGN's rule "no brand hue is shared with danger, warning or success" is dropped. Success states keep their icon and text, so colour is never the only signal.
- **Navigation:**
  - **Desktop, from 760 px:** a sticky rail on the left, with the symbol at the top and one pill group of items. Each item is an icon in a 48 px circle with a short label below it:
    - for accountants: Dashboard, Accountants, Chats (with the unread badge), Clients;
    - for clients: Accountants, Chats, My accountants;
    - for visitors: Accountants, Chats.
  - The current item's circle is the ink disc. The disc slides from the previous item when the page changes, and is hidden on pages with no current item.
  - A top bar in the panel holds, on the right, the avatar and name linking to Account, or "For accountants" and Sign in, then the theme switch.
  - The footer stays at the end of the panel.
  - **Phones:**
    - The app bar is unchanged.
    - The tab bar floats 10 px from the edges and the bottom (above the safe area) as one pill. The current tab is an ink pill that slides between tabs.
    - Accountants get Dashboard in place of Accountants, as in option B.
  - **Unchanged:** the links' addresses, their accessible names (the visible label is in the name), `aria-current`, and which item is current (NavSection, plus Dashboard).
- **Motion:**
  - One easing token, `--ease` (`cubic-bezier(.22, 1, .36, 1)`).
  - **The disc and the tab pill:** CSS moves them from a position index that the server writes (`--i`), over 450 ms. Since 2026-12-18 they stretch and snap instead ([BD30](#worm-style-navigation-indicator-2026-12-18-bd30)). This needs no script. On Blazor's enhanced navigation the layout's elements stay in the page and only the index changes, so the move animates. A full page load starts in place.
  - **Entrances:** the page's content blocks rise 16 px and fade in over 600 ms. Cards and tiles in a grid follow one another 60 ms apart; from the seventh on they arrive together, so nothing waits longer than 300 ms.
    - The navigation, the top bar, the app bar and the footer don't move.
    - A full page load plays the entrances from the server's markup. After an enhanced navigation, the page script replays them, because Blazor keeps the elements it can reuse.
  - **Theme:**
    - With script and a browser that has view transitions, pressing the theme switch posts the same form in the background. The new theme then spreads from the button as a growing circle over 500 ms.
    - Without either, or with reduced motion, the plain form posts and the page reloads in the new theme, as before.
  - **Press feedback (BD23):** unchanged, a scale of 0.96 over 140 ms.
  - **Reduced motion:** the stylesheet's existing rule stops every animation and transition. The page script checks the same setting before the theme reveal.
- **Wording:**
  - The rail's directory label is "Accountants", as on the phone tabs, in place of "Find an accountant". The rail has room for one short word.
  - Everything else is unchanged.
- **Not changed:** routes, data, sign-in, the typeface, the footer links, the states' wording, the logo's shapes (only its colours change) and the email templates.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD24a / owner decision 2026-12-17 | Open the prototype with no settings and the site's directory, a profile, sign-in, Chats, the workspace, Account and the dashboard, at 320, 390, 1024 and 1440 px, light and dark | The Signal palette and shapes are shown: the framed panel on desktop, 24 px cards, ink pill buttons, green links and focus, and the recoloured logo. Text meets 4.5:1 and control edges 3:1 in both themes. Nothing overflows or hides behind the floating tab bar | Prototype checker; screenshots of the running site; contrast measured in the checker or the evidence |
| BD24b / owner decision 2026-12-17 | On a desktop width, use the rail; on a phone width, use the tab bar; as a visitor, a client and an accountant | The items and their order match the Navigation bullet. Exactly one item has `aria-current="page"` on pages with a current item, and none elsewhere. Each item's accessible name includes its visible label. Keyboard focus shows on each item | Web tests on the rendered HTML; keyboard check in a browser |
| BD24c / owner decision 2026-12-17 | Move between two pages through the rail or the tabs with motion allowed; then repeat with reduced motion | With motion, the disc or pill slides to the new item and the content rises in. With reduced motion, nothing moves, and pages show at once in their final state | Browser check with and without emulated reduced motion |
| BD24d / owner decision 2026-12-17 | Press the theme switch with script, with script disabled, and with reduced motion | With script, the theme changes in place with a circle from the button, and the choice is stored. A reload keeps it. Without script, or with reduced motion, the form posts and the page reloads in the new theme. Keyboard focus stays on the switch | Browser check in each mode; the existing theme tests stay green |

**Result, 2026-12-17 (agent-observed, [evidence](../../docs/delivery/evidence/2026-12-17-f02-f20-signal-dashboard.md)):** built in the prototype, then the site. The prototype checker passes 526 of 526, the web tests 241 of 241 and the unit tests 244 of 244. On the running site in Chromium: the directory, the dashboard, Clients, My accountants, a service request and Chats at 320 to 1440 px in both themes (a profile, sign-in and Account were not screenshotted); BD24b–d's slide, entrance, reveal and reduced motion as measured in the evidence. The switch without script was not retried; it is the unchanged form. Recorded deviations and limits:
- the entrance is CSS, so it also plays when a form loads the page again (the site's forms are not enhanced);
- cards keep a soft shadow in light, against BD23's "shadows only for layers" (unslop DEC-4), because the chosen shape has it;
- the green primary shares its hue with success; success states keep their icon and words;
- the entrance's `animation-fill-mode` is `backwards` on the site (the prototype uses `both`), so no transform stays behind to trap fixed overlays;
- the site's rail sticks to the top while the page scrolls; the prototype's frame doesn't scroll, so it has no such case.

Owner walkthrough pending (G9).

## Reference text sizes and icon look, 2026-12-17 (BD25)

**Decided by the owner on 2026-12-17**, after BD24: "also use the same font size and icons" as the Trelio reference. Asked two questions, the owner chose:

| Question | The owner's answer |
|---|---|
| Typeface | "Sizes only, keep Quicksand": the reference's text sizes; Quicksand stays (BD13) |
| Icons | "Restyle our own set": the site's own icons, drawn in the reference's style and at its sizes |

**Provenance.** The sizes and the stroke weight were measured from the reference's stylesheet; nothing was copied. Its icons are its own drawings in an "All rights reserved" product, so no path was taken. The three redrawn icons use Tax Buddy's own coordinates.

- **Text sizes** (tokens `--fs-*`; the prototype's Tax Buddy look and the site):

  | Token | Size | Used for |
  |---|---|---|
  | `--fs-2xs` | 11 px | tab and rail labels, badges |
  | `--fs-xs` | 12 px | pills, small print |
  | `--fs-sm` | 12.5 px | secondary text, small buttons, chips |
  | `--fs-md` | 13.5 px | buttons, controls, links in rows |
  | `--fs-base` | 14 px | body text (was 15 px) |
  | `--fs-lg` | 15 px | lead text, row titles |
  | `--fs-xl` | 17 px | section and card titles |
  | `--fs-2xl` | 20 px | larger section titles, the phone app bar title |
  | `--fs-3xl` | 22 px | panel headings, stat numbers |
  | `--fs-4xl` | 26 px | large numbers and sub-page titles |
  | `--fs-title` | `clamp(28px, 2.6vw, 38px)` | page titles, the introduction's title |

  Inputs stay 16 px, so phones don't zoom. Weights, line heights and letter spacing don't change.
- **Icons:**
  - Lines are 1.7 px on the 24 px grid (were 2), with round caps and joins.
  - Sizes by place: 20 px by default (the site's default was 18), 21 in the rail (was 20), 20 in the tab bar (was 22), 18 for the theme switch (was 20). Pills and badges stay 14, the stars 15, and inline icons 16. The 18 px icons in banners, the search field and contact rows stay 18, as in the prototype and as the reference draws its field and tile icons. The large state icons keep their size.
  - `chat` is redrawn as a rounded speech bubble with two text lines, in our own coordinates. `list` (lines with dot bullets) and `home` (a house with a door) already have the reference's shapes and keep their drawings, as do the other icons.

| ID / requirement | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD25a / owner decision 2026-12-17 | Open the prototype with no settings and the site, at 320, 390, 1024 and 1440 px | Body text 14 px, buttons 13.5 px, tab and rail labels 11 px, page titles between 28 and 38 px, in Quicksand | Prototype checker; running site |
| BD25b / owner decision 2026-12-17 | Look at the icons in the rail, the tabs, the top bar, rows and pills | Lines 1.7 px; 21 px in the rail, 20 px in the tabs, 18 px on the theme switch; the new chat bubble | Prototype checker; running site |
| BD25c / owner decision 2026-12-17 | The same pages | No horizontal overflow; phone controls at least 44 px; the titles still fit | Prototype checker; running site |

**Result, 2026-12-17 (agent-observed; committed on 2026-12-18 in `d7c12d9`):** built in the prototype and the site. The prototype checker passed 529 of 529, the web tests 241 of 241 and the unit tests 244 of 244. On 80 views of the running site, BD25a and BD25b held: body 14 px in Quicksand, buttons 13.5 px, labels 11 px, page titles 28 to 37.44 px, every icon with 1.7 px lines at 21, 20 and 18 px by place. BD25c held except on My profile at 320 px, where the two month fields overflow by 17 px. That overflow predates BD25 (26 px at the old 15 px text) and is not fixed here. Owner walkthrough pending. ([Evidence](../../docs/delivery/evidence/2026-12-17-f02-bd25-sizes-icons.md).)

## Account menu, proposed 2026-12-18 (BD26)

**Approved and built 2026-12-18** (owner: "go with your recommendations and build all three"); see the result below. Proposed earlier that day: on 2026-12-17 the user reviewed the Trelio demo's account menu for ideas, and on 2026-12-18 asked to plan it. The demo's licence allows ideas only. What the demo does, observed in Chromium that day:
- the avatar with a chevron opens a dropdown of eleven items;
- focus moves to the first item;
- Escape closes it, but leaves focus on the page instead of the avatar;
- on phones it is the same dropdown, with 40 px rows.

**Today:** on desktop the top bar's account pill (avatar and name, `SiteUser`) is a link to Account. Account lists the workspace, My profile (accountants), email notifications, Sign out and Delete account.

**Proposed** (desktop only, from 760 px, where the top bar shows):
- The pill becomes a button with the avatar, the name and a chevron. It opens a small menu under it. The menu holds:
  - the name and the role;
  - Account;
  - My profile and portfolio (accountants);
  - Help;
  - Sign out, as today's form with its antiforgery token.

  The rail's items (Chats, Clients or My accountants) aren't repeated. Delete account stays on Account only.
- The theme switch stays its own button beside the pill (BD14). The demo's Light, Dark and "Match system" choices are **not** proposed: that would bring back the three-way choice BD14 replaced. It is an owner decision if wanted.
- **Built with the browser's popover** (`popovertarget`), so no Tax Buddy script is needed to open it:
  - Escape and a click outside close it;
  - focus returns to the button;
  - Tab moves into the menu.
  - It holds plain links and the form, not a `role="menu"`, which would promise arrow keys and need script.
- **Without popover support,** the pill stays today's link to Account. CSS `@supports selector(:popover-open)` shows the button only where it works.
- **After a move inside the site** (enhanced navigation), the module script closes an open menu on `enhancedload`. Without script, the full page load closes it anyway.
- **Placement:** under the pill, aligned to its right edge, and it stays with the pill while the page scrolls (unslop ST-4). CSS anchor positioning is used where the browser has it; elsewhere the menu closes on scroll. To be settled in the prototype.
- **Motion and look:**
  - it fades in and drops 4 px over 140 ms as a transition, so it can be interrupted (KR-13, KR-16);
  - with reduced motion it only appears;
  - it takes the existing layer shadow, as a real layer (DEC-4);
  - rows are 44 px, and the focus ring shows.
- **Phones:** unchanged. The Account tab stays the way to these links.

**Authorities:** no PRD change. It only regroups existing links: Account (R25), My profile (R05), Help (R17) and Sign out (R04, GS06). If approved, DESIGN's site shell row and SDD's render mode row (a static popover with a form) change.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD26a / proposal | A signed-in user on desktop presses the account button | The menu opens under it with the name, role, Account, My profile (accountants only), Help and Sign out | Prototype checker; web test (markup); running site |
| BD26b / proposal | Escape, or a click outside | It closes and focus is back on the button | Prototype checker; running site |
| BD26c / R04 | Sign out from the menu | Signed out as today, on the directory with the notice | Web test |
| BD26d / proposal | A link in the menu, with enhanced navigation | The new page shows and the menu is closed | Running site |
| BD26e / proposal | A browser without popover support | The pill is the link to Account, as today | Running site with the feature hidden |
| BD26f / DESIGN | Phones; reduced motion; light and dark | Phones unchanged; nothing moves with reduced motion; text and focus meet contrast | Prototype checker; running site |

**Result, 2026-12-18 (agent-observed, committed in `d7c12d9`, [evidence](../../docs/delivery/evidence/2026-12-18-f21-f02-updates-menu-search.md)):** built in the prototype, then the site (`SiteUser`, `app.css`, the module script). The prototype checker passes 547 of 547 and the web tests 251 of 251, including `TopBarTests`. On the running site in Chromium, with signed-in pages saved by the tests:
- BD26a: the menu opens 8 px under the button with right edges aligned, 260 px wide, rows 44 px; three links and Sign out for a client, plus My profile and portfolio for an accountant.
- BD26b: by keyboard, Enter opens it, Tab moves to Account, Escape closes it and focus is back on the button. A click outside was checked only by the prototype checker.
- BD26c: the menu's form signs out to `/?notice=signed-out` (web test).
- BD26d: after an enhanced move to a signed-in page, the kept menu element is closed. The module script didn't load on a saved page opened from a file, so it was loaded by hand for this check; on the live site it loads.
- BD26e: emulated by rewriting the stylesheet's `@supports` tests, since this Chrome can no longer switch popover off. The link to Account shows and the button doesn't. This check found that the menu itself would show there, because such a browser doesn't hide a `popover` element; a rule now hides it (site and prototype).
- BD26f: the top bar isn't on phones; with reduced motion the menu's transition is 0 s; both themes screenshotted.

Deviations and limits:
- The current page's item uses `--primary`, the site's link colour. The prototype's `--link` token doesn't exist on the site.
- Without anchor positioning the menu has a fixed place under the top bar's right end and closes on scroll. Not exercised: this Chrome can no longer switch anchor positioning off.
- Contrast of the menu text and focus ring was not measured; they use the existing text, link and focus tokens.
- The owner walkthrough is not done.

## Search in the top bar, proposed 2026-12-18 (BD27)

**Approved and built 2026-12-18** (owner: "go with your recommendations and build all three"); see the result below. Proposed earlier that day: on 2026-12-17 the user reviewed the Trelio demo's top-bar search for ideas, and on 2026-12-18 asked to plan it. The demo opens a full command palette from a search field with a ⌘K hint. That palette is **not** proposed: it needs script, a data feed the SDD doesn't allow without a decision, and keyboard shortcuts.

**Today:** the directory's search (R02, D05) is only on the directory, a plain GET form with `q` and `service` (C03).

**Proposed** (desktop only, from 900 px):
- A search field at the left of the top bar on every page except the directory, which keeps its own large search. It is shown to visitors, clients and accountants.
- It is a plain GET form to `/` with `q`, `role="search"`. Enter shows the directory with the results and the words in its own field. It works without script; the directory's request limits (F19) apply as they already do.
- A visible magnifier, a label for screen readers ("Search accountants") and the placeholder "Name, city or service". It is 44 px tall, and its text is 16 px, as every input.
- **Below 900 px** the field is hidden, as "For accountants" already is, so the top bar never crowds.
- **Phones:** unchanged. The Accountants tab opens the directory with its search on top.
- No ⌘K, no suggestions while typing, no palette.

**Authorities:** no PRD change. It is a new way into R02's search. If approved, DESIGN's site shell row and SDD's render mode row change.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD27a / R02 | On any page but the directory, desktop, type "cebu" and press Enter | The directory shows the matching accountants with "cebu" in its search field | Web test; running site |
| BD27b / R02 | Press Enter with the field empty | The full directory, as its own empty search gives | Web test |
| BD27c / proposal | The directory itself; a window under 900 px; a phone | No top-bar field | Prototype checker; web test (markup) |
| BD27d / C03 | Script off | It still works: a plain form | Running site |
| BD27e / DESIGN | Keyboard and screen reader names; light and dark | The field has a name, a visible focus ring and contrast | Prototype checker; running site |

**Result, 2026-12-18 (agent-observed, committed in `d7c12d9`, [evidence](../../docs/delivery/evidence/2026-12-18-f21-f02-updates-menu-search.md)):** built in the prototype, then the site (`TopSearch` in `MainLayout`'s top bar, `app.css`).
- BD27a: on the live site, typing "cebu" in the field on About and pressing Enter showed `/?q=cebu` with "cebu" in the directory's field.
- BD27b: an empty search answers with the directory (web test).
- BD27c: not on the directory (web test, prototype checker); hidden at 880 px; the top bar isn't on phones.
- BD27d: with script switched off, a search from Privacy still reached `/?q=tax`.
- BD27e: the field is named "Search accountants" and is 48 px tall with 16 px text. Its focus ring and contrast were not measured; it uses the existing input tokens.

The owner walkthrough is not done.

## Icons-only rail and avatar-only account button, 2026-12-18 (BD28)

**Decided 2026-12-18 by the owner:** "remove the label in the side nav", then "also remove the name on the header avatar". It reverses part of BD24's answer "Rail, icons with labels" and changes BD26's button. Desktop only, from 760 px; the phone tab bar keeps its labels.

- **Rail:** each item is its icon alone, in a 60 px square (the 48 px circle with 6 px around it); the ink disc steps 62 px. The label stays inside each link, hidden on screen, so the link keeps its name for screen readers (`.rail-label`). The count beside Chats or My accountants stays on the icon.
- **Top bar:** the account button shows the avatar and the chevron, without the name. The name stays in the button for screen readers ("Olive Reyes, account menu"), and the open menu shows it with the role. Where popover is missing, the fallback link to Account is the avatar alone, also named for screen readers.
- **Not added:** tooltips on the rail's icons. The owner didn't ask for them; the browser shows none for a plain link.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD28a / owner | Desktop, any role | The rail shows icons without labels; the disc sits on the current icon and slides by whole items | Prototype checker; running site |
| BD28b / DESIGN | A screen reader on the rail | Each link is named by its label ("Chats", "My accountants") | Web test (markup); prototype checker |
| BD28c / owner | Desktop, signed in | The top bar's button is the avatar and the chevron; the name is not shown but names the button | Web test (markup); running site |
| BD28d / DESIGN | Phones | Unchanged: the tab bar keeps its labels; the top bar isn't shown | Prototype checker; running site |

**Result, 2026-12-18 (agent-observed, committed in `7c972d8`, [evidence](../../docs/delivery/evidence/2026-12-18-f02-bd28-icons-only.md)):** built in the prototype, then the site, as CSS and two `sr-only` spans; the rail's markup is unchanged. The prototype checker passes 549 of 549 and the web tests 251 of 251, with `TopBarTests` checking the hidden name. On the running site at 800 to 1440 px in both themes: rail items 60 × 60 px with every label hidden and present, the disc on the current icon, the account button 77 × 48 px with no visible text and named "Olive Reyes, account menu"; phones unchanged; no overflow. Owner walkthrough pending.

## No breadcrumb on the workspace list, 2026-12-18 (BD29)

**Decided 2026-12-18 by the owner**, with a screenshot of the Clients page: "redesign this thing since [it] looks redundant". On the list itself (Clients for an accountant, My accountants for a client) the breadcrumb held one link, the list's own name, right above the same name as the title.

- The list has no breadcrumb; the title stands alone, 28 px under the top bar, as on the dashboard (one shared rule for a workspace title with nothing above it).
- Client services, Service progress, Request a service and the workspace's not-found states keep their breadcrumb, which leads back to the list.
- Phones are unchanged: the breadcrumb was already hidden there, and the app bar carries the title.
- The prototype's default frame changed the same way. Its "Page titles" options (2026-11-26, not adopted) stay as they were.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD29a / owner | Desktop, Clients or My accountants | The title alone, no breadcrumb | Prototype checker; web test; running site |
| BD29b / DESIGN | Desktop, a service or a client's page | The breadcrumb back to the list stays | Prototype checker; web test |

**Result, 2026-12-18 (agent-observed, committed in `bf18fc4`, [evidence](../../docs/delivery/evidence/2026-12-18-f02-bd29-no-list-breadcrumb.md)):** built in the prototype, then the site (`WorkFrame`, `app.css`). The prototype checker passes 551 of 551, the web tests 251 of 251 and the unit tests 244 of 244. On the running site, Clients has its title alone, 60 px under the top bar as the dashboard's, in both themes; a service keeps "My accountants / Service progress"; no overflow. Owner walkthrough pending.

## Worm-style navigation indicator, 2026-12-18 (BD30)

**Decided 2026-12-18 by the owner**, in a written request: the rail's ink disc and the phone tab bar's ink pill "stretch and snap" to the new item instead of sliding. The Trelio demo was only the inspiration: no code, curves or assets were copied from it.

- **The move:** the leading edge travels to the new item first, so the mark stretches across the items between. The trailing edge then catches up, and the mark settles as the 48 px circle on the rail or the full tab on phones. Moving up or left mirrors moving down or right. The ends stay round while stretched (24 px radius); the edges move, nothing is scaled.
- **Timing:** the leading edge takes 220 ms, easing out (`--ease`); the trailing edge 400 ms, easing in and out. The whole move takes 400 ms.
- **When:** only on a move between pages by enhanced navigation. A full page load, reduced motion, a browser without script or without registered custom properties all show the mark in place. A second click mid-move continues from where the mark is (unslop KR-13).
- **Colours:** the current item's icon keeps `--on-pill`. The icons the mark passes over keep their muted colour on ink for that moment.
- **How:** CSS only. Two registered numbers, `--nav-lead` and `--nav-trail`, both follow the server's `--i` with different transitions; the mark's top and height (left and width on phones) come from the smaller of the two and their difference. The page script and the render modes are unchanged.
- **Prototype:** it redraws the app on each route, so `slide()` plays the same shape as one Web Animations animation of three keyframes: the start, the stretch (at 55 %, 220 ms) and the end.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD30a / owner | Desktop, an accountant, Dashboard to Clients (three items down) with motion | The bottom edge reaches Clients first, so the disc covers Accountants and Chats; then the top catches up and the disc ends as a 48 px circle on Clients, in about 400 ms | Prototype checker; running site, sampled each frame |
| BD30b / owner | The same move back up | Mirrored: the top edge leads, the bottom stays on Clients until it follows | Prototype checker; running site |
| BD30c / KR-13 | A second item clicked mid-move | The mark continues from where it is, with no jump back to an item | Prototype checker; running site |
| BD30d / owner, KR-15 | A full page load; reduced motion | The mark shows in place, with no movement | Prototype checker (reduced motion); running site |
| BD30e / owner | A phone, Dashboard to Clients | The pill stretches sideways over Chats and ends as the Clients tab | Prototype checker at 390 px; running site at 390 px |

**Result, 2026-12-18 (agent-observed, committed in `bf18fc4`, [evidence](../../docs/delivery/evidence/2026-12-18-f02-bd30-worm-indicator.md)):** built in the prototype, then the site (`Styles/app.css` only). The prototype checker passes 560 of 560 (nine BD30 checks), the web tests 251 of 251 and the unit tests 244 of 244. On the running site, sampled each frame during enhanced moves: Dashboard to Clients peaks at 211 px tall, settles 400 ms after the page changes, and ends 48 × 48 on the Clients icon; the move back gives the same heights frame by frame; a second click at 150 ms continues from where the disc was. With reduced motion, and on a full load, the disc is in place from the first frame. On a phone the pill spans Dashboard to Clients at 160 ms and ends on the Clients tab. Observed and recorded:
- the icons under the stretched mark read as passing under it, muted on ink; that looks intended rather than wrong;
- the new current icon turns to `--on-pill` over 150 ms, a little before the leading edge fully covers it: at 70 ms the lower part of the Clients icon shows pale on the light rail (dark on the dark rail) for under 100 ms. Left as it is; say if it should wait for the disc;
- the site's trailing edge eases in from the start, while the prototype's keyframes hold it until 220 ms, so the site's peak (211 px) is a little shorter than the prototype's full span (234 px);
- without registered custom properties the mark is reasoned to appear in place (unregistered custom properties don't transition); this was not measured.

Owner walkthrough pending.

## The chat + people logo, adopted 2026-12-18 (BD31)

**Replaced on 2026-12-22** by the owner's asset pack ([BD35](#the-owners-asset-pack-2026-12-22-bd35)); this section records the drawing used until then.

**Decided 2026-12-18 by the owner.** The owner supplied a concept sheet titled "Concept 1 — The Chat + People" and asked: "convert this into assets and plan on updating the icons and such". Shown the assets, the plan and the three decisions below, the owner said: "go with your recommendations and apply it".

The sheet says:
- "Two connected chat bubbles represent you and your accountant — a conversation that gets things done."
- Why it fits: "Shows the core of the product (chat) and the partnership between you and your accountant."
- Risks: "Could be confused with generic messaging apps or other chat brands."

It shows a horizontal lockup, light, dark and one-colour versions, a browser tab, a 180 px app icon and sizes from 16 px. Its last note says the concept "fits the brand colour palette and Quicksand".

**Copied exactly, at the owner's request the same day.** The first drawing was a redraw in the site's own colours, with a charcoal back bubble and direction C's wordmark. The owner answered with a second, clearer sheet (263 × 333 px, [kept with the evidence](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo/concept-sheet-2.png)) and: "copy this exactly". The logo now follows that sheet:

- **Drawn:** as direction D of the logo generator ([logo-directions](../../prototypes/logo-directions/README.md#tax-buddy-logo-directions), [preview](../../prototypes/logo-directions/d-chat-people/preview.html)). Positions, sizes and colours were measured from the sheet's pixels and redrawn as vectors. Every measured edge of the horizontal lockup is within about half a pixel of the sheet.
  - **Front bubble (you):** a wide oval with its tail at the bottom left, and three dots cut out.
  - **Back bubble (your accountant):** an oval behind it, to the right and lower, with its tail at the bottom right.
  - **Gap:** cut around the front bubble, so a one-colour version still reads as two bubbles.
- **Wordmark:** the sheet's letters are Quicksand Bold, the site's own typeface (SIL Open Font License 1.1), so its outlines are used, each letter moved to the sheet's spacing. The "y" is drawn, because the sheet's has straight arms and a level hook, unlike Quicksand's.
- **Colours, from the sheet:** they belong to the logo only; the site's palette (`#157A3B` and `#2BC864`) is unchanged.

| Part | Light | Dark |
|---|---|---|
| Front bubble | `#166D52` | `#A1F4D0` |
| Back bubble | `#3A4F60` | `#BFF5DF` |
| "Tax" | `#20343A` | `#EAF4F0` |
| "Buddy" | `#166D52` | `#29CE7B` |

  The one-colour version is `#20343A`. The app icon is a `#166D52` tile with both bubbles `#E6FBF3` and the dots `#2EAE7A`.
- **Size:** the lockup is 207 × 48 units, shown at 161 × 37 CSS px in the footer (161 × 30 before).
- **Favicon:** the symbol with its dots, as on the sheet's browser tab. With a dark colour scheme it takes the dark pair.
- **Not on the sheet, added:** a white version, and a square 180 px PNG for iOS, which rounds its own corners.
- **Applied 2026-12-18, the exact copy finished 2026-12-19:** the generator writes this mark into the five logo files, under the same names, in `prototypes/assets` and `src/TaxBuddy.Web/wwwroot/images`. The 180 px PNG sits beside them, linked from the prototype's and the site's head. Only the logo's height changed in the markup. The history identities in the prototype keep their inline bubble-T. The rollout is in the [plan](plan.md).

**Owner decisions, taken as recommended on 2026-12-18; O2 was replaced the same day by "copy this exactly":**

| ID | Decision | Options | Recommendation, chosen |
|---|---|---|---|
| BD31-O1 | Adopt direction D in place of the bubble-T (chosen on 2026-11-18, [BD12](#logo-replaced-2026-11-18-bd12)) | Adopt D; keep C | The owner's call. The request reads as adoption ("plan on updating the icons") |
| BD31-O2 | The back bubble's colour | Charcoal, as drawn: Signal's ink, the colour of "Tax"; or the sheet's slate, a new colour that DESIGN would need, with contrast checks | Charcoal, then **the sheet's slate** (`#3A4F60`) since "copy this exactly". On the site's surfaces every logo colour has a contrast of at least 5.4:1 |
| BD31-O3 | Similar marks | A preliminary web survey of two-bubble marks, as on 2026-11-19 for the bubble-T. It is not clearance (PRD D01). The sheet itself names the risk | Run it before adopting. Run on 2026-12-18: no close match. The nearest are generic two-bubble chat icons and the large messaging brands, so the risk is the one the sheet names, a common idea ([record](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md#similar-marks-bd31-o3)) |

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD31a / owner request | Open `prototypes/logo-directions/d-chat-people/preview.html` | The sheet's versions as files: horizontal and stacked lockups in light, dark, one colour and white; the tab icon; the app icon and its iOS PNG; the symbol at the sheet's sizes, 16 to 40 px and 512 px reduced. The horizontal lockup laid over the sheet shows no visible offset | Screenshot ([evidence](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md)) |
| BD31b / after BD31-O1 | The prototype and the site at 390 and 1440 px, light and dark: the rail symbol (40 px), the phone app bar (30 px), sign-in (64 px) and the full logo | The two bubbles in the sheet's colours wherever the bubble-T was; the history identities keep their inline bubble-T | Prototype checker; screenshots of the running site |
| BD31c / after BD31-O1 | A browser tab with a light and with a dark colour scheme | The favicon is visible on both; in dark the bubbles are `#A1F4D0` and `#BFF5DF` | Headless Chromium with each colour scheme |
| BD31d / after BD31-O1 | The page's head | `<link rel="apple-touch-icon">` points at the 180 px PNG, which loads | Web test; no iOS device available |

**Result, 2026-12-19 (agent-observed, committed in `715cbd9`, [evidence](../../docs/delivery/evidence/2026-12-18-f02-bd31-chat-people-logo.md#the-exact-copy-2026-12-19)):** the five files in both folders are the generator's direction D, byte for byte, in the sheet's shapes and colours. The prototype checker passes 596 of 596 with BD33's checks in the tree; the BD31 checks look for the sheet's colours, the 207 × 48 canvas, the favicon's dark-scheme rule and the apple-touch icon at 180 px. A web test finds both icons in the head and served, the PNG at 180 × 180, and the logo at 161 × 37. The web tests pass 252 of 252 and the unit tests 244 of 244 on a local PostgreSQL 17.11; the Release build has no warnings. On the running site at 390 and 1440 px, light and dark, the rail, the phone app bar, sign-in and the footer show the new logo. The favicon was screened in both colour schemes. Not checked: an iOS device, print. Owner walkthrough pending.

## Round avatar account button, 2026-12-18 (BD32)

**Decided 2026-12-18 by the owner**, with a picture of a round photo avatar and a small chevron on a white disc over its lower right edge: "update the avatar to look like this". It changes BD28's button on the desktop top bar; the menu (BD26) and the phones are unchanged. The photo in the owner's picture was only an example: the button shows the user's own picture, or their initials.

- **Button:** the avatar itself, a 48 px circle, the size of the theme switch beside it. No pill, background or shadow around it.
- **Chevron:** 14 px, on a 20 px disc in the surface colour with the shadow of the top bar's controls, over the avatar's lower right edge. It turns up while the menu is open, as before; the disc darkens on hover.
- **Current page (Account):** a 2 px green ring around the circle, in place of the ring inside the pill. The keyboard focus ring is unchanged.
- **Without popover:** the fallback link to Account is the same round avatar, without the chevron.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD32a / owner | Desktop, signed in | A 48 px round avatar with the chevron's disc over its lower right edge; no pill | Prototype checker; web test (markup); running site |
| BD32b / owner | The user has a picture | The picture fills the circle | Running site |
| BD32c / BD26 | Open the menu; on Account; with the keyboard | The chevron turns up; Account rings the circle in green; focus shows | Prototype checker; running site |

**Result, 2026-12-18 (agent-observed, committed in `5c8507b`, [evidence](../../docs/delivery/evidence/2026-12-18-f02-bd32-round-avatar-button.md)):** built in the prototype, then the site (`SiteUser`'s chevron wrapper and `app.css`). The prototype checker passes 564 of 564, with two BD32 checks (and BD31's logo checks in the tree), the web tests 252 of 252 and the unit tests 244 of 244. On the running site at 1440 light and 1024 dark: the button 48 × 48 with no background, the avatar a 48 px circle, the disc 20 × 20 over its lower right edge, 6 px clear of the theme switch; the green ring on Account; the chevron turned up with the menu open; a picture clipped to the circle; no overflow. Owner walkthrough pending.

## One title and entrance on every page, 2026-12-18 (BD33)

**Decided 2026-12-18 by the owner:** "now for the existing pages adopt the animations and design so pages [are] inline with [the themes]". A survey of 27 pages on the running site that day, at 1440 px, showed where the older pages had stayed behind BD24. Four pages (Account, Delete account, the profile editor and Updated terms) still had a thin heading band with a small title; the information, legal and review pages had their title inside one panel; and ten pages rose as a single block instead of part by part. The owner answered two questions:

- **Titles:** "All of them (Recommended)". Every desktop page gets the dashboard's large title above its content.
- **Information pages:** "One card per section (Recommended)". About, For accountants and Help get a card for each section, rising one after another like the dashboard's; Privacy and Terms keep one panel.

What that means, on desktop (from 760 px):

- **Title:** the page's h1 stands on the page in the dashboard's size (`--fs-title`, 28 to 38 px), in the content's column, above any panel. The heading band is gone. A page with a Back link keeps it above the title.
- **Pages:** Account, Delete account, My profile or Create your profile, Updated terms, About, For accountants, Help, Privacy, Terms, Emails turned off, Not found, Something went wrong, Write a review and the report form. The error page and the report form weren't named in the question; they share the same layout, so they follow it.
- **Section cards:** 24 px corners, the surface colour and the cards' shadow, 16 px apart, in one column under the title. Buttons and the closing note stay outside the cards.
- **Entrance:** the parts of these pages rise as on the dashboard, 60 ms apart and all in by 300 ms. With reduced motion nothing moves.
- **Unchanged:** phones (the app bar carries the title, and the information pages stay plain text); sign-in and registration, whose card has its own heading; the chat panes; the directory and profiles; pages that show only a message, such as "Sign in to send a report", whose message is their title.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD33a / owner | Any page above on desktop | One h1 of 28 to 38 px outside any panel; no heading band; no horizontal overflow | Prototype checker; web tests (markup); running site |
| BD33b / owner | About, For accountants and Help on desktop | Four, three and two section cards in one column under the title | Prototype checker; running site |
| BD33c / BD24 | A move to one of these pages; the same with reduced motion | Its parts rise one after another, 60 ms apart; with reduced motion nothing rises | Prototype checker; running site |
| BD33d / owner | The same pages on a phone | Unchanged: the title in the app bar, no cards | Prototype checker; running site |

**Result, 2026-12-19 (agent-observed, committed in the commit after `715cbd9`, [evidence](../../docs/delivery/evidence/2026-12-19-f02-bd33-page-titles-cards.md)):** built in the prototype, then the site. The prototype checker passes 607 of 607, with 43 BD33 checks, the web tests 252 of 252 and the unit tests 244 of 244. On the running site, 15 pages at 1440 light, 1024 dark and 760 light have their title at one height (148 px, or 184 px under a Back link), outside any panel and 8 to 32 px above what follows; the parts rise 60 ms apart on load and after a move within the site, and not at all with reduced motion. Phones at 390 and 320 px are unchanged. Found and fixed while checking: three pages had no gap under the title, and Help's first card had extra space at its top. Owner walkthrough pending.

## Compact desktop, 2026-12-22 (BD34)

**Decided 2026-12-22 by the owner.** The owner asked why the icons, pages and components looked bigger than on typical Next.js sites, and whether Blazor was the cause. It isn't: the sizes come from the stylesheet. The main causes were 44 px controls on every screen and 28 to 38 px page titles. The owner chose: "keep 44px on phones only, make desktop more compact".

- **Controls:** one token, `--hit`, sets their height. It is 44 px on phones and on any touch screen (`pointer: coarse`, unslop KR-3), and 36 px from 760 px otherwise. KR-3d treats 44 px on desktop only as a recommendation for key actions.
  - It covers buttons, fields and menus, choices, the file button, the chat box, menu rows, breadcrumbs, row links, footer links and the theme and icon buttons.
  - Small buttons are 4 px less: 32 px on desktop.
  - Single-line fields drop their vertical padding, so the token alone sets their height. The chat box's padding is computed so that one line is exactly `--hit`, level with Send.
- **Titles:** from 760 px, `--fs-title` is `clamp(26px, 2.2vw, 32px)`, which is 32 px at 1440 px. It was 28 to 38 px.
- **Unchanged:** phones and touch screens; the top bar's 48 px avatar, theme switch and search (BD27, BD32); the directory's 50 px search; 56 px list rows; avatars; the rail.
- **Prototype:** the desktop frame takes 36 px and the smaller title, and a frame under 760 px keeps 44 px. A frame can't be a touch screen, so the touch rule exists only on the site.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD34a / owner | Desktop at 1024 and 1440 px, with a mouse | Buttons and fields 36 px, small buttons 32 px, page titles 26 to 32 px; no horizontal overflow | Prototype checker; running site |
| BD34b / owner, KR-3 | A phone at 390 px, and a desktop window under 760 px | Controls at least 44 px and titles as before | Prototype checker; running site |
| BD34c / KR-3 | A touch screen at desktop width, such as a tablet | Controls stay 44 px | Running site with touch emulation |
| BD34d / BD34 | The chat box with one line | As tall as Send: 36 px on desktop, 44 px on a phone | Prototype |

**Result, 2026-12-22 (agent-observed, committed in `c8ab025`, [evidence](../../docs/delivery/evidence/2026-12-22-f02-bd34-compact-desktop.md)):** built in the prototype, then the site. The prototype checker passes 610 of 610, with 3 BD34 checks, the web tests 252 of 252 and the unit tests 244 of 244. On the running site, the public pages at 1440, 1024 and 760 px have 36 px buttons, 32 px small buttons and titles of 32 px at 1440 and 26 px below; at 759 and 390 px, controls are 44 px and titles 28 px; at 1440 px with touch emulated, buttons are 44 px. No horizontal overflow. With touch at desktop width, small buttons are 40 px (they were 36 px). The signed-in pages and the chat box were checked in the prototype only. Owner walkthrough pending.

## The owner's asset pack, 2026-12-22 (BD35)

**Decided 2026-12-22 by the owner**, with a zip of logo files, `tax-buddy-chat-people-concept-assets.zip` (SHA-256 prefix `871257063bcbde88`): "update the assets using these". The pack is kept as supplied in [logo-directions/e-chat-people-pack](../../prototypes/logo-directions/e-chat-people-pack/README.md). It replaces [BD31](#the-chat--people-logo-adopted-2026-12-18-bd31)'s drawing, measured from the concept sheet, with the pack's own: the same idea of two overlapping bubbles, redrawn.

- **The pack:** eight SVGs and a README. A green `#245C46` front bubble with three white dots over a charcoal `#1F2937` back bubble; "Tax" charcoal and "Buddy" green in Quicksand Bold; on dark surfaces `#35A879` and `#F8FAFC`, with dots `#0B0F14`. Its README calls the files "editable proposal assets, not approved production branding" and says no trademark clearance was done; the owner's request adopts them for the site, and clearance stays PRD D01.
- **Taken as supplied:** the light symbol, the shapes, the colours and the app icon's drawing.
- **Adapted, because the site shows the logo with `<img>`:**
  - The lockups' text became outlines of Quicksand Bold at the pack's size and positions, laid out by HarfBuzz as a browser would. A logo loaded as an image can't use the page's web font, so live text would show in Arial.
  - Their white and near-black background boxes were removed, like every logo file on the site.
  - Their 390 × 76 canvas was cropped to the drawing, 266 × 60 (x 5 to 271, y 9 to 69). The footer logo is now 161 × 36 CSS px (161 × 37 before).
  - The pack has no dark symbol file: the dark icon is the dark lockup's symbol.
  - The favicon keeps BD31c's dark-scheme rule, in the dark lockup's colours.
  - The 180 px iOS icon is the app icon without its rounded corners, which iOS adds.
- **Colours:** the logo's own, as since BD31; the site's palette is unchanged. On the site's surfaces they reach at least 4.4:1 (`#35A879` on dark `--surface-2`). The pack's README lists further "brand tokens" (near-white `#F8FAF9`, which its files draw as `#F8FAFC`); they are not applied to the site.
- **Unchanged:** where the logo appears and at what size, apart from the footer's 1 px; the history identities' inline bubble-T; directions A to D, which the generator still writes. The generator no longer writes the adopted files.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD35a / owner | The five logo files and the iOS PNG in the prototype and the site | The pack's shapes and colours; the lockups with no live text and no background; the two folders the same | Prototype checker; file comparison |
| BD35b / owner | The lockup as an image, beside the pack's lockup with Quicksand loaded | The same letters in the same places | Overlay screenshot |
| BD35c / BD31c | A browser tab with a light and a dark colour scheme | The favicon is visible on both; in dark the bubbles are `#35A879` and `#F8FAFC` | Headless Chromium with each scheme |
| BD35d / BD31d | The page's head and the footer | The apple-touch icon is 180 × 180 and served; the footer logo is 161 × 36 | Web test |

**Result, 2026-12-22 (agent-observed, committed in the commit after `a2004d0`, [evidence](../../docs/delivery/evidence/2026-12-22-f02-bd35-asset-pack.md)):** the five logo files and the iOS PNG are the same in the prototype and the site. Laid over the pack's live Quicksand text, the outlines show no visible offset. The favicon takes `#35A879` and `#F8FAFC` with a dark colour scheme, and the iOS PNG is 180 × 180. The prototype checker passes 610 of 610, the web tests 252 of 252 and the unit tests 244 of 244; the Release build has no warnings. The generator still writes directions A to D byte for byte. Not checked: the logo on the running site, an iOS device, print. Owner walkthrough pending.

## The logo and name in the desktop header, 2026-12-22 (BD36)

**Decided 2026-12-22 by the owner.** The owner asked: "would you suggest using logo and app name in the header?" The agent recommended it on desktop and not on phones: the name was only in the footer and the tab, the symbol alone sat above the rail's Chats icon, another chat bubble, and the pack was drawn as a lockup. The owner: "yes, add the logo and name to the desktop header", then, while it was being built: "the icon and app name should always be in the upper left corner".

- **Top bar:** it spans the panel above the rail and the page, and starts with the logo and name, 161 × 36 CSS px (BD35's lockup, light or dark with the theme), a link to the directory named "Tax Buddy home". The search, when the page has one, follows 24 px after it; the account or Sign in and the theme switch stay at the right.
- **Always in the upper left corner:** at every desktop width from 760 px, with the name, and on every page. On the site the top bar sticks to the top of the window while the page scrolls, on the panel's background, above the page's own layers and below the skip link, toasts and overlays; the rail sticks under it. In the prototype only the page scrolls inside the frame, so the top bar stays.
- **Rail:** the symbol at its top is gone; the items keep their place, 20 px under the top bar. The logo's symbol is centred over them (30 px left padding).
- **Order for keyboard and screen readers:** the skip link, the logo, the search, the account or Sign in, the theme switch, then the rail's items and the page. Before, the rail came first.
- **Short pages:** the page's row takes the spare height, so the top bar stays at the top on sign-in.
- **Unchanged:** phones, where the directory's app bar shows the symbol and the name and other screens their title; the footer's logo; sign-in's symbol.

| ID / basis | Given / when | Observable result | Verification boundary |
|---|---|---|---|
| BD36a / owner | Any page on desktop at 760, 900, 1024 and 1440 px, light and dark | The logo and name at the top left, 161 × 36, a link named "Tax Buddy home"; no logo in the rail; the search and the account clear of it; no horizontal overflow | Prototype checker; running site |
| BD36b / owner | The page scrolled | The logo and name stay in the upper left corner, uncovered; the rail's items stay below the top bar | Prototype checker; running site |
| BD36c / BD36 | The rail's items | The logo's symbol is centred over them within 3 px | Prototype checker; running site |
| BD36d / BD36 | A short page such as sign-in | The top bar stays at the top | Running site |

**Result, 2026-12-22 (agent-observed, committed in the commit after `5af86f5`, [evidence](../../docs/delivery/evidence/2026-12-22-f02-bd36-header-logo.md)):** built in the prototype, then the site. The prototype checker passes 617 of 617, with 7 BD36 checks, the web tests 252 of 252 and the unit tests 244 of 244. On the running site, the home, About and sign-in pages at 760, 900, 1024 and 1440 px, light and dark, have the logo at the top left, 161 × 36, its symbol 0.5 px from the rail's centre, with no overflow; scrolled, it stays at the top left, uncovered, with the rail under the top bar. Found and fixed while checking: the top bar sat in the middle of short pages, and in the prototype the directory's logo was pushed to the right. Signed-in pages were seen in the prototype only. Owner walkthrough pending.

## Name availability, 2026-11-16

This was a preliminary web survey for D01 and the open rename task ([record](../../docs/delivery/evidence/2026-11-16-name-availability.md)), not clearance. It found active "TaxBuddy" tax products in the Philippines (taxbuddyph.com) and India (taxbuddy.com), and a live US TAXBUDDIES mark for tax services. IPOPHL, WIPO and domain registrars were not searched directly. Nothing was decided; D01 stays with the owner.

## Evidence limits

Prototype verification cannot establish server authorization, real provider sign-in, delivery, persistence, production accessibility or release acceptance. D15's product accessibility targets remain open; tested widths and contrast are implementation observations. Results belong in [STATUS](../../docs/delivery/STATUS.md).
